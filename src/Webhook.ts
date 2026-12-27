import { createHmac, timingSafeEqual } from "node:crypto";
import type { WebhookMessage } from "./types.ts";

export class Webhook {
    readonly #secret: string;

    constructor(secret: string) {
        this.#secret = secret;
    }

    verify(body: string | Uint8Array, signature: string) {
        const expected = Buffer.from(`sha256=${createHmac("sha256", this.#secret).update(body).digest("hex")}`);
        const received = Buffer.from(signature);
        return expected.length === received.length && timingSafeEqual(expected, received);
    }

    parse(body: string | Uint8Array, signature: string): WebhookMessage {
        if (!this.verify(body, signature)) throw new Error("The webhook signature does not match.");
        return JSON.parse(Buffer.from(body).toString());
    }
}
