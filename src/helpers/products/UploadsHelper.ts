import type { Http } from "../../Http.ts";
import type { Upload } from "../../types.ts";

export class UploadsHelper {
    readonly #http: Http;

    constructor(http: Http) {
        this.#http = http;
    }

    start(productId: number, filename: string, size: number) {
        return this.#http.data<Upload>("POST", `/products/${productId}/uploads`, { body: { filename, size } });
    }

    append(productId: number, uploadId: string, offset: number, part: Blob) {
        return this.#http.data<Upload>("PUT", `/products/${productId}/uploads/${uploadId}`, { query: { offset }, body: part.slice(0, part.size, "application/octet-stream") });
    }

    fetch(productId: number, uploadId: string) {
        return this.#http.data<Upload>("GET", `/products/${productId}/uploads/${uploadId}`);
    }

    async delete(productId: number, uploadId: string) {
        await this.#http.request("DELETE", `/products/${productId}/uploads/${uploadId}`);
    }

    async send(productId: number, file: File) {
        let upload = await this.start(productId, file.name, file.size);
        try {
            while (!upload.complete) upload = await this.append(productId, upload.id, upload.received, file.slice(upload.received, upload.received + upload.chunk_size));
            return upload;
        } catch (error) {
            await this.delete(productId, upload.id).catch(() => null);
            throw error;
        }
    }
}
