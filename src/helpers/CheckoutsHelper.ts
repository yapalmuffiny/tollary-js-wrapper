import type { Http } from "../Http.ts";
import type { Checkout, CheckoutFields } from "../types.ts";

export class CheckoutsHelper {
    readonly #http: Http;

    constructor(http: Http) {
        this.#http = http;
    }

    create(fields: CheckoutFields) {
        return this.#http.data<Checkout>("POST", "/checkouts", { body: fields });
    }

    fetch(checkoutId: string) {
        return this.#http.data<Checkout>("GET", `/checkouts/${encodeURIComponent(checkoutId)}`);
    }
}
