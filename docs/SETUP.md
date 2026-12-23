# Setup guide: accounts, keys and going live

Everything needed to take this site from a local prototype to a live website.
The Stripe checkout details are in [../STRIPE_INTEGRATION_TODO.md](../STRIPE_INTEGRATION_TODO.md).

**Rule:** all accounts are created under the bakery's identity (shared email,
bakery name), never under a personal account. Store every login in the shared
password manager and turn on 2FA everywhere.

## 1. Accounts to create

Create them in this order. Each one uses the shared bakery email address.

| # | Account | Why | Needs | Cost |
|---|---------|-----|-------|------|
| 1 | **Shared email**, e.g. `debroodbond@gmail.com` (or Proton) | Root of all other accounts; receives mail and form messages | Phone number for 2FA (bakery's) | Free |
| 2 | **Bitwarden** (shared organization) | Holds all passwords, keys and recovery codes | Shared email | Free |
| 3 | **Domain registrar** (a `.nl`-capable one: TransIP, Hostnet, Namecheap) | `debroodbond.nl` and/or `.com` | Business details, payment method | about €8-12/yr per domain |
| 4 | **Cloudflare** | DNS, hosting (Pages + Functions), free email forwarding | Shared email | Free |
| 5 | **GitHub**: a free *organization* (`debroodbond`) owned by the shared email | Owns the code; TinaCMS commits content here | Shared email; add yourself and your friend as members | Free |
| 6 | **TinaCMS Cloud** (app.tina.io), signed in with the GitHub org account | The `/admin` editor for your friend | GitHub org | Free tier (up to 2 users) |
| 7 | **Stripe** | Monthly subscriptions, payments, customer portal, receipts | **Registered business**: KvK number, business IBAN, ID of the owner/director. Your friend has to do this one. | No monthly fee; per-transaction fees (see README) |
| 8 | **Web3Forms** (web3forms.com) | Sends contact form messages by email | Shared email address (messages go there) | Free (250/month) |
| 9 | *Optional:* **Resend** or **Brevo** | Lets Gmail "send mail as" `info@debroodbond.nl` | Domain DNS access | Free tier |

Not needed: a Google Cloud account (the Google Maps embed uses no key), or a
database. If the map is ever switched to the Google Maps JavaScript API, a Google
Cloud account with billing is required.

## 2. Keys and where they go

None of these are committed to git. `.env` and `.dev.vars` are git-ignored; the
`.example` files show the format.

| Name | Public? | Where to get it | Local | Production (Cloudflare Pages) |
|------|---------|-----------------|-------|-------------------------------|
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` (`pk_...`) | Yes | Stripe → Developers → API keys | `.env` | Build variable |
| `STRIPE_SECRET_KEY` (`sk_...`) | **No** | Same page | `.dev.vars` | **Encrypted secret** (used by the Functions) |
| `NEXT_PUBLIC_WEB3FORMS_KEY` | Yes | web3forms.com → create access key | `.env` | Build variable |
| `NEXT_PUBLIC_TINA_CLIENT_ID` | Yes | app.tina.io → project | `.env` | Build variable |
| `TINA_TOKEN` | **No** | app.tina.io → project → Tokens | `.env` | Build secret (also a GitHub Actions secret for the PR build check) |
| `NODE_VERSION` = `22` | Yes | - | - | Build variable |

Test keys (`pk_test_`, `sk_test_`) are used locally. The live site needs the
**live** keys (`pk_live_`, `sk_live_`) and live Price IDs.

Also in the code (not secret): the Stripe **Price IDs** in `PRICES` in
`functions/api/create-checkout-session.js`. They are currently **test-mode** IDs;
live mode has its own products and IDs.

## 3. Run it locally

```powershell
npm install
copy .env.example .env             # add pk_test key (others optional)
copy .dev.vars.example .dev.vars   # add sk_test key
npm run dev                        # site + CMS editor: http://localhost:3000, /admin/
npm run dev:stripe                 # production-like build with the checkout function: http://localhost:8788
```

Use `npm run dev` for editing content and `npm run dev:stripe` for testing
payments. Stripe test card: `4242 4242 4242 4242`, any future date, any CVC.

## 4. Go live, step by step

1. **Replace placeholders** (see section 6).
2. **GitHub:** create the org and an empty repo, then either transfer this repo
   to it or push to it (`git remote add origin ...`, `git push`). Add the secrets
   `NEXT_PUBLIC_TINA_CLIENT_ID` and `TINA_TOKEN` to Settings → Secrets → Actions.
3. **Tina Cloud:** create a project on the GitHub repo, branch `main`. Copy the
   client ID and a read-only token. Add the site URL to the project's allowed
   sites. Check that `/admin/` on the live site lets your friend log in.
4. **Domain:** register it, then point its nameservers at Cloudflare (Cloudflare
   → Add a site).
5. **Cloudflare Pages:** Workers & Pages → Create → Pages → connect the GitHub
   repo. Build command `npm run build`, output directory `out`. Add the
   variables from section 2 (secrets as encrypted). Add the custom domain.
   - `wrangler.toml` is in the repo. If the dashboard shows variables as locked
     because of it, set `STRIPE_SECRET_KEY` with
     `npx wrangler pages secret put STRIPE_SECRET_KEY --project-name debroodbond`
     and check Cloudflare's current docs for plain variables.
6. **Email, receiving:** Cloudflare → Email → Email Routing: forward
   `info@debroodbond.nl` to the shared mailbox.
7. **Email, sending (optional):** in Gmail, Settings → Accounts → "Send mail as",
   using the SMTP details of Resend or Brevo. Add their SPF/DKIM records to the
   Cloudflare DNS. Keep a DMARC record too.
8. **Web3Forms:** set the access key's destination to the shared mailbox and
   send a test message from the live contact page.
9. **Stripe, switch to live mode:**
   - complete the business verification;
   - enable iDEAL, SEPA Direct Debit and card (Settings → Payment methods);
   - recreate the 3 products with **monthly** prices, then put the live
     `price_...` IDs into `PRICES` (see [../STRIPE_INTEGRATION_TODO.md](../STRIPE_INTEGRATION_TODO.md));
   - configure the **Customer portal** (Settings → Billing → Customer portal):
     allow plan switching between the 3 prices, cancellation at end of period,
     payment method updates and invoices; activate the login link;
   - paste the live login link into the CMS: *Site settings → Stripe customer
     portal login link*;
   - add branding (logo, colours), privacy/terms URLs, and turn on customer
     emails (Settings → Customer emails);
   - swap in the live keys in Cloudflare.
10. **Test end to end with a real small payment**, then cancel and refund it in the
    portal/Dashboard.
11. **Tell Google/search engines:** optional, add the site to Google Search Console.

## 5. Day-to-day content management

Your friend uses `/admin/` (log in with the Tina Cloud account). Saving commits
to GitHub and the site redeploys in a minute or two.

| Task | How |
|------|-----|
| Add an event (calendar and "Coming up") | Events → Create new. One entry feeds the calendar, the list and the popup. Past events leave "Coming up" automatically. |
| Edit page texts (Dutch and English) | *Page: ...* (one per page, e.g. *Page: Who we are*; each section of a page has its own fields). Or open the page in the editor and click the text. |
| Members, "where to buy" places | Members, Where to buy |
| Vacancies, recipes, resources, other projects | The collection of that name → Create new. Type a file name yourself (e.g. `head-baker`). |
| Blog post | Blog posts → Create new. The file name is filled in from the date automatically. |
| Address, email, Instagram, map | Site settings (the address also places the Google Maps pin) |
| Change a plan's text | Subscription plans |
| **Change a price, or add/remove a plan** | Needs a **new price/product in Stripe** and a code change: replace the `price_...` ID in `PRICES` (`functions/api/create-checkout-session.js`), update the displayed price in the CMS, and update the Customer portal's allowed plans. Existing subscribers keep their old price. |

The last row is the one part that isn't CMS-only. Moving the Price ID into the CMS
is possible (ask the developer).

## 6. Placeholders still to replace

- Bakery name details, address (`Van der Werfstraat 25...`), email, phone, Instagram: *Site settings*.
- All page text in the *Page: ...* collections (the current text is sample text).
- Members (names, photos), events, "where to buy" entries: sample content.
- Plan prices shown in the CMS (`€ 27,50 / 52,50 / 75`) so they match Stripe (`€50 / 80 / 100` in test mode).
- Logo and favicon: `public/logo.svg`, `public/favicon.svg` are placeholders.
- **Privacy statement** (`content/pages/privacy.json`): a draft. Have it reviewed (AVG/GDPR), and add terms for subscriptions (Stripe needs a terms/privacy URL).
- Dutch translations: check them with a native speaker.

## 7. Later / optional

- Webhook (`checkout.session.completed`, `customer.subscription.*`) as a Pages Function for notifications or automation (needs `STRIPE_WEBHOOK_SECRET`).
- A pick-up location custom field on the Stripe session.
- Move the Price IDs into the CMS (see section 5).
- Google Calendar as the source for events (trade-offs discussed; not implemented).
- Cookie notice, if analytics or other trackers are added. The Google Maps embed can set cookies (mentioned in the privacy text).
