export class Throttler {
    #until = 0;

    pause(seconds: number) {
        this.#until = Math.max(this.#until, Date.now() + seconds * 1000);
    }

    async wait() {
        while (Date.now() < this.#until) await new Promise(resolve => setTimeout(resolve, this.#until - Date.now()));
    }
}
