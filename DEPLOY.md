# Deployment plan

## Choice: Cloudflare Pages, deployed by GitHub Actions

The app is a static site (`dist/`, about 15 MB, most of it Pyodide's WebAssembly runtime), so no
server is needed. Cloudflare Pages fits best:

| | Cloudflare Pages | Netlify | Vercel | GitHub Pages |
| --- | --- | --- | --- | --- |
| Cost | free | free tier is credit-metered | free for hobby use only | free only for public repos |
| Bandwidth | unlimited | a few tens of GB a month, shared with deploys | 100 GB/month | 100 GB/month (soft) |
| Custom headers (CSP) | `_headers` file | `_headers` file | `vercel.json` | not possible |
| Private repo | yes | yes | yes | needs a paid plan |

Every new visitor downloads about 4 MB compressed (mostly Python), so metered bandwidth is the
cost that matters. Cloudflare doesn't meter it.

Deploys happen from GitHub Actions (`.github/workflows/ci.yml`), not from Cloudflare's own Git
hook. A deploy only happens after the typecheck, the unit tests, the trace of every problem and
the build all pass.

## One-time setup (about 5 minutes, done by you)

1. Create a free Cloudflare account at dash.cloudflare.com.
2. Copy your **Account ID**: Workers & Pages → Overview → right sidebar.
3. Create an API token: My Profile → API Tokens → Create Token → Custom token.
   Permissions: **Account → Cloudflare Pages → Edit**. Nothing else.
4. Store both in the GitHub repo. Run these yourself, so the token never passes through a chat:

   ```bash
   gh secret set CLOUDFLARE_API_TOKEN -R vlad-dobrescu/dsa-visualizer
   gh variable set CLOUDFLARE_ACCOUNT_ID -R vlad-dobrescu/dsa-visualizer --body "<account id>"
   ```

5. Push anything to `main` (or re-run the latest CI run). The `dsa-visualizer` Pages project was created on the first deploy
   (to recreate it: `npx wrangler pages project create dsa-visualizer --production-branch=main`), and every deploy publishes to it. **Live at https://dsa-visualizer-8pa.pages.dev** (`dsa-visualizer.pages.dev` was already taken by someone else, so Cloudflare added a suffix; a custom domain removes it).

## After that

- **Production:** every push to `main` that passes CI goes live.
- **Previews:** every pull request gets its own URL, shown on the run's "preview" environment.
- **Rollback:** revert the commit and push, or pick an older deployment in the Pages dashboard.
- **Custom domain (optional, about $10 a year for the domain):** Pages → Custom domains. If the
  domain's DNS is on Cloudflare, the certificate is automatic.
- **Analytics (optional, free):** Cloudflare Web Analytics, toggled on in the Pages project. It
  uses no cookies, so no consent banner is needed.

## What production already has

- Security headers on every response (`security-headers.json`, which the build writes into
  `dist/_headers`):
  - a CSP that allows only the site's own origin (plus `wasm-unsafe-eval` for Pyodide);
  - `frame-ancestors 'none'`, `nosniff`, a referrer policy, a permissions policy, and COOP.
- Hashed assets cached for a year. Libraries sit in their own `vendor` chunk, so a content
  change doesn't make visitors download React again.
- User code runs only in the visitor's browser, inside a Web Worker. A run that hangs is killed
  after 15 seconds and the worker restarts. Nothing is sent to any server.
- An error boundary shows a message and a way back instead of a blank page.
