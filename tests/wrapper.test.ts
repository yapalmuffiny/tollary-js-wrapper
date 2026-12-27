import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { createServer, type IncomingHttpHeaders } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, beforeEach, test } from "node:test";
import { APIError, Webhook, Wrapper } from "../src/index.ts";

type Call = { method: string; url: URL; headers: IncomingHttpHeaders; body: Buffer };
type Reply = { status?: number; headers?: Record<string, string>; body?: unknown };

const calls: Call[] = [];
let reply: (call: Call) => Reply;
let folder: string;
let wrapper: Wrapper;

const server = createServer(async (request, response) => {
    const chunks: Buffer[] = [];
    for await (const chunk of request) chunks.push(chunk);
    const call = { method: request.method!, url: new URL(request.url!, "http://localhost"), headers: request.headers, body: Buffer.concat(chunks) };
    calls.push(call);
    const { status = 200, headers = {}, body } = reply(call);
    response.writeHead(status, { "Content-Type": "application/json", ...headers });
    response.end(typeof body === "string" ? body : JSON.stringify(body));
});

function form(call: Call) {
    return new Response(new Uint8Array(call.body), { headers: { "Content-Type": call.headers["content-type"]! } }).formData();
}

before(async () => {
    folder = await mkdtemp(join(tmpdir(), "tollary-"));
    await new Promise<void>(resolve => server.listen(0, "127.0.0.1", resolve));
});

after(async () => {
    server.close();
    await rm(folder, { recursive: true });
});

beforeEach(async () => {
    wrapper = new Wrapper(`http://127.0.0.1:${(server.address() as AddressInfo).port}/api`);
    await wrapper.init("secret", false);
    calls.length = 0;
});

test("init checks the token and sends it", async () => {
    reply = () => ({ body: [] });
    await wrapper.init("other");
    assert.equal(calls[0].url.pathname, "/api/categories");
    assert.equal(calls[0].headers.authorization, "Bearer other");
    assert.equal(calls[0].headers.accept, "application/json");
});

test("helpers need init first", () => {
    assert.throws(() => new Wrapper().products(), /Call init/);
});

test("search builds the query and keeps the page", async () => {
    reply = () => ({ body: { data: [], links: {}, meta: { total: 0 } } });
    const page = await wrapper.products().search({ search: "economy", ids: [1, 2], facets: { kind: "Economy" }, software: undefined });
    assert.deepEqual(Object.fromEntries(calls[0].url.searchParams), { "search": "economy", "ids": "1,2", "facets[kind]": "Economy" });
    assert.equal(page.meta.total, 0);
});

test("wrapped and bare bodies are both returned plain", async () => {
    reply = () => ({ body: { data: { id: 42 } } });
    assert.equal((await wrapper.products().fetch(42)).id, 42);
    reply = () => ({ body: { id: 900 } });
    assert.equal((await wrapper.payments().fetch("a/b")).id, 900);
    assert.equal(calls[1].url.pathname, "/api/payments/a%2Fb");
    reply = () => ({ body: "7" });
    assert.equal(await wrapper.users().fetchByDiscord("123456789012345678"), 7);
});

test("analytics keep their data field", async () => {
    reply = () => ({ body: { interval: "month", data: [{ date: "2026-01" }] } });
    const series = await wrapper.analytics().timeseries({ interval: "month" });
    assert.equal(series.interval, "month");
    assert.equal(series.data.length, 1);
});

test("listAll reads every page and keeps the filter", async () => {
    reply = call => ({ body: Array.from({ length: call.url.searchParams.get("page") === "1" ? 500 : 3 }, (_, id) => ({ id })) });
    assert.equal((await wrapper.payments().listAll(undefined, { status: "completed" })).length, 503);
    assert.deepEqual(calls.map(call => call.url.search), ["?status=completed&page=1&per_page=500", "?status=completed&page=2&per_page=500"]);
});

test("listAll stops when told to", async () => {
    reply = () => ({ body: { data: Array.from({ length: 500 }, (_, id) => ({ id })) } });
    assert.equal((await wrapper.products().listOwnedAll(product => product.id < 10)).length, 10);
    assert.equal(calls.length, 1);
});

test("a rate limit waits and repeats the same request", async () => {
    reply = () => calls.length === 1 ? { status: 429, headers: { "Retry-After": "1" }, body: {} } : { status: 201, body: { data: { id: 5 } } };
    const start = Date.now();
    assert.equal((await wrapper.coupons().create({ code: "LAUNCH", percent: 15 })).id, 5);
    assert.ok(Date.now() - start >= 950);
    assert.deepEqual(calls[1].body, calls[0].body);
});

test("a rate limit that never ends is thrown", async () => {
    reply = () => ({ status: 429, headers: { "Retry-After": "0" }, body: { message: "Too Many Attempts." } });
    await assert.rejects(wrapper.users().self(), { status: 429 });
    assert.equal(calls.length, 5);
});

test("errors carry the status and fields", async () => {
    reply = () => ({ status: 422, body: { message: "Invalid.", errors: { price: ["Too low."] } } });
    await assert.rejects(wrapper.products().modify(42, { price: 1 }), error => {
        assert.ok(error instanceof APIError);
        assert.deepEqual([error.status, error.message, error.errors], [422, "Invalid.", { price: ["Too low."] }]);
        return true;
    });
    reply = () => ({ status: 502, body: "<html>" });
    await assert.rejects(wrapper.users().self(), { status: 502, message: "Tollary responded with 502" });
});

test("modify sends null and leaves out undefined", async () => {
    reply = () => ({ body: { data: {} } });
    await wrapper.products().modify(42, { docs_url: null, name: undefined });
    assert.equal(calls[0].method, "PATCH");
    assert.equal(calls[0].headers["content-type"], "application/json");
    assert.equal(calls[0].body.toString(), '{"docs_url":null}');
});

test("delete accepts an empty answer", async () => {
    reply = () => ({ status: 204, body: "" });
    await wrapper.bundles().delete(3);
    assert.deepEqual([calls[0].method, calls[0].url.pathname], ["DELETE", "/api/bundles/3"]);
});

test("publish sends a small file from disk as a form", async () => {
    await writeFile(join(folder, "release.zip"), "archive");
    reply = () => ({ status: 201, body: { release: { id: 129 } } });
    assert.equal((await wrapper.products().releases().publish(42, { name: "1.2.0", stage: "stable", file: join(folder, "release.zip") })).id, 129);
    const fields = await form(calls[0]);
    const file = fields.get("file") as File;
    assert.deepEqual([fields.get("name"), fields.has("changelog"), file.name, await file.text()], ["1.2.0", false, "release.zip", "archive"]);
});

test("publish sends a large file in parts", async () => {
    const data = Buffer.alloc(120000000, 1);
    data[52428800] = 2;
    data[104857600] = 3;
    await writeFile(join(folder, "large.zip"), data);
    let received = 0;
    reply = call => {
        if (call.url.pathname.endsWith("/releases")) return { status: 201, body: { release: { id: 130 } } };
        received += call.method === "PUT" ? call.body.length : 0;
        return { body: { data: { id: "abc", received, complete: received === data.length, chunk_size: 52428800 } } };
    };
    assert.equal((await wrapper.products().releases().publish(42, { name: "2.0.0", stage: "beta", file: join(folder, "large.zip") })).id, 130);
    assert.equal(calls[0].body.toString(), '{"filename":"large.zip","size":120000000}');
    const parts = calls.filter(call => call.method === "PUT");
    assert.deepEqual(parts.map(call => call.url.searchParams.get("offset")), ["0", "52428800", "104857600"]);
    assert.equal(parts[0].headers["content-type"], "application/octet-stream");
    assert.ok(Buffer.concat(parts.map(call => call.body)).equals(data));
    const fields = await form(calls[4]);
    assert.deepEqual([fields.get("upload_id"), fields.has("file")], ["abc", false]);
});

test("a failed large upload is removed", async () => {
    reply = call => {
        switch (call.method) {
            case "POST":
                return { status: 201, body: { data: { id: "abc", received: 0, complete: false, chunk_size: 5 } } };
            case "PUT":
                return { status: 500, body: { message: "Server Error" } };
            default:
                return { body: {} };
        }
    };
    await assert.rejects(wrapper.products().uploads().send(42, new File(["0123456789"], "a.zip")), { status: 500 });
    assert.deepEqual(calls.map(call => call.method), ["POST", "PUT", "DELETE"]);
});

test("extras are sent as a form and other addons as JSON", async () => {
    reply = () => ({ body: { message: "Addon created!", addon: { id: 3 } } });
    await wrapper.products().addons().create(42, { name: "Languages", price: 3.99, file: new File(["x"], "x.zip") });
    assert.equal((await form(calls[0])).get("name"), "Languages");
    assert.equal((await wrapper.products().addons().create(42, { type: "license", price: 9.99, variant: "attribution_free" })).id, 3);
    assert.equal(calls[1].body.toString(), '{"type":"license","price":9.99,"variant":"attribution_free"}');
    await wrapper.products().addons().create(42, { type: "support", price: 9.99, entitlements: ["installation"], message_title: "Setup", message: "Hi {user}" });
    assert.deepEqual(JSON.parse(calls[2].body.toString()).entitlements, ["installation"]);
    await wrapper.products().addons().create(42, { type: "duration", price: 4.99, variant: 0 });
    assert.equal(calls[3].body.toString(), '{"type":"duration","price":4.99,"variant":0}');
});

test("addon changes use PATCH without a file and POST with one", async () => {
    reply = () => ({ body: { addon: {} } });
    await wrapper.products().addons().modify(42, 3, { archived: true });
    assert.deepEqual([calls[0].method, calls[0].body.toString()], ["PATCH", '{"archived":true}']);
    await wrapper.products().addons().modify(42, 3, { archived: false, file: new File(["x"], "x.zip") });
    assert.deepEqual([calls[1].method, (await form(calls[1])).get("archived")], ["POST", "0"]);
});

test("webhooks are only parsed with the right signature", () => {
    const body = '{"event":"test","created_at":"2026-12-08T12:00:00+00:00","data":{}}';
    const webhook = new Webhook("key");
    assert.equal(webhook.parse(body, `sha256=${createHmac("sha256", "key").update(body).digest("hex")}`).event, "test");
    assert.throws(() => webhook.parse(body, `sha256=${"0".repeat(64)}`), /signature/);
    assert.throws(() => webhook.parse(body, ""), /signature/);
});
