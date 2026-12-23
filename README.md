# De Broodbond

Website for **De Broodbond**, a community supported bakery (CSB).
It's built with **Next.js** (static export) and **TinaCMS**, uses **Stripe** for monthly bread
subscriptions, and is hosted on **Cloudflare Pages**. There's no database and no
server of our own.

> Status: local prototype. Text, members, events, prices and the address are
> **placeholders**. Nothing is deployed yet.

**Docs:**
- [docs/SETUP.md](docs/SETUP.md): accounts to create, keys and where they go, going live, content management, placeholders still to replace.
- [STRIPE_INTEGRATION_TODO.md](STRIPE_INTEGRATION_TODO.md): Stripe checkout setup (products, prices, customer portal, testing).

## Pages

| Route | What it is |
| --- | --- |
| `/` | Redirects to `/en/` (English is the default; the flag dropdown in the header switches to Dutch) |
| `/nl/`, `/en/` | Landing page: hero, how it works, plans, upcoming events |
| `/<lang>/who-we-are/` | Sections: our team, our products, mission & vision, cooperative ecosystem (old `/about/` redirects here) |
| `/<lang>/events/` | Interactive month calendar (click an event to see details in a popup), upcoming list, where to buy |
| `/<lang>/subscribe/` | The 3 monthly plans (5 / 10 / 15 loaves), "manage subscription", FAQ |
| `/<lang>/subscribe/checkout/?plan=…` | Embedded Stripe payment form |
| `/<lang>/subscribe/thanks/` | Stripe redirects here after a successful payment |
| `/<lang>/get-involved/` | Sections: become a volunteer, vacancies, get a subscription (short text + link to `/subscribe/`) |
| `/<lang>/knowledge-bank/` | Sections: recipes, cooperative working resources, other projects, blog (newest post + list of all posts) |
| `/<lang>/knowledge-bank/recipes/<file>/`, `/<lang>/knowledge-bank/blog/<YYMMDD>/` | One page per recipe and per blog post |
| `/<lang>/contact/` | Newsletter signup popup (provider not chosen yet), contact form (Web3Forms: name, email, phone, reason, message) and a Google Maps map |
| `/<lang>/privacy/` | Privacy statement (placeholder, still needs review) |
| `/admin/` | TinaCMS editor |

## Develop locally

Use Node 20 or 22 (see `.nvmrc`).

```powershell
npm install
npm run dev          # site + CMS in local mode
```

- Site: <http://localhost:3000>
- Editor: <http://localhost:3000/admin/index.html>. Edits are written straight to `content/`.

Production-like test (no deploy):

```powershell
npm run build        # -> ./out
npm run preview      # serves ./out on http://localhost:4000
```

Copy `.env.example` to `.env` to add keys as accounts get created. Everything
works without them:

- Without `NEXT_PUBLIC_WEB3FORMS_KEY`, the contact form runs in test mode and only logs the message.
- Without `TINA_TOKEN`, `npm run build` builds the editor in local mode.
- Without Stripe keys, the checkout page shows a "payment unavailable" message.

## Architecture

```
Visitor ──► Static site on Cloudflare Pages (/nl, /en)
              ├─ Content from content/*.json (edited via TinaCMS → git commit → rebuild)
              ├─ Calendar: events from content/events, popup per event, "add to Google Calendar"
              ├─ Map: Google Maps embed of the bakery address (no API key needed)
              ├─ Contact form ──► Web3Forms API ──► email to the bakery inbox
              ├─ "Choose this plan" ──► /<lang>/subscribe/checkout/ (embedded Stripe form)
              │     └─ POST /api/create-checkout-session (Cloudflare Pages Function, secret key)
              │     └─ paid ──► /<lang>/subscribe/thanks/
              └─ "Manage subscription" ──► Stripe Customer Portal (email login code;
                                            switch plan / payment method / cancel)
```

### Content (TinaCMS collections)

| Collection | Files | Notes |
| --- | --- | --- |
| Site settings | `content/settings/settings.json` | Name, email, address, map coordinates, Stripe portal link |
| Page texts | `content/pages/*.json` | One file per page (`home`, `whoWeAre`, `getInvolved`, `knowledgeBank`, `events`, `subscribe`, `contact`, `privacy`), each field in both `nl` and `en` |
| Subscription plans | `content/plans/*.json` | Loaves, displayed price, text. The file name (slug) maps to a Stripe Price in the Pages Function. |
| Members | `content/members/*.json` | Name, role, bio, photo |
| Events | `content/events/*.json` | Title, type, start/end, location, description |
| Where to buy | `content/outlets/*.json` | Shops and markets that sell the bread |
| Vacancies | `content/vacancies/*.json` | Title, hours, deadline, description; untick "Show on the website" when filled |
| Recipes | `content/recipes/*.json` | Title, photo, ingredients, method; each gets its own page |
| Resources | `content/resources/*.json` | Cooperative working & decision making: title, type, link, description |
| Other projects | `content/projects/*.json` | Name, location, website, photo, description |
| Blog posts | `content/blog/*.json` | File name is set from the date (`YYMMDD`, then `YYMMDD-2`, ...) and can't be edited |

Fixed interface text (buttons, form labels) is in `lib/ui.js`.

### Visual editing

`/admin` shows the real page next to the edit form (click any dashed text to edit it, changes show live).
This needs three things, already in place:

1. `ui.router` on each collection in `tina/config.ts`: which page opens next to the form (always the English page; use the language dropdown for Dutch).
2. Pages load content with `useTina` via `lib/live.js` (`useDoc`, `useList`); `lib/content.js` builds the matching `{ query, variables, data }` from the JSON files.
3. `data-tina-field` markers on the text (`tinaField(...)` / `tf(obj, lang)`). **When adding a new editable element, add the marker too**, otherwise it only appears in the sidebar form.

Gotchas:
- `npm run build` writes the production editor into `public/admin/` and breaks a running `npm run dev` ("Failed loading TinaCMS assets"). Restart `npm run dev` after a build.
- After changing the schema in `tina/config.ts`, restart `npm run dev`.

## Stripe (embedded checkout)

The site embeds Stripe's payment form on `/<lang>/subscribe/checkout/?plan=<slug>`.
A Cloudflare Pages Function (`functions/api/create-checkout-session.js`) creates the
Checkout Session using the secret key. Remaining setup steps are in
[STRIPE_INTEGRATION_TODO.md](STRIPE_INTEGRATION_TODO.md).

To test it locally (it needs the Pages Function, which `next dev` doesn't run):

```powershell
npm run dev:stripe   # build + wrangler pages dev -> http://localhost:8788
```

## Hosting & services

No credentials belong in this repo. Keep them in the shared password manager.

| Concern | Service | Cost |
| --- | --- | --- |
| Domain | Registrar (TBD) | about €10/yr |
| Hosting, DNS, email forwarding | Cloudflare (Pages, DNS, Email Routing) | Free |
| Code | GitHub (to be moved to the bakery's own org) | Free |
| CMS | TinaCMS Cloud | Free tier |
| Subscriptions & payments | Stripe | Per-transaction fees only |
| Contact form | Web3Forms | Free |
| Map | Google Maps embed (no API key) | Free |

### Secrets and keys (names only)

| Name | Where | Used for |
| --- | --- | --- |
| `NEXT_PUBLIC_TINA_CLIENT_ID` | Cloudflare Pages env and GitHub secret | Tina Cloud project (public id) |
| `TINA_TOKEN` | Cloudflare Pages env and GitHub secret | Building the `/admin` editor |
| `NEXT_PUBLIC_WEB3FORMS_KEY` | Cloudflare Pages env and local `.env` | Contact form (public by design) |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Cloudflare Pages env (build) and local `.env` | Stripe.js in the browser (public by design) |
| `STRIPE_SECRET_KEY` | Cloudflare Pages secret and local `.dev.vars` | Creating Checkout Sessions (server only) |

### Cloudflare Pages settings (when we deploy)

- Build command: `npm run build`
- Output directory: `out`
- Environment: `NODE_VERSION=22`, plus the variables above.

## Moving to the bakery's GitHub org

- Transfer the repo: Settings → Danger Zone → Transfer.
- Re-create the secrets.
- Reconnect Cloudflare Pages and Tina Cloud to the new repo.

While the repo is under a personal account, commits use the repo-local identity `AviadAvr <124437932+AviadAvr@users.noreply.github.com>` (GitHub noreply address, `git config --local user.*`). After the move to the bakery's org, switch it to a bakery identity.
