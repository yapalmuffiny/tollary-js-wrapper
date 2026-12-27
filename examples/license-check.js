import { APIError, Wrapper } from "@zerodev-ca/tollary-js-wrapper";

const wrapper = new Wrapper();
await wrapper.init(process.env.TOLLARY_TOKEN);

try {
    const licenses = await wrapper.users().licenses(await wrapper.users().fetchByDiscord(process.argv[2]));
    console.log(licenses.some(license => license.product_id === Number(process.argv[3])) ? "Owns the product." : "Does not own the product.");
} catch (error) {
    if (!(error instanceof APIError) || error.status !== 404) throw error;
    console.log("No buyer has linked this Discord account.");
}
