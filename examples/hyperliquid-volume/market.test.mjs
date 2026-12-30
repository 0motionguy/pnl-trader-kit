import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { compare, read } from "./market.mjs";

const day = 86_400_000;
const now = Date.parse("2026-12-26T17:00:00Z");
const data = {
  window: "7d", as_of: new Date(now).toISOString(), stale: false,
  days: [
    { day: "2026-12-25", volume_usd: 0 },
    { day: "2026-12-24", volume_usd: 3.96 },
    { day: "2026-12-26", volume_usd: 400 }
  ]
};

test("uses the previous two UTC days even across unordered rows, and includes zero", () => {
  assert.deepEqual(compare(data, now), {
    readAt: data.as_of, days: ["2026-12-24", "2026-12-25"], volumeUSD: [4, 0],
    changeUSD: -4, throughYesterday: true
  });
  assert.equal(compare(data, now + day).throughYesterday, false);
});

test("keeps to the main exchange when volume_usd holds every exchange", () => {
  const whole = data.days.map(row => ({ ...row, volume_usd: 9e9, volume_main_usd: row.volume_usd }));
  assert.deepEqual(compare({ ...data, days: whole }, now), compare(data, now));
  assert.throws(() => compare({ ...data, days: whole.map(row => ({ ...row, volume_main_usd: null })) }, now));
});

test("refuses stale, empty, incomplete, ambiguous or undated results", () => {
  for (const patch of [{ stale: true }, { stale: null }, { as_of: null }, { days: [] },
    { days: data.days.slice(1) }, { days: [...data.days, data.days[0]] },
    { days: [{ ...data.days[0], volume_usd: null }, data.days[1]] }])
    assert.throws(() => compare({ ...data, ...patch }, now));
  assert.throws(() => compare(data, now - 1));
  assert.throws(() => compare(data, now + 2 * day + 1));
});

test("Postman and Node send only the same anonymous read and stop on failure", async t => {
  const file = new URL("./PNL-market.postman_collection.json", import.meta.url);
  const collection = JSON.parse(readFileSync(file));
  assert.equal(collection.item.length, 1);
  const { request, protocolProfileBehavior } = collection.item[0];
  assert.equal(request.auth.type, "noauth");
  assert.equal(protocolProfileBehavior.followRedirects, false);
  const rpc = { jsonrpc: "2.0", id: 1, method: "tools/call", params: { name: "get_perps_market", arguments: { window: "7d" } } };
  t.mock.method(globalThis, "fetch", async (url, init) => {
    assert.equal(url, "https://pnl.meme/v1/mcp");
    assert.equal(url, request.url);
    assert.equal(init.method, request.method);
    assert.equal(init.method, "POST");
    assert.equal(init.redirect, "error");
    assert.equal(new Headers(init.headers).has("authorization"), false);
    assert.deepEqual(JSON.parse(init.body), rpc);
    assert.deepEqual(JSON.parse(request.body.raw), rpc);
    return new Response(null, { status: 429 });
  });
  await assert.rejects(read(), /limit/);
  assert.equal(fetch.mock.callCount(), 1);
  fetch.mock.mockImplementation(async () => Response.json({ id: 1, result: { isError: true } }));
  await assert.rejects(read(), /no usable/);
});
