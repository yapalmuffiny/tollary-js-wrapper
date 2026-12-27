import { Http } from "./Http.ts";
import { AnalyticsHelper } from "./helpers/AnalyticsHelper.ts";
import { CheckoutsHelper } from "./helpers/CheckoutsHelper.ts";
import { PaymentsHelper } from "./helpers/PaymentsHelper.ts";
import { PromotionsHelper } from "./helpers/PromotionsHelper.ts";
import { UsersHelper } from "./helpers/UsersHelper.ts";
import { ProductsHelper } from "./helpers/products/ProductsHelper.ts";
import type { Bundle, BundleFields, Category, Coupon, CouponFields, Sale, SaleFields } from "./types.ts";

export class Wrapper {
    readonly #url: string;
    #http: Http | null = null;

    constructor(url = "https://tollary.com/api") {
        this.#url = url;
    }

    async init(token: string, health = true) {
        this.#http = new Http(this.#url, token);
        if (health) await this.health();
    }

    async health() {
        await this.categories();
    }

    async ping() {
        const start = Date.now();
        await this.health();
        return Date.now() - start;
    }

    http() {
        if (this.#http === null) throw new Error("Call init with a token first.");
        return this.#http;
    }

    categories() {
        return this.http().data<Category[]>("GET", "/categories");
    }

    products() {
        return new ProductsHelper(this.http());
    }

    bundles() {
        return new PromotionsHelper<Bundle, BundleFields>(this.http(), "/bundles");
    }

    coupons() {
        return new PromotionsHelper<Coupon, CouponFields>(this.http(), "/coupons");
    }

    sales() {
        return new PromotionsHelper<Sale, SaleFields>(this.http(), "/sales");
    }

    users() {
        return new UsersHelper(this.http());
    }

    payments() {
        return new PaymentsHelper(this.http());
    }

    checkouts() {
        return new CheckoutsHelper(this.http());
    }

    analytics() {
        return new AnalyticsHelper(this.http());
    }
}
