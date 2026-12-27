import { Http } from "../../Http.ts";
import type { DescriptionImage, FileSource, Image, ProductImages } from "../../types.ts";

export class ImagesHelper {
    readonly #http: Http;

    constructor(http: Http) {
        this.#http = http;
    }

    list(productId: number) {
        return this.#http.data<ProductImages>("GET", `/products/${productId}/images`);
    }

    async upload(productId: number, type: "cover" | "media", image: FileSource) {
        return (await this.#http.request<{ image: Image }>("POST", `/products/${productId}/images`, { body: Http.form({ type, image: await Http.file(image) }) })).image;
    }

    async uploadDescription(productId: number, image: FileSource) {
        return this.#http.request<DescriptionImage>("POST", `/products/${productId}/images`, { body: Http.form({ type: "description", image: await Http.file(image) }) });
    }

    async order(productId: number, imageIds: number[]) {
        await this.#http.request("PUT", `/products/${productId}/images/order`, { body: { ids: imageIds } });
    }

    async delete(productId: number, imageId: number) {
        await this.#http.request("DELETE", `/products/${productId}/images/${imageId}`);
    }
}
