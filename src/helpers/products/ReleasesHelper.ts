import { Http } from "../../Http.ts";
import type { Release, ReleaseChanges, ReleaseFields } from "../../types.ts";
import { UploadsHelper } from "./UploadsHelper.ts";

export class ReleasesHelper {
    readonly #http: Http;

    constructor(http: Http) {
        this.#http = http;
    }

    list(productId: number) {
        return this.#http.data<Release[]>("GET", `/products/${productId}/releases`);
    }

    async publish(productId: number, { file: source, ...fields }: ReleaseFields) {
        const file = await Http.file(source);
        return (await this.#http.request<{ release: Release }>("POST", `/products/${productId}/releases`, {
            body: Http.form(file.size > 95000000 ? { ...fields, upload_id: (await new UploadsHelper(this.#http).send(productId, file)).id } : { ...fields, file })
        })).release;
    }

    async modify(productId: number, releaseId: number, fields: ReleaseChanges) {
        return (await this.#http.request<{ release: Release }>("PATCH", `/products/${productId}/releases/${releaseId}`, { body: fields })).release;
    }

    async delete(productId: number, releaseId: number) {
        await this.#http.request("DELETE", `/products/${productId}/releases/${releaseId}`);
    }
}
