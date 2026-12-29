#!/usr/bin/env bash
# Copies the static site sections next to the Vite build in frontend/build.
# Used by Vercel (vercel.json buildCommand) and the GitHub Pages workflow.
set -euo pipefail
cd "$(dirname "$0")/.."

for path in blog portfolio assets ai-learning posts \
  case-studies ai-product-leader ai-product-management-consultant \
  ai-agents-consultant healthcare-ai-product-consultant \
  product-leadership-advisory speaking-workshops insights work-with-me services \
  dt-storyboarding robots.txt sitemap.xml; do
  if [ -e "$path" ]; then
    cp -r "$path" frontend/build/
  fi
done

# Vercel Web Analytics. The script only exists on Vercel, so GitHub Pages builds skip it.
if [ -n "${VERCEL:-}" ]; then
  find frontend/build -name '*.html' -exec sed -i \
    '0,/<\/head>/s||<script defer src="/_vercel/insights/script.js"></script>\n</head>|' {} +
fi

test -f frontend/build/index.html
test -f frontend/build/404.html
test -f frontend/build/sitemap.xml
test -f frontend/build/robots.txt
echo "assembled site in frontend/build"
