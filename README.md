# samadhanmishra.com

Personal site and portfolio for Samadhan Mishra, published via [GitHub Pages](https://pages.github.com/) at [samadhanmishra.com](https://samadhanmishra.com).

## Structure

```
frontend/     React portfolio (source)
blog/         Blog (static HTML)
ai-learning/  AI learning content
portfolio/    Legacy portfolio pages
posts/        Long-form posts
assets/       Shared static assets
```

## Deploy

Pushes to `main` run [.github/workflows/deploy.yml](.github/workflows/deploy.yml), which builds the React app and publishes to GitHub Pages.

**Required (one-time):** In repo **Settings → Pages → Build and deployment**, set **Source** to **GitHub Actions** — not “Deploy from branch”. If Source is branch-based, GitHub serves `README.md` at the root instead of the Vite build.

## Local development

```bash
cd frontend
npm install
npm start
```

Production build:

```bash
cd frontend
npm run build
```

Use Node.js 20 LTS. The site is built with **Vite** (not Create React App).

## Blog knowledge layer

- Curriculum source: `assets/data/ai-learning-syllabus.json`. After adding or editing a chapter, run `python scripts/build_knowledge_index.py`. It regenerates `assets/data/knowledge.json` (structure) and `search-index.json` (search text), syncs every `data-k-count` number in `blog/`, and refuses to write if a chapter's prev/next links or the module list drift from the syllabus order.
- `assets/js/knowledge.js` (loaded by `nav.js`) adds search (Ctrl/Cmd+K), the curriculum sidebar and mobile drawers, save/complete, resume reading, and the blog hub library. Reading state is stored in this browser only (`localStorage`, `k:*` keys).
- End-to-end tests: `cd frontend && npm run build && npm run test:e2e` (Playwright, uses installed Chrome; `e2e/serve.mjs` mimics GitHub Pages including `404.html`).
