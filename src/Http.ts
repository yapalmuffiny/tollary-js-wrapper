import { openAsBlob } from "node:fs";
import { basename } from "node:path";
import { APIError } from "./APIError.ts";
import { Throttler } from "./Throttler.ts";
import type { FileSource, Query } from "./types.ts";

export class Http {
    readonly #url: string;
    readonly #token: string;
    readonly #throttler = new Throttler();

    constructor(url: string, token: string) {
        this.#url = url;
        this.#token = token;
    }

    static async file(source: FileSource) {
        return typeof source === "string" ? new File([await openAsBlob(source)], basename(source)) : source;
    }

    static form(fields: Record<string, string | number | boolean | null | undefined | File>) {
        const form = new FormData();
        for (const [name, value] of Object.entries(fields)) {
            switch (true) {
                case value === undefined:
                    break;
                case value === null:
                    form.append(name, "");
                    break;
                case value instanceof File:
                    form.append(name, value);
                    break;
                case typeof value === "boolean":
                    form.append(name, value ? "1" : "0");
                    break;
                default:
                    form.append(name, String(value));
            }
        }
        return form;
    }

    address(path: string, query: Query) {
        const url = new URL(this.#url + path);
        for (const [name, value] of Object.entries(query)) {
            if (value === undefined) continue;
            if (typeof value !== "object") {
                url.searchParams.set(name, String(value));
                continue;
            }
            if (Array.isArray(value)) {
                url.searchParams.set(name, value.join(","));
                continue;
            }
            for (const [key, entry] of Object.entries(value)) url.searchParams.set(`${name}[${key}]`, entry);
        }
        return url;
    }

    async request<T>(method: string, path: string, { query = {}, body }: { query?: Query; body?: object } = {}): Promise<T> {
        const raw = body instanceof FormData || body instanceof Blob;
        const headers = new Headers({ "Authorization": `Bearer ${this.#token}`, "Accept": "application/json" });
        if (body !== undefined && !raw) headers.set("Content-Type", "application/json");
        for (let attempt = 1; ; attempt++) {
            await this.#throttler.wait();
            const response = await fetch(this.address(path, query), { method, headers, body: raw ? body : JSON.stringify(body) });
            if (response.status === 429 && attempt < 5) {
                await response.body!.cancel();
                this.#throttler.pause(response.headers.has("retry-after") ? Number(response.headers.get("retry-after")) : 60);
                continue;
            }
            if (!response.ok) throw await APIError.from(response);
            const text = await response.text();
            return JSON.parse(text === "" ? "null" : text);
        }
    }

    async data<T>(method: string, path: string, options: { query?: Query; body?: object } = {}): Promise<T> {
        const body = await this.request<T | { data: T }>(method, path, options);
        return typeof body === "object" && body !== null && "data" in body ? body.data : body as T;
    }

    async listAll<T>(path: string, shouldContinue: (item: T) => boolean = () => true, query: Query = {}) {
        const items: T[] = [];
        for (let page = 1; ; page++) {
            const batch = await this.data<T[]>("GET", path, { query: { ...query, page, per_page: 500 } });
            for (const item of batch) {
                if (!shouldContinue(item)) return items;
                items.push(item);
            }
            if (batch.length < 500) return items;
        }
    }
}
