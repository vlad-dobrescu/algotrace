# Deploying

AlgoTrace is a static site. `npm run build` writes everything to `dist/` (about 15 MB, most
of it Pyodide's WebAssembly runtime), and any static host can serve it. Nothing runs on a server:
code runs in the visitor's browser, in a Web Worker.

The official copy runs on Cloudflare Pages at <https://algotrace.pages.dev>, deployed by
GitHub Actions on every push to `main` that passes CI.

## Response headers

`security-headers.json` holds the response headers: a Content Security Policy that allows only the
site's own origin (plus `wasm-unsafe-eval` for Pyodide), `frame-ancestors 'none'`, `nosniff`, a
referrer policy, a permissions policy, and COOP. The build writes them to `dist/_headers`, along
with year-long caching for the hashed files in `/assets/`. Cloudflare Pages and Netlify read
that file. On another host, set the same headers in its own configuration. Pyodide is
self-hosted, so the CSP needs no CDN. The only third-party origins it allows are Cloudflare Web
Analytics (`static.cloudflareinsights.com` for the beacon script, `cloudflareinsights.com` for the
page views). The official site turns it on in the Pages project (Metrics → Web Analytics), which
adds the beacon at the edge; it uses no cookies, so no consent banner is needed. Drop both origins
from the CSP if your copy doesn't use it.

`npm run preview` serves `dist/` on port 5198 with the same headers, so you can check a build
locally before deploying it.

## Cloudflare Pages from GitHub Actions (what this repository uses)

Cloudflare Pages doesn't meter bandwidth, which matters because every new visitor downloads about
4 MB of Python. `.github/workflows/ci.yml` deploys only after the typecheck, the unit tests, the
trace of every problem and the build all pass. Pushes to `main` go to production, and pull
requests from branches of the same repository get a preview URL.

To deploy a fork:

1. Create a free Cloudflare account. Copy your **Account ID** from Workers & Pages → Overview.
2. Create an API token: My Profile → API Tokens → Create Token → Custom token, with the single
   permission **Account → Cloudflare Pages → Edit**.
3. Pick a project name: `algotrace` in `ci.yml` (both wrangler steps). The first deploy creates
   the Pages project, which is served at `https://<name>.pages.dev` (Cloudflare adds a suffix if
   that subdomain is taken).

4. Store the account ID and the token in your fork. Run these yourself, so the token isn't pasted
   anywhere else:

   ```bash
   gh secret set CLOUDFLARE_API_TOKEN -R <you>/algotrace
   gh variable set CLOUDFLARE_ACCOUNT_ID -R <you>/algotrace --body "<account id>"
   ```

5. Push to `main`, or re-run the latest CI run. The deploy job is skipped until the variable exists, so forks without it
   still run CI.

**Rollback:** revert the commit and push, or promote an older deployment in the Pages dashboard.
**Custom domain:** Pages → Custom domains.

## Other hosts

- **Netlify:** build command `npm run build`, publish directory `dist`. It reads `_headers` too.
- **Vercel, nginx, S3 and others:** serve `dist/` and copy the headers from
  `security-headers.json` into the host's configuration.
- **GitHub Pages** can serve the files but can't set response headers, so the site runs without
  its CSP.

Routing uses the URL hash (`#/problem/1`), so no rewrite rules are needed.
