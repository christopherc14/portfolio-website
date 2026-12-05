# christopher-c.me

Personal site of Christopher C, AI engineer in Bengaluru. Plain HTML, CSS and JavaScript. No framework, no build step, no trackers.

## Run locally

```sh
python -m http.server 4173 --directory dist
```

Then open http://localhost:4173.

## Files

| Path | What it is |
| --- | --- |
| `dist/index.html` | All page content and metadata |
| `dist/css/site.css` | Colours, type and layout |
| `dist/js/main.js` | Rotating "I build ___" line, cursor spotlight and card glow, active section in the side nav, fade-ins, copy email. `PROJECT_DEMOS` holds live demo URLs |
| `dist/js/nimbus.js` | Nimbus guided preview (curated examples, no backend calls) |
| `dist/fonts/` | Inter, self-hosted (SIL OFL 1.1, see `OFL.txt`) |
| `dist/og.png` | 1200×630 social share image |
| `dist/CNAME` | Custom domain: christopher-c.me |

## Editing

- **Add a live demo link**: set the matching key in `PROJECT_DEMOS` in `dist/js/main.js` to an `https://` URL. An "Open live app" button appears on that project.
- **Colours and fonts**: tokens sit at the top of `dist/css/site.css`.
- After changing CSS or JS, bump the `?v=` query on its tag in `index.html` so browsers drop the cached copy.

The Nimbus preview examples are hand-written. They show how the system works and are not live model output.

## Deploy

Every push to `main` publishes `dist/` to GitHub Pages through `.github/workflows/pages.yml`.

One-time setup:

1. Repository **Settings → Pages → Build and deployment → Source: GitHub Actions**.
2. Same page, **Custom domain**: `christopher-c.me`, then tick **Enforce HTTPS** once the certificate is issued.
3. DNS at the registrar (GoDaddy):

   | Type | Name | Value |
   | --- | --- | --- |
   | A | @ | 185.199.108.153 |
   | A | @ | 185.199.109.153 |
   | A | @ | 185.199.110.153 |
   | A | @ | 185.199.111.153 |
   | CNAME | www | christopherc14.github.io |

   Delete GoDaddy's default `@` A record ("Parked") first.
