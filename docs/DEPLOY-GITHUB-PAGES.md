# Deploy to GitHub Pages

The site is published by `.github/workflows/deploy-github-pages.yml`. Every push to `main` builds the site and publishes it to `https://aviadavr.github.io/debroodbond/`.

## One-time setup

1. **Turn on Pages:** on GitHub, go to the repository → **Settings → Pages → Build and deployment → Source: GitHub Actions**.
2. **Add secrets** (Settings → Secrets and variables → Actions → New repository secret):
   - `NEXT_PUBLIC_TINA_CLIENT_ID` and `TINA_TOKEN` (for `/admin`)
   - `NEXT_PUBLIC_WEB3FORMS_KEY` (contact form)
   - `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` (subscription page; the page still loads without it)
3. **Allow the Pages address in TinaCMS:** in app.tina.io, add `https://aviadavr.github.io` to the project's allowed domains, so `/admin` works there.

## Publish a change

1. Commit your changes to `main` and push.
2. Go to the **Actions** tab and wait for "Deploy to GitHub Pages" to show a green tick (about 2 minutes).
3. Open `https://aviadavr.github.io/debroodbond/`.

To republish without a code change, open the workflow in the Actions tab and click **Run workflow**.

## Limits on GitHub Pages

- **Subscriptions don't work.** Checkout runs as a Cloudflare Pages Function, which GitHub Pages doesn't run. Keep Cloudflare Pages for the live site if subscriptions are needed.
- **`public/_redirects` is ignored.** Only Cloudflare reads it. The old `/about/` addresses won't redirect on GitHub Pages.
- **Address:** the site lives under `/debroodbond/`. A custom domain would remove that prefix, but it would need a `CNAME` file and the domain's DNS settings.

## Local build with the same path

```powershell
$env:BASE_PATH="/debroodbond"; $env:NEXT_PUBLIC_BASE_PATH="/debroodbond"; npm run build
```

Without these variables the build uses the root path, as Cloudflare Pages does.
