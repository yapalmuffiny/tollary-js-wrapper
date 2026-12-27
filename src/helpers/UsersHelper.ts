import type { Http } from "../Http.ts";
import type { License, User } from "../types.ts";

export class UsersHelper {
    readonly #http: Http;

    constructor(http: Http) {
        this.#http = http;
    }

    self() {
        return this.#http.data<User>("GET", "/users/me");
    }

    fetchByDiscord(discordId: string) {
        return this.#http.data<number>("GET", "/users/discord", { query: { id: discordId } });
    }

    licenses(userId: number) {
        return this.#http.data<License[]>("GET", `/users/${userId}/licenses`);
    }
}
