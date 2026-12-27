import type { Http } from "../../Http.ts";
import type { Split, SplitFields } from "../../types.ts";

export class SplitsHelper {
    readonly #http: Http;

    constructor(http: Http) {
        this.#http = http;
    }

    list(productId: number) {
        return this.#http.data<Split[]>("GET", `/products/${productId}/splits`);
    }

    async replace(productId: number, splits: SplitFields[]) {
        await this.#http.request("PUT", `/products/${productId}/splits`, { body: { splits } });
    }
}
