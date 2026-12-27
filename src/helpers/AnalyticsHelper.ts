import type { Http } from "../Http.ts";
import type { AnalyticsFilter, AnalyticsOverview, AnalyticsProducts, AnalyticsTestServers, AnalyticsTimeseries } from "../types.ts";

export class AnalyticsHelper {
    readonly #http: Http;

    constructor(http: Http) {
        this.#http = http;
    }

    overview(query: AnalyticsFilter = {}) {
        return this.#http.request<AnalyticsOverview>("GET", "/analytics", { query });
    }

    timeseries(query: AnalyticsFilter & { interval?: "day" | "week" | "month" } = {}) {
        return this.#http.request<AnalyticsTimeseries>("GET", "/analytics/timeseries", { query });
    }

    products(query: AnalyticsFilter = {}) {
        return this.#http.request<AnalyticsProducts>("GET", "/analytics/products", { query });
    }

    testServers(query: AnalyticsFilter & { page?: number } = {}) {
        return this.#http.request<AnalyticsTestServers>("GET", "/analytics/test-servers", { query });
    }
}
