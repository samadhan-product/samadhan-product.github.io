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

## Blog

- The blog is flat: posts are found by tags and search. "AI Learning" is a series with a suggested reading order (Part 1, 2, …), not a course with modules.
- Source of truth: `assets/data/ai-learning-syllabus.json`. Each published entry needs `"status": "Active"` and `"tags": [...]`; its position in the file is its reading order. Folder names under `blog/ai-learning/` are kept only so existing URLs don't break.
- After adding or editing a post, run `python scripts/build_knowledge_index.py`. It regenerates `assets/data/knowledge.json` and `search-index.json`, renders the tag links on each post, the reading list and "coming next" on `/blog/ai-learning/`, and every `data-k-count` number. It refuses to write if a post's Previous/Next links don't match the reading order, so update those by hand in the post first.
- `assets/js/knowledge.js` (loaded by `nav.js`) adds search (Ctrl/Cmd+K), tag filters on `/blog/`, save for later, reading history and continue reading. Reading state stays in the reader's browser (`localStorage`, `k:*` keys).
- End-to-end tests: `cd frontend && npm run build && npm run test:e2e` (Playwright with installed Chrome; `e2e/serve.mjs` mimics GitHub Pages including `404.html`).
