import type { Http } from "../../Http.ts";
import type { Paging, Product, ProductChanges, ProductCheck, ProductFields, ProductSearch, Review, SearchPage } from "../../types.ts";
import { AddonsHelper } from "./AddonsHelper.ts";
import { ImagesHelper } from "./ImagesHelper.ts";
import { ReleasesHelper } from "./ReleasesHelper.ts";
import { SplitsHelper } from "./SplitsHelper.ts";
import { UploadsHelper } from "./UploadsHelper.ts";

export class ProductsHelper {
    readonly #http: Http;

    constructor(http: Http) {
        this.#http = http;
    }

    search(query: ProductSearch = {}) {
        return this.#http.request<SearchPage>("GET", "/products", { query });
    }

    listOwned(query: Paging = {}) {
        return this.#http.data<Product[]>("GET", "/store-products", { query });
    }

    listOwnedAll(shouldContinue?: (product: Product) => boolean) {
        return this.#http.listAll<Product>("/store-products", shouldContinue);
    }

    listByStore(storeId: number, query: Paging = {}) {
        return this.#http.data<Product[]>("GET", `/stores/${storeId}/products`, { query });
    }

    listByStoreAll(storeId: number, shouldContinue?: (product: Product) => boolean) {
        return this.#http.listAll<Product>(`/stores/${storeId}/products`, shouldContinue);
    }

    listByUser(userId: number, query: Paging = {}) {
        return this.#http.data<Product[]>("GET", `/users/${userId}/products`, { query });
    }

    listByUserAll(userId: number, shouldContinue?: (product: Product) => boolean) {
        return this.#http.listAll<Product>(`/users/${userId}/products`, shouldContinue);
    }

    listBlueprint() {
        return this.#http.data<Product[]>("GET", "/products/blueprint");
    }

    fetch(productId: number) {
        return this.#http.data<Product>("GET", `/products/${productId}`);
    }

    create(fields: ProductFields) {
        return this.#http.data<Product>("POST", "/products", { body: fields });
    }

    modify(productId: number, fields: ProductChanges) {
        return this.#http.data<Product>("PATCH", `/products/${productId}`, { body: fields });
    }

    check(productId: number) {
        return this.#http.data<ProductCheck>("GET", `/products/${productId}/check`);
    }

    acceptSuggestion(productId: number) {
        return this.#http.data<Product>("POST", `/products/${productId}/suggestion/accept`);
    }

    async declineSuggestion(productId: number) {
        await this.#http.request("POST", `/products/${productId}/suggestion/decline`);
    }

    reviews(productId: number) {
        return this.#http.data<Review[]>("GET", `/products/${productId}/reviews`);
    }

    images() {
        return new ImagesHelper(this.#http);
    }

    addons() {
        return new AddonsHelper(this.#http);
    }

    releases() {
        return new ReleasesHelper(this.#http);
    }

    uploads() {
        return new UploadsHelper(this.#http);
    }

    splits() {
        return new SplitsHelper(this.#http);
    }
}
