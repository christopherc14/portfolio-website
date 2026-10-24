# C Christopher — Portfolio

A responsive static portfolio for agentic AI, machine learning and cloud engineering.

## Preview

Run `python3 -m http.server 4173 --directory dist` in this directory, then open http://localhost:4173.

## Edit

- `dist/index.html`: portfolio content and metadata
- `dist/style.css`: base styles and responsive layout
- `dist/lab-theme.css`: display typography, graph treatment, and project visuals
- `dist/script.js`: copy-email interaction, section navigation, and optional live demo links
- `dist/nimbus-preview.js`: curated interactive Nimbus walkthrough
- `dist/nimbus-preview.css`: Nimbus showcase styles

No build step, API keys, backend, subscriptions, or paid assets are required. The site serves Manrope locally for the name and Space Grotesk for supporting display text, with system body fonts. Font licenses are included in `dist/fonts/Manrope-OFL.txt` and `dist/fonts/OFL.txt`. There are no external page-resource dependencies. Nimbus examples are illustrative and do not represent live AI output or measured performance.

The supplied resume is not published. Grades, phone number, and certification verification codes are omitted. LinkedIn and GitHub profile links are included as supplied. Project repository URLs are not invented.

The `dist` directory can also be hosted on GitHub Pages or another static host. Site identity is retained in `.openai/hosting.json`.

## Project demos

In `dist/script.js`, set the matching `PROJECT_DEMOS` entry to its live HTTPS URL:

- `nimbus`: Nimbus AI
- `ai-search`: Define the Share of AI Search
- `math-tutor`: AI Math Tutor Agent

Live application links are omitted until a URL is provided. A valid HTTPS URL adds an “Open live app” link that opens in a new tab. Nimbus also has an interactive guided preview, available independently of a live application URL.

## Nimbus guided preview

Open `http://localhost:4173/#nimbus-preview` after starting the preview server. The preview is hidden on initial load. Click **Explore preview** on the Nimbus project to open it; use **Close**, the toggle button, or Escape to hide it again. Closing restores focus to the launch button. Select a sample brief (e-commerce migration, event analytics, or cross-cloud application), switch between AWS, Azure, and Google Cloud, and explore Architecture, Service mapping, and Agent workflow. Tabs support Left/Right arrows and Home/End keys.

The examples are curated portfolio content, not generated responses or a connection to the Nimbus backend. No Nimbus application source, private repository links, credentials, or data are included. The indexed-story count (3,233) and four specialist roles follow the Nimbus README reviewed on 24 October 2026. Service mappings are illustrative capability alternatives rather than exact service equivalents.

The guided preview is included in the published portfolio under Projects. When a public Nimbus application demo is ready, set `PROJECT_DEMOS.nimbus` in `dist/script.js` to its HTTPS URL. The guided preview stays available alongside it.

## Design

The portfolio uses a dark background, restrained lavender accents, a custom neural-processor illustration, and project cards with direct implementation notes. The visual is conceptual and shows no live status or performance data. The image is stored at `dist/assets/neural-processor.png`; its ImageGen prompt is recorded in `design/hero-artwork.md`. Nimbus stays hidden until its preview button is clicked. No build step is needed.
