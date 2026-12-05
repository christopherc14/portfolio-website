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
| `dist/index.html` | Home: intro, the 3D stack, work, experience, contact |
| `dist/js/scene.js` | The 3D stack (three.js). Parts in `NODES`, connections in `LINKS`, example runs in `RUNS` |
| `dist/vendor/three.module.min.js` | three.js r160, self-hosted (MIT, see `three.LICENSE`) |
| `dist/assets/stack.png` | Still of the stack, shown if WebGL is unavailable |
| `dist/js/canvas.js` | Nimbus canvas on the case study page. Two curated plans in `PLANS` (nodes, edges, layout cells, `focus` node, consequence sentence) |
| `dist/nimbus/` | Case study: how Nimbus finds a migration worth learning from |
| `dist/share-of-ai-search/` | Walkthrough with an illustrative prompt and scoring example |
| `dist/math-tutor/` | Walkthrough of one correction loop |
| `dist/css/site.css` | All styles. Tokens at the top |
| `dist/js/main.js` | Copy-email button |
| `dist/fonts/` | Instrument Serif and Inter, SIL OFL 1.1 |
| `dist/og.png` | Social share image |
| `dist/CNAME` | Custom domain: christopher-c.me |

## Editing

- **Nimbus canvas**: edit `PLANS` in `dist/js/canvas.js`. Each node sits in a grid cell for the wide (`h`) and narrow (`v`) layout; `focus` is the node the accent marks, and `why` is the sentence under the diagram.
- **Examples marked "illustrative"** (Nimbus ranking, Share of AI Search table, Math Tutor run) should be replaced with public-safe captures from real runs when available.
- After changing CSS or JS, bump the `?v=` query on its tag so browsers drop the cached copy.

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
