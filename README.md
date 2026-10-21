# C Christopher — Portfolio

A responsive static portfolio for agentic AI, machine learning and cloud engineering.

## Preview

Run `python3 -m http.server 4173 --directory dist` in this directory, then open http://localhost:4173.

## Edit

- `dist/index.html`: portfolio content and metadata
- `dist/style.css`: styles and responsive layout
- `dist/script.js`: decorative network and copy-email interaction

No build step, API keys, backend, subscriptions, or paid assets are required. Google Fonts is the only external page resource; system font fallbacks are included. All project diagrams are labeled conceptual and do not represent live demos or measured performance.

The supplied resume is not published. Grades, phone number, and certification verification codes are omitted. LinkedIn and GitHub profile links are included as supplied. Project repository URLs are not invented.

The `dist` directory can also be hosted on GitHub Pages or another static host. Site identity is retained in `.openai/hosting.json`.

## Project demos

In `dist/script.js`, set the matching `PROJECT_DEMOS` entry to its live HTTPS URL:

- `nimbus`: Nimbus AI
- `ai-search`: Define the Share of AI Search
- `math-tutor`: AI Math Tutor Agent

Until a URL is provided, each project displays a disabled “Demo coming soon” button and “Live demo in preparation.” A valid HTTPS URL automatically turns the button into a “View live demo” link that opens in a new tab.
