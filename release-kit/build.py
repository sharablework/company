#!/usr/bin/env python3
"""Site build: stamp shared partials + generated meta into every page, emit
nav.json for cross-origin consumers (e.g. app.sharable.work), and regenerate
sitemap.xml from partials/pages.json.

Every page stays plain static HTML and opens straight from disk. Shared regions
are wrapped in marker comments:

    <!-- @partial:header --> ... <!-- /@partial:header -->
    <!-- @meta -->           ... <!-- /@meta -->

Usage:
    python3 release-kit/build.py               # stamp all pages, regen sitemap & nav.json, validate
    python3 release-kit/build.py --check       # exit 1 if any generated file would change (CI)
    python3 release-kit/build.py --release /pricing [--date 2026-12-16]
    python3 release-kit/build.py --touch /pricing [--date 2026-12-16]

Standard library only.
"""
import argparse
import datetime as dt
import html as htmllib
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PARTIALS = ROOT / "partials"
PAGES_JSON = PARTIALS / "pages.json"
BASE = "https://sharable.work"
SITE_NAME = "Sharable"

SKIP_DIRS = {".git", ".claude", "release-kit", "partials", "images", "css", "js", "og", "node_modules"}
MARKER_RE = "<!-- @{0} -->.*?<!-- /@{0} -->"


def esc(s: str) -> str:
    return htmllib.escape(s, quote=True)


def esc_text(s: str) -> str:
    return htmllib.escape(s, quote=False)


def page_files() -> list[Path]:
    files = []
    for f in sorted(ROOT.rglob("index.html")):
        rel = f.relative_to(ROOT)
        if rel.parts[0] in SKIP_DIRS:
            continue
        files.append(f)
    return files


def path_of(f: Path) -> str:
    rel = f.relative_to(ROOT)
    if str(rel) == "index.html":
        return "/"
    return "/" + str(rel.parent).replace("\\", "/")


def url_of(path: str) -> str:
    return BASE + ("/" if path == "/" else path)


def load_pages() -> list[dict]:
    return json.loads(PAGES_JSON.read_text(encoding="utf-8"))


def save_pages(pages: list[dict]) -> None:
    PAGES_JSON.write_text(json.dumps(pages, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")


def load_partial(name: str) -> str:
    return (PARTIALS / f"{name}.html").read_text(encoding="utf-8").rstrip("\n")


def stamp_region(html: str, name: str, content: str) -> tuple[str, bool]:
    pat = re.compile(MARKER_RE.format(re.escape(name)), re.S)
    if not pat.search(html):
        return html, False
    block = f"<!-- @{name} -->\n{content}\n<!-- /@{name} -->"
    return pat.sub(lambda _m: block, html, count=1), True


def apply_aria_current(fragment: str, path: str) -> str:
    if path == "/":
        return fragment

    def mark(m: re.Match[str]) -> str:
        href = m.group(1)
        if href == path or (href != "/" and path.startswith(href + "/")):
            return f'<a href="{href}" aria-current="page">'
        return m.group(0)

    return re.sub(r'<a href="([^"]+)">', mark, fragment)


def meta_block(rec: dict) -> str:
    path = rec["path"]
    url = url_of(path)
    title = rec["title"]
    desc = rec["description"]
    og_title = rec.get("og_title") or title
    og_desc = rec.get("og_description") or desc
    og_type = rec.get("og_type", "website")
    image = rec.get("image")
    lines = [
        f"<title>{esc_text(title)}</title>",
        f'<link rel="canonical" href="{url}"/>',
        f'<meta name="description" content="{esc(desc)}"/>',
    ]
    if rec.get("noindex"):
        lines.append('<meta name="robots" content="noindex"/>')
    lines += [
        f'<meta property="og:site_name" content="{SITE_NAME}"/>',
        f'<meta property="og:type" content="{og_type}"/>',
        f'<meta property="og:url" content="{url}"/>',
        f'<meta property="og:title" content="{esc(og_title)}"/>',
        f'<meta property="og:description" content="{esc(og_desc)}"/>',
        '<meta name="twitter:card" content="summary_large_image"/>',
        f'<meta name="twitter:title" content="{esc(og_title)}"/>',
        f'<meta name="twitter:description" content="{esc(og_desc)}"/>',
    ]
    if image:
        image_url = image if image.startswith("http") else BASE + image
        lines += [
            f'<meta property="og:image" content="{image_url}"/>',
            f'<meta name="twitter:image" content="{image_url}"/>',
        ]
    return "\n".join(lines)


def stamp_page(html: str, rec: dict) -> tuple[str, list[str]]:
    path = rec["path"]
    warnings: list[str] = []
    for name in ("head-start", "head-common"):
        html, ok = stamp_region(html, f"partial:{name}", load_partial(name))
        if not ok:
            warnings.append(f"{path}: missing region partial:{name}")
    html, ok = stamp_region(html, "meta", meta_block(rec))
    if not ok:
        warnings.append(f"{path}: missing region meta")
    for name in ("header", "footer"):
        frag = apply_aria_current(load_partial(name), path)
        html, ok = stamp_region(html, f"partial:{name}", frag)
        if not ok:
            warnings.append(f"{path}: missing region partial:{name}")
    return html, warnings


def build_sitemap(pages: list[dict]) -> str:
    entries = [p for p in pages if p.get("sitemap")]
    entries.sort(key=lambda p: (p["path"] != "/", p["path"]))
    lines = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ]
    for p in entries:
        loc = url_of(p["path"])
        lastmod = p.get("lastmod")
        if lastmod:
            lines.append(f"  <url><loc>{loc}</loc><lastmod>{lastmod}</lastmod></url>")
        else:
            lines.append(f"  <url><loc>{loc}</loc></url>")
    lines.append("</urlset>")
    return "\n".join(lines) + "\n"


def build_nav_json() -> str:
    """Extract primary nav links from partials/header.html so other surfaces can mirror them."""
    header = load_partial("header")
    m = re.search(r'<nav class="nav-links"[^>]*>(.*?)</nav>', header, re.S)
    items = []
    if m:
        for href, label in re.findall(r'<a href="([^"]+)"[^>]*>([^<]+)</a>', m.group(1)):
            url = href if href.startswith("http") else BASE + href
            items.append({"label": label.strip(), "href": url})
    payload = {
        "site": BASE,
        "app": "https://app.sharable.work",
        "nav": items,
    }
    return json.dumps(payload, indent=2, ensure_ascii=False) + "\n"


def validate(pages: list[dict]) -> tuple[list[str], list[str]]:
    problems: list[str] = []
    notes: list[str] = []
    by_path = {p["path"]: p for p in pages}
    on_disk = {path_of(f) for f in page_files()}

    for p in sorted(set(by_path) - on_disk):
        problems.append(f"pages.json lists {p} but {p.lstrip('/') or '.'}/index.html does not exist")
    for p in sorted(on_disk - set(by_path)):
        problems.append(f"{p} exists on disk but is missing from partials/pages.json")

    for rec in pages:
        path = rec["path"]
        if not rec.get("title"):
            problems.append(f"{path}: empty title")
        if not rec.get("description"):
            problems.append(f"{path}: empty description")
        img = rec.get("image") or ""
        if img.startswith("/") and not (ROOT / img.lstrip("/")).exists():
            problems.append(f"{path}: og image {img} not found on disk")

    llms = ROOT / "llms.txt"
    if llms.exists():
        for url in re.findall(r"https://sharable\.work(/[^)\s]*)", llms.read_text(encoding="utf-8")):
            path = url.rstrip("/") or "/"
            if path in by_path or (ROOT / path.lstrip("/")).exists():
                continue
            problems.append(f"llms.txt links to {path} but no such page or file exists")

    staged = sorted(p["path"] for p in pages if not p.get("sitemap") and not p.get("noindex"))
    if staged:
        notes.append(f"{len(staged)} staged/dark pages not in sitemap: " + ", ".join(staged))
    return problems, notes


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--check", action="store_true", help="verify pages are canonical; exit 1 on drift")
    ap.add_argument("--release", metavar="PATH", help="add PATH to sitemap.xml with today's lastmod")
    ap.add_argument("--touch", metavar="PATH", help="bump PATH's lastmod")
    ap.add_argument("--date", metavar="YYYY-MM-DD", help="date override for --release/--touch")
    args = ap.parse_args()

    pages = load_pages()
    by_path = {p["path"]: p for p in pages}

    if args.release or args.touch:
        path = (args.release or args.touch).rstrip("/") or "/"
        if path not in by_path:
            sys.exit(f"error: {path} not in partials/pages.json")
        date = args.date or dt.date.today().isoformat()
        rec = by_path[path]
        rec["lastmod"] = date
        if args.release:
            rec["sitemap"] = True
        save_pages(pages)
        print(f"{'released' if args.release else 'touched'} {path} (lastmod {date})")

    changed: list[str] = []
    warnings: list[str] = []
    for f in page_files():
        path = path_of(f)
        rec = by_path.get(path)
        if rec is None:
            continue
        old = f.read_text(encoding="utf-8")
        new, warns = stamp_page(old, rec)
        warnings += warns
        if new != old:
            changed.append(path)
            if not args.check:
                f.write_text(new, encoding="utf-8")

    sitemap = build_sitemap(pages)
    sitemap_file = ROOT / "sitemap.xml"
    sitemap_changed = (not sitemap_file.exists()) or sitemap_file.read_text(encoding="utf-8") != sitemap
    if sitemap_changed and not args.check:
        sitemap_file.write_text(sitemap, encoding="utf-8")

    nav_json = build_nav_json()
    nav_file = ROOT / "nav.json"
    nav_changed = (not nav_file.exists()) or nav_file.read_text(encoding="utf-8") != nav_json
    if nav_changed and not args.check:
        nav_file.write_text(nav_json, encoding="utf-8")

    problems, notes = validate(pages)
    for w in warnings:
        print(f"WARNING: {w}")
    for p in problems:
        print(f"PROBLEM: {p}")
    for n in notes:
        print(f"note: {n}")

    if args.check:
        if changed or sitemap_changed or nav_changed:
            for p in changed:
                print(f"would restamp: {p}")
            if sitemap_changed:
                print("would regenerate: sitemap.xml")
            if nav_changed:
                print("would regenerate: nav.json")
            sys.exit(1)
        if problems:
            sys.exit(1)
        print(f"ok ({len(pages)} pages canonical)")
        return

    if problems:
        sys.exit(1)
    print(f"built {len(pages)} pages ({len(changed)} updated)")


if __name__ == "__main__":
    main()
