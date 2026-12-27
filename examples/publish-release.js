import { Wrapper } from "@zerodev-ca/tollary-js-wrapper";

const wrapper = new Wrapper();
await wrapper.init(process.env.TOLLARY_TOKEN);

const release = await wrapper.products().releases().publish(Number(process.argv[2]), {
    name: process.argv[3],
    stage: "stable",
    changelog: process.argv[4],
    file: process.argv[5]
});
console.log(`Published ${release.name}.`);
