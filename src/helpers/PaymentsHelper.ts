import type { Http } from "../Http.ts";
import type { Payment, PaymentFilter, Paging } from "../types.ts";

export class PaymentsHelper {
    readonly #http: Http;

    constructor(http: Http) {
        this.#http = http;
    }

    list(query: PaymentFilter & Paging = {}) {
        return this.#http.data<Payment[]>("GET", "/payments", { query });
    }

    listAll(shouldContinue?: (payment: Payment) => boolean, query: PaymentFilter = {}) {
        return this.#http.listAll<Payment>("/payments", shouldContinue, query);
    }

    listByProduct(productId: number, query: Paging = {}) {
        return this.#http.data<Payment[]>("GET", `/products/${productId}/payments`, { query });
    }

    listByProductAll(productId: number, shouldContinue?: (payment: Payment) => boolean) {
        return this.#http.listAll<Payment>(`/products/${productId}/payments`, shouldContinue);
    }

    fetch(remoteId: string) {
        return this.#http.data<Payment>("GET", `/payments/${encodeURIComponent(remoteId)}`);
    }
}
