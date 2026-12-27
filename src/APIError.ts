export class APIError extends Error {
    readonly status: number;
    readonly errors: Record<string, string[]>;

    constructor(status: number, message: string, errors: Record<string, string[]> = {}) {
        super(message);
        this.name = "APIError";
        this.status = status;
        this.errors = errors;
    }

    static async from(response: Response) {
        const body = await response.json().catch(() => null);
        if (body === null || typeof body.message !== "string") return new APIError(response.status, `Tollary responded with ${response.status}`);
        return new APIError(response.status, body.message, body.errors);
    }
}
