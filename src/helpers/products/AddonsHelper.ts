import { Http } from "../../Http.ts";
import type { Addon, AddonChanges, AddonFields } from "../../types.ts";

export class AddonsHelper {
    readonly #http: Http;

    constructor(http: Http) {
        this.#http = http;
    }

    list(productId: number) {
        return this.#http.data<Addon[]>("GET", `/products/${productId}/addons`);
    }

    async create(productId: number, fields: AddonFields) {
        return (await this.#http.request<{ addon: Addon }>("POST", `/products/${productId}/addons`, { body: "file" in fields ? Http.form({ ...fields, file: await Http.file(fields.file) }) : fields })).addon;
    }

    async modify(productId: number, addonId: number, fields: AddonChanges) {
        const path = `/products/${productId}/addons/${addonId}`;
        if (fields.file === undefined) {
            await this.#http.request("PATCH", path, { body: fields });
            return;
        }
        await this.#http.request("POST", path, { body: Http.form({ ...fields, file: await Http.file(fields.file) }) });
    }

    async delete(productId: number, addonId: number) {
        await this.#http.request("DELETE", `/products/${productId}/addons/${addonId}`);
    }
}
