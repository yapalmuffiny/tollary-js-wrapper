import type { Http } from "../Http.ts";

export class PromotionsHelper<T, F extends object> {
    readonly #http: Http;
    readonly #path: string;

    constructor(http: Http, path: string) {
        this.#http = http;
        this.#path = path;
    }

    list(storeId?: number) {
        return this.#http.data<T[]>("GET", this.#path, { query: { store_id: storeId } });
    }

    fetch(id: number) {
        return this.#http.data<T>("GET", `${this.#path}/${id}`);
    }

    create(fields: F) {
        return this.#http.data<T>("POST", this.#path, { body: fields });
    }

    modify(id: number, fields: Partial<F>) {
        return this.#http.data<T>("PATCH", `${this.#path}/${id}`, { body: fields });
    }

    async delete(id: number) {
        await this.#http.request("DELETE", `${this.#path}/${id}`);
    }
}
