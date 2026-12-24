"""Build assets/data/knowledge.json (structure) and search-index.json (section text)
from the syllabus + published chapter HTML.

Run after adding or editing a chapter:  python scripts/build_knowledge_index.py
It also syncs every data-k-count span in blog/ and fails if static chapter
navigation or module numbering drifts from the syllabus order.
"""
import html
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SYLLABUS = ROOT / "assets/data/ai-learning-syllabus.json"
OUT = ROOT / "assets/data/knowledge.json"
SEARCH_OUT = ROOT / "assets/data/search-index.json"
SERIES_URL = "/blog/ai-learning/"
SECTION_TEXT_CAP = 1200

# Topic vocabulary; a chapter gets a topic when its title, or at least two of its headings, match.
TOPICS = {
    "LLM Mechanics": r"transformer|attention|pre-?training|sampling|temperature|top-p|llm",
    "Tokens & Context": r"token|context window|context",
    "AI Safety & Alignment": r"safety|alignment|rlhf|constitutional|instructgpt",
    "Hallucinations": r"hallucinat|knowledge cutoff",
    "Prompting": r"prompt",
    "Fine-tuning": r"fine-?tun",
    "Model Selection": r"model selection|choosing|model famil|model tier|competitive landscape",
    "AI Economics": r"cost|pricing|economics|latency|unit econom",
    "Evaluation & Benchmarks": r"benchmark|\beval",
    "Multimodal": r"multimodal|vision|audio",
    "RAG": r"\brag\b|retrieval",
    "Agents": r"\bagent",
}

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


def topics_for(title, headings):
    def hits(rx):
        return sum(bool(re.search(rx, h.lower())) for h in headings)
    return [t for t, rx in TOPICS.items() if re.search(rx, title.lower()) or hits(rx) >= 2]


def read_time(page):
    m = re.search(r"(\d+\s*[–-]\s*\d+|\d+)\s*min", page)
    return m.group(1).replace(" ", "") + " min" if m else ""


def check_chapter_nav(chapters):
    for i, c in enumerate(chapters):
        nav = c["_page"][c["_page"].find('id="next"'):]
        links = set(re.findall(r'href="(/blog/ai-learning/[^"#/]+/[^"#/]+/)"', nav))
        want = {x["url"] for x in (chapters[i - 1] if i else None, chapters[i + 1] if i + 1 < len(chapters) else None) if x}
        if not want <= links:
            errors.append(f"{c['url']}: chapter nav missing {sorted(want - links)}")
        if links - want:
            errors.append(f"{c['url']}: chapter nav links out of order {sorted(links - want)}")


def check_module_numbers(modules):
    page = (ROOT / "blog/ai-learning/index.html").read_text(encoding="utf8")
    found = re.findall(r"Module (\d\d) · Weeks[^<]*</p>\s*<h3>([^<]*)</h3>", page)
    expected = [(m["number"], html.escape(m["title"], quote=False)) for m in modules]
    if found != expected:
        errors.append(f"blog/ai-learning/index.html module list {found} != syllabus {expected}")


def sync_counts(counts):
    for path in (ROOT / "blog").rglob("*.html"):
        src = path.read_text(encoding="utf8")
        new = re.sub(
            r'(data-k-count="([a-z-]+)"[^>]*>)[^<]*',
            lambda m: m.group(1) + str(counts[m.group(2)]) if m.group(2) in counts else m.group(0),
            src,
        )
        if new != src:
            path.write_bytes(new.encode("utf8"))
            print(f"synced counts in {path.relative_to(ROOT)}")


def main():
    syl = json.loads(SYLLABUS.read_text(encoding="utf8"))
    items, modules, chapters = [], [], []
    for m in syl["modules"]:
        published = [c for c in m.get("chapters", []) if c.get("status") == "Active"]
        murl = f"{SERIES_URL}{m['slug']}/"
        mod = {
            "id": m["slug"], "number": m["number"], "title": m["title"], "theme": m.get("theme", ""),
            "status": "published" if published and (ROOT / murl.strip("/") / "index.html").exists() else "planned",
            "url": murl, "chapters": [],
        }
        if mod["status"] == "planned":
            mod["url"] = None
        for c in published:
            url = f"{murl}{c['slug']}/"
            path = ROOT / url.strip("/") / "index.html"
            if not path.exists():
                errors.append(f"syllabus lists {url} as Active but the page is missing")
                continue
            page = path.read_text(encoding="utf8")
            secs = sections(page)
            title = text(re.search(r"<h1[^>]*>(.*?)</h1>", page, re.S).group(1))
            title = re.sub(r"^Chapter \d+:\s*", "", title)
            cid = f"ai-learning/{m['slug']}/{c['slug']}"
            chapter = {
                "id": cid, "type": "chapter", "title": title, "url": url,
                "series": "ai-learning", "module": m["slug"], "number": c["number"],
                "summary": meta(page, "description"), "readTime": read_time(page),
                "topics": topics_for(title, [s["title"] for s in secs]),
                "sections": secs, "_page": page,
            }
            mod["chapters"].append(cid)
            chapters.append(chapter)
        if mod["status"] == "published":
            mpage = (ROOT / murl.strip("/") / "index.html").read_text(encoding="utf8")
            items.append({
                "id": f"ai-learning/{m['slug']}", "type": "module", "title": m["title"], "url": murl,
                "series": "ai-learning", "module": m["slug"], "number": m["number"],
                "summary": m.get("pmFocus") or meta(mpage, "description"),
                "topics": sorted({t for c in chapters if c["module"] == m["slug"] for t in c["topics"]}),
                "sections": [],
            })
        modules.append(mod)

    check_chapter_nav(chapters)
    check_module_numbers(syl["modules"])
    for c in chapters:
        c.pop("_page")
    items = [{
        "id": "ai-learning", "type": "series", "title": syl["bookTitle"], "url": SERIES_URL,
        "series": "ai-learning", "summary": syl["description"],
        "topics": sorted({t for c in chapters for t in c["topics"]}), "sections": [],
    }] + items + chapters

    counts = {
        "modules": len(modules),
        "published-modules": sum(m["status"] == "published" for m in modules),
        "planned-modules": sum(m["status"] == "planned" for m in modules),
        "chapters": len(chapters),
    }
    if errors:
        sys.exit("knowledge index NOT written:\n  " + "\n  ".join(errors))
    data = {
        "series": [{"id": "ai-learning", "title": syl["bookTitle"], "url": SERIES_URL, "modules": modules}],
        "counts": counts,
        "items": items,
    }
    search = {i["id"]: i.pop("sections") for i in items}
    for i in items:
        i["toc"] = [[s["id"], s["title"]] for s in search[i["id"]]]
    OUT.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")), encoding="utf8")
    SEARCH_OUT.write_text(json.dumps(search, ensure_ascii=False, separators=(",", ":")), encoding="utf8")
    sync_counts(counts)
    print(f"wrote knowledge.json ({OUT.stat().st_size // 1024} KB) + search-index.json ({SEARCH_OUT.stat().st_size // 1024} KB): {counts}")


if __name__ == "__main__":
    main()
