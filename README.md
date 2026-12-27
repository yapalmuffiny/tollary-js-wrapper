# Tollary JS Wrapper

A Node.js wrapper for the [Tollary API](https://tollary.com/wiki/api).

> **This is an unofficial package.** It is not made, endorsed or supported by Tollary. For problems with the wrapper, open an [issue](https://github.com/yapalmuffiny/tollary-js-wrapper/issues) here instead of contacting Tollary.

- No dependencies
- TypeScript types included
- Works with `import` and `require`
- Waits and tries again when Tollary's rate limit is reached
- Sends large releases in parts

## Install

Needs Node.js 22.12 or newer.

```bash
npm install @zerodev-ca/tollary-js-wrapper
```

## Getting Started

Create a token under API tokens in your Tollary seller dashboard. Keep it on your server, never in a page or app that others can open.

```js
import { Wrapper } from "@zerodev-ca/tollary-js-wrapper";

const wrapper = new Wrapper();
await wrapper.init(process.env.TOLLARY_TOKEN);

console.log(await wrapper.users().self());
```

With `require`:

```js
const { Wrapper } = require("@zerodev-ca/tollary-js-wrapper");
```

`init` makes one request to check the token. Pass `false` as the second argument to skip it.

Each token has scopes, chosen when you create it. A call without the right scope fails with status 403. The [API docs](https://tollary.com/wiki/api) list the scope and the fields of every endpoint.

## Examples

### Check If Someone Bought A Product

```js
const userId = await wrapper.users().fetchByDiscord("123456789012345678");
const licenses = await wrapper.users().licenses(userId);

console.log(licenses.some(license => license.product_id === 42));
```

`fetchByDiscord` fails with status 404 when nobody with a license to one of your products has linked that Discord account.

### Publish A Release

```js
await wrapper.products().releases().publish(42, {
    name: "1.2.0",
    stage: "stable",
    changelog: "Fixed the settings page",
    file: "./release.zip"
});
```

Files over 95 MB are sent in parts automatically, up to Tollary's limit of 500 MB.

### Search Products

```js
const page = await wrapper.products().search({ search: "economy", software: "Paper", sort: "newest" });

console.log(page.meta.total, page.data);
```

### Open A Checkout

```js
const checkout = await wrapper.checkouts().create({
    items: [{ product_id: 42 }],
    return_url: "https://example.com/thanks",
    cancel_url: "https://example.com/cart",
    customer_ip: "203.0.113.9"
});

console.log(checkout.url);
```

## Methods

Every method returns a promise. Field names are the same as in the [API docs](https://tollary.com/wiki/api).

### Wrapper

| Method | What It Does |
| --- | --- |
| `init(token, health)` | Sets the token and checks it |
| `health()` | Makes a small request that fails when the token does not work |
| `ping()` | Response time in milliseconds |
| `categories()` | All categories |

### Products: `wrapper.products()`

| Method | What It Does |
| --- | --- |
| `search(query)` | Searches published products, returns `data`, `links` and `meta` |
| `listOwned(paging)` | Products of your stores, drafts included |
| `listOwnedAll(shouldContinue)` | The same, from every page |
| `listByStore(storeId, paging)` | Published products of a store |
| `listByStoreAll(storeId, shouldContinue)` | The same, from every page |
| `listByUser(userId, paging)` | Published products of a member |
| `listByUserAll(userId, shouldContinue)` | The same, from every page |
| `listBlueprint()` | Published products in the Blueprint category |
| `fetch(productId)` | One product |
| `create(fields)` | Creates a draft |
| `modify(productId, fields)` | Changes a product |
| `check(productId)` | Result of the automatic check |
| `reviews(productId)` | Reviews of a product |
| `acceptSuggestion(productId)` | Accepts the review team's changes |
| `declineSuggestion(productId)` | Keeps your own version |

### Releases: `wrapper.products().releases()`

| Method | What It Does |
| --- | --- |
| `list(productId)` | Releases, newest first |
| `publish(productId, fields)` | Publishes a release |
| `modify(productId, releaseId, fields)` | Changes a release |
| `delete(productId, releaseId)` | Deletes a release |

### Large Files: `wrapper.products().uploads()`

`publish` uses these for you. They are only needed to control an upload yourself.

| Method | What It Does |
| --- | --- |
| `send(productId, file)` | Sends a whole `File` in parts |
| `start(productId, filename, size)` | Starts an upload |
| `append(productId, uploadId, offset, part)` | Sends the next part |
| `fetch(productId, uploadId)` | State of an upload |
| `delete(productId, uploadId)` | Stops an upload |

### Images: `wrapper.products().images()`

| Method | What It Does |
| --- | --- |
| `list(productId)` | Cover and gallery images |
| `upload(productId, type, image)` | Uploads a `cover` or `media` image |
| `uploadDescription(productId, image)` | Uploads a picture for the description, returns its BBCode |
| `order(productId, imageIds)` | Sets the gallery order |
| `delete(productId, imageId)` | Deletes an image |

### Addons: `wrapper.products().addons()`

| Method | What It Does |
| --- | --- |
| `list(productId)` | Addons of a product, archived ones included |
| `create(productId, fields)` | Adds an extra, enhanced support, a support period or a wider EULA |
| `modify(productId, addonId, fields)` | Changes an addon, or replaces its file |
| `delete(productId, addonId)` | Deletes an addon |

The `type` field picks the kind of addon. Without it you add an extra, which needs a file.

```js
const addons = wrapper.products().addons();

await addons.create(42, { name: "Extra Languages", price: 3.99, file: "languages.zip" });
await addons.create(42, { type: "support", price: 9.99, entitlements: ["installation"], message_title: "Setup of {product}", message: "Hi {user}, which version do you use?" });
await addons.create(42, { type: "duration", price: 4.99, variant: 365 });
await addons.create(42, { type: "license", price: 14.99, variant: "attribution_free" });
```

### Revenue Splits: `wrapper.products().splits()`

| Method | What It Does |
| --- | --- |
| `list(productId)` | Who shares in the earnings |
| `replace(productId, splits)` | Replaces the whole split, an empty list removes it |

### Bundles, Coupons And Sales

`wrapper.bundles()`, `wrapper.coupons()` and `wrapper.sales()` have the same methods.

| Method | What It Does |
| --- | --- |
| `list(storeId)` | Lists them, for the store last used in your dashboard without an id |
| `fetch(id)` | One of them |
| `create(fields)` | Creates one |
| `modify(id, fields)` | Changes one |
| `delete(id)` | Deletes one, or ends a running sale |

### Users: `wrapper.users()`

| Method | What It Does |
| --- | --- |
| `self()` | Owner of the token |
| `fetchByDiscord(discordId)` | User id of the buyer who linked this Discord account |
| `licenses(userId)` | Licenses the user has for your products |

### Payments: `wrapper.payments()`

| Method | What It Does |
| --- | --- |
| `list(query)` | Payments, newest first |
| `listAll(shouldContinue, query)` | The same, from every page |
| `listByProduct(productId, paging)` | Payments for one product |
| `listByProductAll(productId, shouldContinue)` | The same, from every page |
| `fetch(remoteId)` | One payment |

### Checkouts: `wrapper.checkouts()`

| Method | What It Does |
| --- | --- |
| `create(fields)` | Opens a checkout for a buyer without an account |
| `fetch(checkoutId)` | One checkout, with download links once it is paid |

### Analytics: `wrapper.analytics()`

| Method | What It Does |
| --- | --- |
| `overview(query)` | Totals and earnings |
| `timeseries(query)` | Numbers per day, week or month |
| `products(query)` | Numbers per product |
| `testServers(query)` | Test server activity, needs Tollary Premium |

## Reading Every Page

Methods ending in `All` read every page. Pass a function to stop early: reading ends at the first item it returns `false` for.

```js
const recent = await wrapper.payments().listAll(payment => payment.created_at >= "2026-12-01", { status: "completed" });
```

## Files

Where a method takes a file, pass a path or a `File`.

```js
await wrapper.products().images().upload(42, "cover", "./cover.png");
await wrapper.products().images().upload(42, "media", new File([buffer], "settings.png"));
```

## Errors

A failed request throws an `APIError` with `status`, `message` and `errors`, which lists the problems per field.

```js
import { APIError } from "@zerodev-ca/tollary-js-wrapper";

try {
    await wrapper.products().modify(42, { price: 1 });
} catch (error) {
    if (error instanceof APIError) console.log(error.status, error.message, error.errors);
}
```

When Tollary answers with status 429, the wrapper waits as long as Tollary asks and sends the request again. After five tries it throws the error.

## Webhooks

`Webhook` checks the signature of a [Tollary webhook](https://tollary.com/wiki/webhooks) sent as JSON. Pass the raw body, not a parsed one. `parse` throws when the signature does not match.

```js
import { Webhook } from "@zerodev-ca/tollary-js-wrapper";

const message = new Webhook(process.env.TOLLARY_WEBHOOK_SECRET).parse(body, signature);
if (message.event === "purchase") console.log(message.data.product.name);
```

`body` is the raw request body and `signature` is the `X-Webhook-Signature` header.

## Other Requests

`wrapper.http().request(method, path, { query, body })` sends any request and returns the answer as it is.

```js
await wrapper.http().request("GET", "/products", { query: { search: "economy" } });
```
