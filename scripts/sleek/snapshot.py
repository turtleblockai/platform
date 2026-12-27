"""Snapshot the rendered content of every live content page (after all runtime
patches), so the rebuild carries the exact live wording. Writes snap/<key>.json."""
import json, os, sys
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
BASE = sys.argv[1] if len(sys.argv) > 1 else "https://turtleblockai.com"
OUT = os.path.join(os.path.dirname(__file__), "snap"); os.makedirs(OUT, exist_ok=True)
PAGES = {"home": "/", "try": "/try/", "about": "/about/", "worldspec": "/worldspec/", "charter": "/charter/",
         "research": "/research/", "build": "/build/", "terraria": "/terraria/", "steamhamlet": "/steamhamlet/",
         "reeducation": "/reeducation/", "privacy": "/privacy/", "terms": "/terms/", "disclaimer": "/disclaimer/"}
GRAB = """()=>{
 const c=document.querySelector('#content')||document.querySelector('.content');
 const head={};
 head.title=document.title;
 const q=(s,a='content')=>{const e=document.querySelector(s);return e?e.getAttribute(a):null};
 head.description=q('meta[name="description"]');
 head.canonical=q('link[rel="canonical"]','href');
 head.og={};document.querySelectorAll('meta[property^="og:"],meta[name^="twitter:"]').forEach(m=>{head.og[m.getAttribute('property')||m.getAttribute('name')]=m.getAttribute('content')});
 head.jsonld=[...document.querySelectorAll('script[type="application/ld+json"]')].map(s=>s.textContent);
 head.robots=q('meta[name="robots"]');
 return {head, html:c?c.innerHTML:null, text:c?c.innerText:null};
}"""
with sync_playwright() as p:
    kw = {}
    px = os.environ.get('HTTPS_PROXY') or os.environ.get('https_proxy')
    if px and BASE.startswith('https'):
        u = urlparse(px); kw['proxy'] = {'server': f'{u.scheme}://{u.hostname}:{u.port}', 'username': u.username or '', 'password': u.password or ''}
    b = p.chromium.launch(**kw)
    ctx = b.new_context(viewport={"width": 1280, "height": 900}, ignore_https_errors=True)
    # keep the Turtle Room from mounting so #content is the page's own content
    ctx.route("**/assets/turtle-room.js*", lambda r: r.fulfill(status=200, body="", content_type="text/javascript"))
    pg = ctx.new_page()
    for key, path in PAGES.items():
        pg.goto(BASE + path, wait_until="networkidle"); pg.wait_for_timeout(800)
        d = pg.evaluate(GRAB)
        json.dump(d, open(os.path.join(OUT, key + ".json"), "w"), ensure_ascii=False, indent=1)
        print(key, len(d["html"] or ""), d["head"]["title"])
    b.close()
