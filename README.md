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
| `dist/css/site.css` | Design tokens (light + dark), layout, components |
| `dist/js/trace.js` | Hero trace viewer. Three hand-written example runs live in `RUNS` |
| `dist/js/main.js` | Theme toggle, Bengaluru clock, copy email, nav state, reveals. `PROJECT_DEMOS` holds live demo URLs |
| `dist/js/nimbus.js` | Nimbus guided preview (curated examples, no backend calls) |
| `dist/fonts/` | Geist and Geist Mono, self-hosted (SIL OFL 1.1, see `OFL.txt`) |
| `dist/og.png` | 1200×630 social share image |
| `dist/CNAME` | Custom domain: christopher-c.me |

## Editing

- **Add a live demo link**: set the matching key in `PROJECT_DEMOS` in `dist/js/main.js` to an `https://` URL. An "Open live app" button appears on that project.
- **Change a trace run**: edit `RUNS` in `dist/js/trace.js`. Each span has a kind (`agent`, `model`, `mcp`, `tool`, `retrieval`), depth `d`, start `s` and duration `t` in seconds, plus `in` and `out` text for the inspector.
- **Colours**: tokens sit at the top of `dist/css/site.css`, once for light and twice for dark (system preference and manual toggle).
- After changing CSS or JS, bump the `?v=` query on its tag in `index.html` so browsers drop the cached copy.

The trace runs and Nimbus examples are illustrative. They show how the systems work and are not live model output.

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
