# To do

## Move hosting from Netlify to Cloudflare

Goal: host the site on Cloudflare, protect the contact form from bots with Cloudflare Turnstile, and email every submission to info@stellararchitecture.com.

Planned on 2026-12-03. Nothing is built yet; the decisions come first.

### Decisions

- [ ] How to build it: **Next.js static export** (recommended), vinext, or an Astro rebuild (see "Vite options" below)
- [ ] Email: **Cloudflare Email Service** (recommended: free, no extra account, still beta) or Resend (mature, but another account and API key)
- [ ] Keep a copy of each submission in Cloudflare D1 (free), to replace Netlify's submissions list and keep the newsletter opt-ins exportable (recommended: yes)
- [ ] Launch timing: launch on stellararchitecture.com with the move, or move DNS first and launch later (still open before launch: the native MK/SQ check and the owner's sign-off on draft texts)

### Code (static export)

A trial on a scratch copy built after the first five changes: 57 HTML pages and 51 `.md` copies.

- [ ] `output: "export"` in `next.config.ts`
- [ ] Remove `src/proxy.ts` (the pages already call `setRequestLocale`, so they render statically without it)
- [ ] `export const dynamic = "force-static"` in `src/app/sitemap.ts` and `src/app/robots.ts`
- [ ] Replace `src/app/[locale]/[...rest]` with a noindex `[locale]/404` page, exported as `out/<locale>/404.html`: Cloudflare serves the nearest `404.html`
- [ ] Markdown twins: export each as a leaf `.md` file (with the optional catch-all, `md/en` is both a file and a folder), then move them to `/<locale>/<path>.md` after the build
- [ ] `public/_redirects`: `/` → `/mk` (307, as now); unprefixed paths (`/contact`, `/projects/*`, `/studio`, `/services/*`) → `/mk/…`; `/:locale/services` → `/:locale/studio` (308), and the same for `.md`
- [ ] `public/_headers`: long cache for `/_next/static/*`, and the canonical `Link` headers the md route sets today
- [ ] `next/image` loader using Cloudflare image transformations (`/cdn-cgi/image/width=…,format=auto/…`), with the original files on preview URLs
- [ ] Worker for `POST /api/contact`: honeypot, field checks, Turnstile siteverify (secret, visitor IP, hostname), then `env.EMAIL.send` from website@stellararchitecture.com to info@, with Reply-To set to the visitor and the subjects from `EMAIL_SUBJECTS`
- [ ] Lock the `send_email` binding to `destination_address: "info@stellararchitecture.com"`
- [ ] `ContactForm.tsx`: post to `/api/contact`; load Turnstile only once someone starts filling in the form (keeps Lighthouse clean); managed widget with `appearance: "interaction-only"`; reset it after an error (tokens are single-use and last 5 minutes)
- [ ] Turnstile test keys for local work: site key `1x00000000000000000000AA`, secret `1x0000000000000000000000000000000AA`
- [ ] `wrangler.jsonc`: assets from `out/`, `not_found_handling: "404-page"`, `run_worker_first: ["/api/*"]`, the email binding
- [ ] Remove the Netlify leftovers: `public/__forms.html`, `src/lib/netlify-forms.ts`, `NETLIFY_NEXT_SKEW_PROTECTION` in `.env.example`
- [ ] If chosen: a D1 table for submissions
- [ ] Test end to end with `wrangler dev`; lint, build, Lighthouse

### Accounts (Netlify, GoDaddy, Cloudflare)

- [ ] Netlify: export the form submissions as CSV (the only copy of past enquiries and newsletter opt-ins)
- [ ] GoDaddy: export the DNS zone file
- [ ] Cloudflare: create a free account, add stellararchitecture.com on the Free plan, import the zone file
- [ ] Check the Yandex mail records came across: MX `mx.yandex.net` (10), TXT `yandex-verification`, TXT `mail._domainkey` (DKIM)
- [ ] Add SPF `v=spf1 redirect=_spf.yandex.net` and DMARC `v=DMARC1; p=none` (without a DMARC record of ours, Cloudflare's email setup adds `p=reject`)
- [ ] GoDaddy: switch the nameservers to Cloudflare's two (DNSSEC is off, so there's nothing to disable; the registration stays at GoDaddy and renews 2028-04-11)
- [ ] Workers Builds: connect the GitHub repo; `main` goes to production, other branches get preview URLs
- [ ] Turnstile: create a managed widget for the domain and the preview hostname; add the site key as a build variable and the secret as a Worker secret
- [ ] Email Service: add info@ as a destination address and click the verification link in the Yandex inbox; onboard the domain for sending (this adds the `cf-bounce` records)
- [ ] Images: turn on transformations for the zone
- [ ] Launch: attach `stellararchitecture.com` and `www` to the Worker (this replaces GoDaddy's "Coming soon" A records), and redirect www to the apex
- [ ] After launch: send a real test message, submit the sitemap in Search Console, delete the Netlify site, and cancel GoDaddy Website Builder if it's paid

### Notes

- Domain today: registrar and DNS at GoDaddy, mail at Yandex 360, no SPF or DMARC, no DNSSEC.
- Cost: €0 a month on the free plans. On the free plan, email goes only to verified addresses (just info@). An auto-reply to visitors would need Workers Paid ($5 a month) or another provider.
- Static files are free and unlimited on Workers. The Worker runs only for the form (free plan: 100,000 requests a day, 10 ms of CPU each).
- Image transformations: 5,000 unique sizes a month are free; the site needs about 1,000–2,000.
- Turnstile has no Macedonian or Albanian, so the rare visible check shows in English.

### Vite options (not recommended now)

- vinext (Cloudflare's Vite-based Next.js, which Cloudflare now recommends over OpenNext; beta): Montserrat would load from Google at runtime instead of being self-hosted, there's no build-time image resizing, next-intl's plugin probably needs a workaround, and a static site needs the same changes as above anyway. `npx vinext check` reports compatibility.
- Astro (Vite-based, built for static sites, owned by Cloudflare since January 2026): the most Cloudflare-native option, with less JavaScript and images resized at build time, but it means rebuilding every page, the routing, the translations and the metadata (about 3–5 days), then redoing the QA.
- Once the site is static files, Cloudflare doesn't care what built them, so either can come later.

### Links

- Cloudflare's Next.js guide: https://developers.cloudflare.com/workers/framework-guides/web-apps/nextjs/
- OpenNext for Cloudflare: https://opennext.js.org/cloudflare
- Email Service pricing: https://developers.cloudflare.com/email-service/platform/pricing/
- Email send bindings: https://developers.cloudflare.com/email-service/configuration/send-bindings/
- Turnstile server-side validation: https://developers.cloudflare.com/turnstile/get-started/server-side-validation/
- Workers static assets redirects: https://developers.cloudflare.com/workers/static-assets/redirects/
- Image transformations pricing: https://developers.cloudflare.com/images/pricing/
- vinext: https://github.com/cloudflare/vinext
