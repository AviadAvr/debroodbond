# Stripe integration – TODO

This is the single source of truth for finishing the Stripe embedded checkout.

## Values to Replace

The following values are placeholders and must be updated before going live.

**Files containing placeholders:**
- [functions/api/create-checkout-session.js](functions/api/create-checkout-session.js)
- [.env.example](.env.example) → copy to `.env`
- [.dev.vars.example](.dev.vars.example) → copy to `.dev.vars`

| Field | Current Value | What to Set |
|-------|--------------|-------------|
| mode | subscription | Already set to `"subscription"`, because all 3 plans are monthly recurring. Only change it to `"payment"` if one-time products are added. |
| line_items[].price (`PRICES["5-loaves"]`) | price_... | The monthly recurring Price ID of the "5 loaves" product ([Dashboard → Products](https://dashboard.stripe.com/prices)). |
| line_items[].price (`PRICES["10-loaves"]`) | price_... | The monthly recurring Price ID of the "10 loaves" product. |
| line_items[].price (`PRICES["15-loaves"]`) | price_... | The monthly recurring Price ID of the "15 loaves" product. |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | pk_test_... | Publishable key from https://dashboard.stripe.com/test/apikeys |
| `STRIPE_SECRET_KEY` | sk_test_... | Secret key from the same page (server only) |

> The `PRICES` keys must match the plan file names in `content/plans/` (`5-loaves`, `10-loaves`, `15-loaves`).
> The values must be **Price IDs** (starting with `price_`), not amounts and not product IDs (`prod_...`).
> To find one: Product catalog → open the product → Pricing → the price's "⋯" menu → **Copy price ID**.
> If a plan is added or renamed in the CMS, add or update its entry in `PRICES`.
> Also keep the prices shown in the CMS in line with the Stripe prices.

## Configured Parameters

These parameters were configured in Checkout Studio and are already set correctly.

**Files containing these parameters:**
- [functions/api/create-checkout-session.js](functions/api/create-checkout-session.js)

| Parameter | Value |
|-----------|-------|
| ui_mode | form |
| billing_address_collection | auto |
| phone_number_collection | { enabled: false } |
| automatic_tax | { enabled: false } |
| payment_method_collection | always |
| submit_type | auto |
| integration_identifier | custom_embedded_web_0001 |

These were also added because embedded forms need them:

| Parameter | Value |
|-----------|-------|
| return_url | `<site origin>/<lang>/subscribe/thanks/?session_id={CHECKOUT_SESSION_ID}` |

## Setup

1. **Stripe account.** Create it under the bakery's identity, not a personal one. You need a KvK number, a business IBAN and an ID for the owner.
2. **Products.** In test mode, create 3 products ("5 / 10 / 15 loaves per month"), each with a **monthly recurring** price in EUR. Put the 3 Price IDs into `PRICES`.
3. **Payment methods.** Enable card, iDEAL and SEPA Direct Debit under [Settings → Payment methods](https://dashboard.stripe.com/settings/payment_methods).
4. **Keys.**
   - `.env`: `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...` (inlined into the site at build time).
   - `.dev.vars`: `STRIPE_SECRET_KEY=sk_test_...` (read by the Pages Function locally).
   - Production: set both in Cloudflare Pages → Settings → Variables and secrets. The publishable key is a build variable; the secret key is an encrypted secret.
5. **Dependencies.** These are already installed: `stripe` (v23.2.0, API version `2026-11-18.endive`, which is newer than Dahlia) and `wrangler` (dev only).
6. **Customer portal.** This lets members change or cancel their subscription:
   - In [Settings → Billing → Customer portal](https://dashboard.stripe.com/settings/billing/portal), allow switching between the 3 prices, cancelling, and updating the payment method.
   - Copy the **login link** into the CMS under *Site settings → Stripe customer portal login link*.
7. **Customer emails.** Turn on successful-payment and receipt emails under [Settings → Customer emails](https://dashboard.stripe.com/settings/emails).

### Run locally

```powershell
copy .env.example .env            # fill in the pk_test key
copy .dev.vars.example .dev.vars  # fill in the sk_test key
npm run dev:stripe                # build + wrangler pages dev -> http://localhost:8788
```

`npm run dev` (Next.js + Tina) does **not** run the Pages Function, so checkout only works with `npm run dev:stripe`.

## Project structure (new and changed files)

```
functions/api/create-checkout-session.js  # NEW  Cloudflare Pages Function, creates the Checkout Session
pages/[lang]/subscribe/checkout.js        # NEW  Page with the embedded Stripe form
wrangler.toml                             # NEW  Pages config (output dir, nodejs_compat)
.dev.vars.example                         # NEW  Template for the server-side secret key
pages/_document.js                        # Loads https://js.stripe.com/dahlia/stripe.js
components/PlanCards.js                   # Buttons now open the checkout page
lib/ui.js, styles/globals.css             # Checkout texts and styles
tina/config.ts, content/plans/*.json      # Removed the old "Stripe Payment Link" field
```

## How it works

1. The visitor clicks **Choose this plan**, which goes to `/<lang>/subscribe/checkout/?plan=10-loaves`.
2. The page POSTs `{ plan, lang }` to `/api/create-checkout-session`.
3. The Pages Function looks up the Price ID and creates a Checkout Session (`ui_mode: "form"`, `mode: "subscription"`). It returns `{ client_secret }`.
4. The browser runs `stripe.initCheckoutFormSdk({ clientSecret, appearance })`, mounts the form in `#checkout-form`, and calls `actions.confirm(...)` when the form is submitted.
5. Stripe creates the customer and subscription, sends the receipt, and redirects to `/<lang>/subscribe/thanks/?session_id=...`.
6. The thanks page calls `GET /api/session-status` ([functions/api/session-status.js](functions/api/session-status.js)) and shows one of these messages:

   | Session status | Payment status | Message shown |
   |---|---|---|
   | `complete` | `paid` | Thank you |
   | `complete` | `unpaid` | Payment still processing (for example SEPA) |
   | `open` or `expired` | any | Payment failed. Redirect methods like iDEAL also return here when the payment fails or is cancelled. |

7. Members manage their subscription later through the Stripe Customer Portal.

## Testing

Use test mode (`pk_test_` / `sk_test_` keys):

| Card | Result |
|------|--------|
| 4242 4242 4242 4242 | Succeeds |
| 4000 0025 0000 3155 | Requires 3D Secure authentication |
| 4000 0000 0000 9995 | Declined (insufficient funds) |

Use any future expiry date, any CVC and any postal code. For SEPA, use the test IBAN `NL39RABO0300065264`. iDEAL test payments let you choose success or failure on Stripe's test page.

## Next steps

- [ ] Replace the 3 `price_...` placeholders and add the test keys, then run a test subscription end to end.
- [ ] Optionally match `appearance` in `pages/[lang]/subscribe/checkout.js` to the site colours (for example `colorPrimary: "#8a4b22"`).
- [ ] **Fulfillment and order tracking.** There is no database, so the Stripe Dashboard (Customers / Subscriptions) is the member list. For the bake list, export subscriptions or filter by price.
- [ ] Optionally add a webhook (`checkout.session.completed`, `customer.subscription.updated/deleted`) as a second Pages Function if notifications or automation are needed. It would use `STRIPE_WEBHOOK_SECRET`.
- [ ] Optionally collect a pick-up location as a custom field on the session.
- [ ] Optionally add Terms of Service consent (`consent_collection`) once the terms exist.
- [ ] Switch to live keys and live Price IDs before launch.

## Resources

- https://support.stripe.com
- https://docs.stripe.com/mcp
