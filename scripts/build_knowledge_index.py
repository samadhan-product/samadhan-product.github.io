"""Build the blog index from the AI Learning syllabus + published post HTML.

Run after adding or editing a post:  python scripts/build_knowledge_index.py

Writes assets/data/knowledge.json (posts, tags, reading order) and search-index.json
(section text), renders the generated blocks in blog/ (reading order, coming next,
per-post tag links, data-k-count numbers), and refuses to write anything if a post's
Previous/Next links drift from the reading order.

The blog is flat: posts are found through tags and search. The syllabus order is
only a suggested reading order ("AI Learning · Part N"). Tags live on each chapter
entry in the syllabus ("tags": [...]) and are required for published posts.
"""
import html
import json
import re
import sys
from pathlib import Path
from urllib.parse import quote_plus

ROOT = Path(__file__).resolve().parent.parent
SYLLABUS = ROOT / "assets/data/ai-learning-syllabus.json"
OUT = ROOT / "assets/data/knowledge.json"
SEARCH_OUT = ROOT / "assets/data/search-index.json"
SERIES_URL = "/blog/ai-learning/"
SECTION_TEXT_CAP = 1200

errors = []


def text(fragment):
    fragment = re.sub(r"<(script|style|svg)[^>]*>.*?</\1>", " ", fragment, flags=re.S)
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", fragment))).strip()


def meta(page, name):
    m = re.search(rf'<meta name="{name}" content="([^"]*)"', page)
    return html.unescape(m.group(1)) if m else ""


def sections(page):
    body = page[page.find('class="cg-article-content'):]
    out = []
    for m in re.finditer(r'<section[^>]*\bid="([^"]+)"[^>]*>(.*?)</section>', body, re.S):
        sid, inner = m.groups()
        if sid == "next":
            continue
        h = re.search(r"<h2[^>]*>(.*?)</h2>", inner, re.S)
        out.append({
            "id": sid,
            "title": text(h.group(1)) if h else sid,
            "headings": " ".join(text(t) for t in re.findall(r"<h3[^>]*>(.*?)</h3>", inner, re.S)),
            "text": text(re.sub(r"<h2[^>]*>.*?</h2>", " ", inner, flags=re.S))[:SECTION_TEXT_CAP],
        })
    return out


def read_time(page):
    m = re.search(r"(\d+\s*[–-]\s*\d+|\d+)\s*min", page)
    return m.group(1).replace(" ", "") + " min" if m else ""


def tag_url(tag):
    return "/blog/?topic=" + quote_plus(tag) + "#library"


def tag_links(tags):
    return "".join(f'<a class="k-tag-link" href="{html.escape(tag_url(t))}">{html.escape(t)}</a>' for t in tags)


def check_prev_next(posts):
    for i, p in enumerate(posts):
        nav = p["_page"][p["_page"].find('id="next"'):]
        links = set(re.findall(r'href="(/blog/ai-learning/[^"#/]+/[^"#/]+/)"', nav))
        want = {x["url"] for x in (posts[i - 1] if i else None, posts[i + 1] if i + 1 < len(posts) else None) if x}
        if not want <= links:
            errors.append(f"{p['url']}: Previous/Next missing {sorted(want - links)}")
        if links - want:
            errors.append(f"{p['url']}: Previous/Next links out of order {sorted(links - want)}")


def replace_block(src, name, inner, path):
    pat = re.compile(rf"(<!-- k:{name} -->).*?(<!-- /k:{name} -->)", re.S)
    if not pat.search(src):
        errors.append(f"{path.relative_to(ROOT)}: missing <!-- k:{name} --> block")
        return src
    return pat.sub(lambda m: m.group(1) + inner + m.group(2), src)


def render_order(posts):
    rows = "".join(
        f'\n        <li class="k-order-item"><span class="k-order-num" aria-hidden="true">{p["part"]:02d}</span>'
        f'<div><a class="k-order-title" href="{p["url"]}">{html.escape(p["title"])}</a>'
        f'<p class="k-order-sum">{html.escape(p["summary"])}</p>'
        f'<p class="k-order-meta"><span>Part {p["part"]}</span><span>{html.escape(p["readTime"])} read</span>{tag_links(p["tags"])}</p></div></li>'
        for p in posts
    )
    return '\n      <ol class="k-order">' + rows + "\n      </ol>\n      "


def render_planned(planned):
    rows = "".join(f'\n        <li><span class="k-tag">Planned</span> {html.escape(m["title"])}</li>' for m in planned)
    return '\n      <ul class="k-planned">' + rows + "\n      </ul>\n      "


def sync_counts(src, counts):
    return re.sub(r'(data-k-count="([a-z-]+)"[^>]*>)[^<]*',
                  lambda m: m.group(1) + str(counts[m.group(2)]) if m.group(2) in counts else m.group(0), src)


def main():
    syl = json.loads(SYLLABUS.read_text(encoding="utf8"))
    posts, planned = [], []
    for m in syl["modules"]:
        live = [c for c in m.get("chapters", []) if c.get("status") == "Active"]
        if not live:
            planned.append(m)
        for c in live:
            url = f"{SERIES_URL}{m['slug']}/{c['slug']}/"
            path = ROOT / url.strip("/") / "index.html"
            if not path.exists():
                errors.append(f"syllabus lists {url} as Active but the page is missing")
                continue
            if not c.get("tags"):
                errors.append(f'{url}: add "tags" to this chapter in the syllabus')
            page = path.read_text(encoding="utf8")
            posts.append({
                "id": f"ai-learning/{m['slug']}/{c['slug']}", "type": "post", "part": len(posts) + 1,
                "title": text(re.search(r"<h1[^>]*>(.*?)</h1>", page, re.S).group(1)),
                "url": url, "series": "ai-learning", "summary": meta(page, "description"),
                "readTime": read_time(page), "tags": c.get("tags", []),
                "sections": sections(page), "_page": page, "_path": path,
            })
    check_prev_next(posts)
    counts = {"posts": len(posts), "planned": len(planned)}

    pending = {}
    for p in posts:
        path = p.pop("_path")
        pending[path] = replace_block(p.pop("_page"), "tags", f'<p class="k-tags" aria-label="Tags">{tag_links(p["tags"])}</p>', path)
    series_page = ROOT / "blog/ai-learning/index.html"
    src = replace_block(series_page.read_text(encoding="utf8"), "reading-order", render_order(posts), series_page)
    pending[series_page] = replace_block(src, "planned", render_planned(planned), series_page)
    for path in (ROOT / "blog").rglob("*.html"):
        pending[path] = sync_counts(pending.get(path) or path.read_text(encoding="utf8"), counts)

    if errors:
        sys.exit("blog index NOT written:\n  " + "\n  ".join(errors))
    for path, new in pending.items():
        if path.read_text(encoding="utf8") != new:
            path.write_bytes(new.encode("utf8"))
            print(f"updated {path.relative_to(ROOT)}")

    series = {
        "id": "ai-learning", "type": "series", "title": syl["bookTitle"], "url": SERIES_URL,
        "series": "ai-learning", "summary": syl["description"],
        "tags": sorted({t for p in posts for t in p["tags"]}), "sections": [],
    }
    items = [series] + posts
    search = {i["id"]: i.pop("sections") for i in items}
    for i in items:
        i["toc"] = [[s["id"], s["title"]] for s in search[i["id"]]]
    data = {
        "series": [{"id": "ai-learning", "title": syl["bookTitle"], "url": SERIES_URL,
                    "posts": [p["id"] for p in posts], "planned": [{"id": m["slug"], "title": m["title"]} for m in planned]}],
        "counts": counts,
        "items": items,
    }
    OUT.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")), encoding="utf8")
    SEARCH_OUT.write_text(json.dumps(search, ensure_ascii=False, separators=(",", ":")), encoding="utf8")
    print(f"wrote knowledge.json ({OUT.stat().st_size // 1024} KB) + search-index.json ({SEARCH_OUT.stat().st_size // 1024} KB): {counts}")


if __name__ == "__main__":
    main()
