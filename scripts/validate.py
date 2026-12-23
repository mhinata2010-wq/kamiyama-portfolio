"""Validate generated pages, internal paths, metadata, and original assets. No network access needed."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit
import json
import xml.etree.ElementTree as ET

root = Path(__file__).resolve().parent.parent
# Existing binary files are retained from the parent Git tree. For a real checkout,
# verify the binaries also exist; --source-only is used for API-only staging.
import sys
original = {"images/hero.jpg", "images/profile.jpg", "images/work01.jpg", "images/work02.jpg", "images/tokyo.webp", "images/bicycle.webp", "images/surveying.webp", "images/nature.webp", "images/railway-crossing.webp", "images/zone-poster.jpg", "media/zone-motion.mp4"}
origin = "https://kamiyama-portfoliomiyaji.vercel.app"
class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids = set()
        self.refs = []
        self.h1 = 0
        self.title = False
        self.meta = {}
        self.canonical = None
        self.structured = []
        self.jsonld = False
        self.images = []
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if "id" in a:
            assert a["id"] not in self.ids, ("duplicate id", a["id"])
            self.ids.add(a["id"])
        if tag == "h1": self.h1 += 1
        if tag == "title": self.title = True
        if tag == "meta": self.meta[a.get("name", a.get("property"))] = a.get("content")
        if tag == "link" and a.get("rel") == "canonical": self.canonical = a["href"]
        if tag == "script" and a.get("type") == "application/ld+json": self.jsonld = True
        if tag == "img":
            assert "alt" in a, ("missing alt", a)
            self.images.append(a["src"])
        for key in ("href", "src", "poster"):
            if key in a:
                self.refs.append(a[key])
    def handle_data(self, data):
        if self.jsonld: self.structured.append(json.loads(data))
    def handle_endtag(self, tag):
        if tag == "script": self.jsonld = False

pages = {}
references = 0
assets = set()
for file in sorted(root.rglob("*.html")):
    if "node_modules" in file.parts or "dist" in file.parts: continue
    rel = file.relative_to(root).as_posix()
    url = "/" + rel.replace("index.html", "") if rel.endswith("index.html") else "/" + rel
    p = Page()
    p.feed(file.read_text())
    assert p.h1 == 1 and p.title, url
    assert p.canonical == origin+url, (url, p.canonical)
    assert p.meta["description"] and p.meta["og:title"] and p.meta["og:image"] and p.meta["og:url"] == p.canonical
    assert p.structured and p.structured[0]["url"] == p.canonical
    pages[url] = p
assert len(pages) == 17, len(pages)
for url, p in pages.items():
    og = urlsplit(p.meta.get("og:image", ""))
    if og.netloc == urlsplit(origin).netloc and og.path.lstrip("/") in original:
        assets.add(og.path.lstrip("/"))
    for ref in p.refs:
        if ref.startswith("#"):
            assert ref[1:] in p.ids, (url, ref)
        elif ref.startswith("/") and not ref.startswith("//"):
            parts = urlsplit(ref)
            if parts.path in pages:
                if parts.fragment: assert parts.fragment in pages[parts.path].ids, (url, ref)
            else:
                rel = parts.path.lstrip("/")
                assert (root/rel).is_file() or rel in original, (url, ref)
                if rel in original: assets.add(rel)
        references += 1
assert assets == original, (original-assets, assets-original)
if "--source-only" not in sys.argv:
    assert all((root/p).is_file() for p in original), "Original asset missing"
for project in ["fieldnote","zone","lasting-experiences","bamboo-bookmark","bamboo-lampshade"]:
    assert "/works/"+project+"/" in pages
assert {"architecture","architecture-index","architecture-canvas"} <= pages["/"].ids
assert not {"works","about","news","contact","capabilities","approach"} & pages["/"].ids
assert "news" in pages["/about/"].ids
assert "google-site-verification" in pages["/"].meta
sitemap = ET.parse(root/"sitemap.xml")
urls = {x.text for x in sitemap.findall("{*}url/{*}loc")}
assert urls == {origin+u for u in pages if u != "/404.html"}
assert "Sitemap: "+origin+"/sitemap.xml" in (root/"robots.txt").read_text()
json.loads((root/"vercel.json").read_text())
print(f"PASS: {len(pages)} HTML pages, {references} references, {len(urls)} sitemap URLs, {len(assets)} retained original assets; unique IDs/H1, metadata, JSON-LD, sitemap and fragment links.")
