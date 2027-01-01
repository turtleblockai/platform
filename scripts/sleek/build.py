"""Sleek rebuild generator (12-26-2026). Reads the live-content snapshots in
snap/ and the platform repo's current files, writes every page as a plain
static page in one shared shell. Live since 12-26-2026: pages are indexable."""
import json, os, re, html, sys, subprocess
from bs4 import BeautifulSoup

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, "..", ".."))
PUB = os.path.join(REPO, "public")
V = "sleek-1"
SITE = "https://turtleblockai.com"

GROUPS = [
    ("Make", [("/try/", "Try It", "Talk to Turtle"), ("/logo/", "Turtle Logo", "Draft: code to blocks"),
              ("/builds/", "Turtle Builds", "Walk-in structures"), ("/toolkit/", "Turtle Toolkit", "Draw, then build"),
              ("/today/", "Discovery Quests", "Things we found"), ("/terraria/", "Turtle Terraria", "Live habitats")]),
    ("Read", [("/about/", "About", "The story"), ("/worldspec/", "WorldSpec", "Idea blueprints"),
              ("/charter/", "Turtle Charter", "Turtle's rules"), ("/research/", "Research", "Papers + lineage"),
              ("/research/library/", "Research Library", "The bookshelf"), ("/build/", "Build Log", "What changed"),
              ("/times/", "The Times", "Our newsletter"),
              ("/steamhamlet/", "STEAMHAMLET", "Earlier work"), ("/reeducation/", "RE/EDUCATION", "Classroom practice")]),
    ("Fine print", [("/privacy/", "Privacy", "Your data"), ("/terms/", "Terms", "Rules of use"),
                    ("/disclaimer/", "Disclaimer", "Fine print")]),
]
QUICK = [("/try/", "Try It"), ("/logo/", "Logo"), ("/today/", "Discovery Quests"), ("/build/", "Build Log"), ("/research/", "Research"), ("/about/", "About")]
CREDIT = ('A <a href="https://culvercitystudioworks.com/" target="_blank" rel="noopener noreferrer">Culver City Studio Works</a> project, led by '
          '<a href="https://read.bryansanders.com" target="_blank" rel="noopener noreferrer">Dr. Bryan P. Sanders</a> · '
          '<a href="https://github.com/turtleblockai" target="_blank" rel="noopener noreferrer">GitHub</a> · '
          '<a href="https://orcid.org/0000-0001-6866-7280" target="_blank" rel="me noopener noreferrer">ORCID</a> · '
          '<a href="https://www.linkedin.com/in/nayrbgo/" target="_blank" rel="me noopener noreferrer">LinkedIn</a>')
# Brand pass (12-31-2026): IBM Plex is self-hosted in /assets/brand.css; shell pages load no web-font service.
# Tool pages (/logo/, /toolkit/, /today/, /builds/) and /lab/ moved to Plex too (12-31-2026 polish), so no page calls a web-font service.
FONTS_OLD = ('<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n'
         '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,700&family=IBM+Plex+Mono:wght@400;500;600&display=swap">')
E = html.escape

def orig(rel):
    """Source as it is on main, so reruns never stack edits."""
    return subprocess.run(["git", "-C", REPO, "show", f"main:public/{rel}"], capture_output=True, text=True, check=True).stdout


def cur(href, path):
    return ' aria-current="page"' if href == path else ""

def header(path):
    quick = "".join(f'<a href="{h}"{cur(h, path)}>{t}</a>' for h, t in QUICK)
    return (f'<a class="skip" href="#main">Skip to content</a>\n'
            f'<header class="sx-head"><div class="sx-bar">'
            f'<a class="sx-brand" href="/"{cur("/", path)}><img src="/assets/turtleblock-mark.svg" alt="" width="34" height="34"><span>TurtleBlockAI</span></a>'
            f'<nav class="sx-quick" aria-label="Main">{quick}</nav>'
            f'<button class="sx-menubtn" type="button" aria-expanded="false" aria-controls="sx-menu" data-sx-menu>Menu</button>'
            f'</div></header>\n' + menu(path))

def menu(path):
    groups = "".join(
        f'<section class="sx-group"><h2>{g}</h2><ul>' +
        "".join(f'<li><a href="{h}"{cur(h, path)}>{t}<span>{s}</span></a></li>' for h, t, s in items) +
        "</ul></section>" for g, items in GROUPS)
    return (f'<nav id="sx-menu" class="sx-menu" aria-label="All pages" hidden><div class="sx-menu-inner">{groups}</div></nav>'
            f'<div id="sx-scrim" class="sx-scrim" hidden></div>\n')

def footer(path):
    groups = "".join(
        f'<div><h2>{g}</h2><ul>' + "".join(f'<li><a href="{h}"{cur(h, path)}>{t}</a></li>' for h, t, _ in items) + "</ul></div>"
        for g, items in GROUPS)
    return (f'<footer class="sx-foot"><div class="sx-foot-inner"><nav class="sx-foot-nav" aria-label="Site pages">{groups}</nav>'
            f'<p class="sx-credit">{CREDIT}</p></div></footer>\n')

def head_tags(h, extra="", path=None):
    out = [f"<title>{E(h['title'])}</title>"]
    if path and not h.get("canonical"): h = dict(h, canonical=SITE + path)
    if h.get("description"): out.append(f'<meta name="description" content="{E(h["description"])}">')
    if h.get("canonical"): out.append(f'<link rel="canonical" href="{E(h["canonical"])}">')
    for k, v in (h.get("og") or {}).items():
        attr = "name" if k.startswith("twitter:") else "property"
        out.append(f'<meta {attr}="{E(k)}" content="{E(v or "")}">')
    for j in h.get("jsonld") or []:
        out.append(f'<script type="application/ld+json">{j}</script>')
    return "\n".join(out) + extra

def page(path, h, body, scripts="", extra_head=""):
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
{head_tags(h, path=path)}
<meta name="theme-color" content="#faf6ee">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/assets/site.css?v={V}">
<link rel="stylesheet" href="/assets/brand.css?v=times-1">
{extra_head}<script src="/assets/site.js?v={V}" defer></script>
{scripts}</head>
<body>
{header(path)}<main id="main" class="sx-main">
{body}
</main>
{footer(path)}</body>
</html>
"""

ROUTE_OF = {"home": "/", "try": "/try/"}

def clean(content_html, route):
    s = BeautifulSoup(content_html, "html.parser")
    for el in s.select(".markrow"):
        pill = el.select_one(".buildpill")
        label = re.sub(r"^[^A-Za-z]+", "", pill.get_text()).strip() if pill else ""
        if label:
            k = s.new_tag("p"); k["class"] = ["kicker"]; k.string = label; el.replace_with(k)
        else:
            el.decompose()
    # data-go buttons become real links
    for b in s.select("[data-go]"):
        r = b["data-go"]; a = s.new_tag("a", href="/" if r == "home" else f"/{r}/")
        a["class"] = b.get("class", []); a.string = b.get_text()
        b.replace_with(a)
    for el in s.select("[style]"): del el["style"]
    for a in s.select('a[href="/lab/"]'): a["href"] = "/terraria/"
    # dead SPA Talk form on /try/: the Turtle Room carries Talk now
    if route == "try":
        for el in s.select(".actions"):
            loop = [x for x in el.find_all(string=True) if "WorldSpec" in x]
            if loop:
                q = s.new_tag("p"); q["class"] = ["loop"]; q.string = loop[0].strip(); el.replace_with(q)
            else:
                el.decompose()
        for sel in [".examplebar", "textarea", ".consent", "#conversation", ".conversation", "#conversationmeta", ".conversationmeta", ".worldspecpeek", "label[for=idea]"]:
            for el in s.select(sel): el.decompose()
    return str(s).strip()

# Five links that lived only on the old SPA Research template (dropped 12-26-2026 in #32),
# restored on /research/ (Bryan, 12-26-2026). Each is (anchor already on the page, href, text);
# the pill goes into that anchor's .pills row, or a new row closes the section. Reruns are idempotent.
RG = "https://www.researchgate.net/publication/"
RESEARCH_LINKS = [
    ("https://steamhamlet.com", RG + "376893403_STEAMHAMLET_is_school_2051", "Read the vignette", "before"),
    ("<h2 id=\"era-2023-gpts\">", "https://www.cateweb.org/journals/november-2023/", "California English issue", "newrow"),
    ("https://www.cateweb.org/journals/november-2023/", RG + "375769340_Engaging_with_AI_--_A_radical_shift_for_the_future_today_It's_already_yesterday", "Article copy", "after"),
    ("https://github.com/turtleblockai/platform/tree/main/worldspec\" rel=\"noopener noreferrer\" target=\"_blank\">Research ontology documentation</a>",
     "https://github.com/turtleblockai/platform/blob/main/worldspec/Dr_Bryan_P_Sanders_TurtleBlockAI_Taxonomy.md", "Ontology architecture", "afterpill"),
    ("https://github.com/turtleblockai/platform/blob/main/worldspec/Dr_Bryan_P_Sanders_TurtleBlockAI_Taxonomy.md", "https://scholar.google.com/scholar?q=%22Bryan+P.+Sanders%22+education", "Google Scholar", "after"),
]

def ext_pill(href, text):
    return f'<a class="pill" href="{href}" rel="noopener noreferrer" target="_blank">{E(text)}</a>'

def add_research_links(body):
    for anchor, href, text, how in RESEARCH_LINKS:
        if f'href="{href}"' in body:
            continue
        pill = ext_pill(href, text)
        if how == "newrow":
            i = body.index(anchor)
            j = body.rindex("</div>", 0, i)  # close of the section's .pub
            body = body[:j] + f'<div class="pills">{pill}</div>\n' + body[j:]
            continue
        key = anchor if how == "afterpill" else f'href="{anchor}"'
        i = body.index(key)
        if how == "before":
            i = body.rindex("<a ", 0, i)
        else:
            i = body.index("</a>", i) + 4
        body = body[:i] + pill + body[i:]
    return body

# Talk with Turtle (rebuild, 12-27-2026): the Talk box sits in the /try/ page itself, right under the title,
# so the intro and the Terrarium box below it are reachable. public/assets/turtle-talk.js wires it to
# /api/turtle/converse with the same request as before. The consent wording matches /privacy/ word for word.
UNDER13 = "The Playground is for people 13 and up, or younger learners working with a teacher or parent, who sets up and submits their work."
CAM = "".join(f'<img src="/terraria/cam/cam-f{i:02d}.webp" alt="" width="344" height="446" loading="lazy" decoding="async">' for i in range(1, 11))
TALK_PANEL = (
    '<section id="talk" class="tk" aria-label="Talk with Turtle">'
    '<div class="tk-convo" aria-live="polite"><div class="tk-turn turtle"><b>Turtle</b>What kind of place are you thinking about making in Minecraft? '
    'We can talk through what it means and what should matter before we place blocks, then build a version you can enter, inspect, and change.</div></div>'
    '<form class="tk-form" autocomplete="off"><label class="tk-label" for="tk-in">Describe a place to build in Minecraft</label>'
    '<textarea id="tk-in" class="tk-in" rows="1" enterkeyhint="send" placeholder="Describe a place to build in Minecraft…"></textarea>'
    '<button class="tk-send" type="submit" disabled>Send</button></form>'
    '<label class="tk-consent"><input type="checkbox"><span>I understand that my submissions may be retained and used for TurtleBlockAI research, '
    'evaluation, improvement, and future research or evaluation datasets under the <a href="/privacy/">Privacy Notice</a>. '
    f'I will not submit personal or sensitive information. {UNDER13}</span></label>'
    '<p class="tk-try">Try: <code>a library on a cliff where every floor holds a different season</code></p>'
    '<p class="tk-meta"></p><details class="tk-spec" hidden><summary>Inspect the current WorldSpec</summary><pre></pre></details>'
    f'<div class="tk-world"><a class="tk-cam" href="/terraria/"><span class="tk-reel">{CAM}</span><span>Turtle Cam →</span></a>'
    '<p>Coming to the world: <strong>ROAM</strong>, where the Turtle wanders its own studio and builds as it goes, and <strong>CLEAN</strong>, '
    'where it clears away its own trail. ROAM runs on a practice copy now, and the Turtle Cam shows its first footage.</p></div>'
    '<p class="tk-draw"><a href="/">Type Logo with the Turtle</a> · <a href="/logo/">Take your Turtle into Minecraft</a></p>'
    '</section>')

def talk_page(body):
    s = BeautifulSoup(body, "html.parser")
    h1 = s.find("h1"); h1["class"] = ["tk-h1"]
    h1.insert_after(BeautifulSoup(TALK_PANEL, "html.parser"))
    inner = s.select_one("div.callout > div.callout#terraria-entry")
    if inner:  # the Terrarium box was a callout inside a callout: keep one
        inner.parent.unwrap()
    return str(s).strip()

# Home (12-27-2026, Bryan 6:58 PM: "the logo side by side with Minecraft structure is better" and "getting kids to type
# logo commands"): the page opens on a typed Logo line, with the drawing and the Minecraft blocks it makes side by side.
# public/assets/turtle-home.js runs /logo/'s own engine and views. The next step takes the typed lines to the Turtle in
# the world through /logo/ (its Copy for Turtle lines). Talk with Turtle stays on /try/.
LOGO_HOME = (
    '<section id="logo-home" class="lh" aria-labelledby="lh-h">'
    '<p id="lh-h" class="lh-h">Type Logo. Watch it build.</p>'
    '<label class="lh-label" for="lh-in">Your turn: change a number, or type your own.</label>'
    '<div class="lh-line"><span class="lh-prompt" aria-hidden="true">&gt;</span>'
    '<textarea id="lh-in" class="lh-in" rows="1" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" '
    'enterkeyhint="enter" placeholder="Type Logo here, like fd 50 rt 90">repeat 4 [fd 70 rt 90]</textarea></div>'
    '<p id="lh-say" class="lh-say" aria-live="polite"></p>'
    '<div class="lh-panes">'
    '<figure class="lh-pane"><figcaption class="lh-cap">Logo<span>the turtle draws</span></figcaption>'
    '<canvas id="lh-flat" class="lh-cv" role="img" aria-label="The Logo drawing from above"></canvas></figure>'
    '<figure class="lh-pane sky"><figcaption class="lh-cap">Minecraft<span id="lh-count">0 blocks</span></figcaption>'
    '<canvas id="lh-iso" class="lh-cv" role="img" aria-label="The same drawing as Minecraft blocks. Tap to turn it."></canvas></figure>'
    '</div>'
    '<div class="lh-next"><p class="lh-try">Try these: <code>fd 50</code> <code>rt 90</code> '
    '<code>repeat 5 [fd 60 rt 144]</code> <code>setpen red</code> <code>pu</code> <code>pd</code></p>'
    '<a id="lh-go" class="lh-go" href="/logo/?send=1">Take your Turtle into Minecraft →'
    '<span id="lh-nextline">Next: send this line to the Turtle in the world</span></a></div>'
    '<p class="lh-alt"><a href="/try/">Or talk with Turtle in plain words</a> · <a href="/logo/">Open the full Turtle Logo page</a></p>'
    '</section>')

def logo_home(body):
    return LOGO_HOME + "\n" + body

def wrap_build(body):
    return f'<div id="buildlog">\n{body}\n</div>'

def main():
    snaps = {k[:-5]: json.load(open(os.path.join(HERE, "snap", k))) for k in os.listdir(os.path.join(HERE, "snap")) if k.endswith(".json")}
    written = []
    for key, d in snaps.items():
        path = ROUTE_OF.get(key, f"/{key}/")
        body = clean(d["html"], key)
        scripts = ""; extra = ""
        if key == "research":
            body = add_research_links(body)
        if key == "build":
            body = wrap_build(body); scripts = '<script src="/build/build-log.js?v=sleek-1" defer></script>\n'
        if key == "terraria":  # Turtle Cam (12-27-2026): its own small sheet, page stays free of inline CSS
            extra = '<link rel="stylesheet" href="/terraria/cam/cam.css?v=cam-3">\n'
            # live reader (12-28-2026): draws the newest delayed frame; with none it leaves the practice footage
            scripts = '<script src="/terraria/cam/cam-live.js?v=cam-live-2" defer></script>\n'
        if key == "home":
            body = logo_home(body)
            extra = '<link rel="stylesheet" href="/assets/turtle-home.css?v=logo-home-1">\n'
            scripts = '<script type="module" src="/assets/turtle-home.js?v=logo-home-1"></script>\n'
        if key == "try":
            body = talk_page(body)
            extra = '<link rel="stylesheet" href="/assets/turtle-talk.css?v=tryit-3">\n'
            scripts = '<script src="/assets/turtle-talk.js?v=tryit-2" defer></script>\n'
        out = os.path.join(PUB, "index.html" if path == "/" else os.path.join(path.strip("/"), "index.html"))
        open(out, "w").write(page(path, d["head"], body, scripts, extra))
        written.append(out)
    # Research Library: its own catalog script and styles, page content from source
    # Rerun-safe: once main carries the sleek library page (since #33), leave it as it is.
    if 'class="sx-head"' not in orig("research/library/index.html"):
        lib_src = os.path.join(PUB, "research", "library", "index.html")
        src = orig("research/library/index.html")
        soup = BeautifulSoup(src, "html.parser")
        h = {"title": soup.title.string, "description": soup.find("meta", attrs={"name": "description"})["content"],
             "canonical": (soup.find("link", rel="canonical") or {}).get("href") if soup.find("link", rel="canonical") else None,
             "og": {m.get("property") or m.get("name"): m.get("content") for m in soup.select('meta[property^="og:"],meta[name^="twitter:"]')},
             "jsonld": [x.string for x in soup.select('script[type="application/ld+json"]')]}
        art = soup.select_one("article.content")
        inline = [x.string for x in soup.find_all("script") if not x.get("src") and x.get("type") != "application/ld+json" and x.string and "catalog" in x.string]
        css_all = " ".join(x.string or "" for x in soup.find_all("style"))
        i = css_all.find(".provenance{"); j = css_all.find(".panelhead{")
        lib_css = css_all[i:j].strip()
        lib_css = lib_css.replace(".pills{display:flex;gap:.7rem;flex-wrap:wrap;margin-top:1.15rem}", "")
        lib_css = re.sub(r"\.pill\{[^}]*\}\.pill:hover\{[^}]*\}", "", lib_css)
        lib_css += "\n@media(max-width:820px){.stats{grid-template-columns:1fr}.tools{grid-template-columns:1fr}.bookhead{grid-template-columns:1fr}.year{justify-self:start}.row{grid-template-columns:1fr;gap:.16rem}}\n"
        open(os.path.join(PUB, "research", "library", "library.css"), "w").write("/* Research Library catalog (moved out of the page, 12-26-2026) */\n" + lib_css)
        js = "\n".join(l for l in inline[0].strip().split("\n") if not re.search(r"navpanel|panelhead|menutoggle|function setMenu|function toggleMenu", l))
        open(os.path.join(PUB, "research", "library", "library.js"), "w").write("// Research Library catalog (moved out of the page, 12-26-2026)\n" + js + "\n")
        lib_body = clean(art.decode_contents(), "library")
        open(lib_src, "w").write(page("/research/library/", h, lib_body,
             '<script src="/research/library/library.js?v=sleek-1" defer></script>\n',
             '<link rel="stylesheet" href="/research/library/library.css?v=sleek-1">\n'))
        written.append(lib_src)
    # Tool pages: keep their own app and styles, add the shared header and menu
    for key in ["today", "toolkit", "logo", "builds"]:
        f = os.path.join(PUB, key, "index.html"); s = orig(f"{key}/index.html"); path = f"/{key}/"
        if 'class="sx-head"' in s:  # rerun-safe: main already carries the shared header (since #33)
            continue
        inject = f'<link rel="stylesheet" href="/assets/site.css?v={V}">\n<script src="/assets/site.js?v={V}" defer></script>\n'
        s = re.sub(r"(<style>)", inject + r"\1", s, count=1)
        s = re.sub(r'<header class="top">[\s\S]*?</header>', "", s, count=1)
        s = s.replace("<body>", "<body>\n" + header(path), 1)
        if key == "builds" and 'rel="canonical"' not in s:
            s = s.replace("</title>", '</title>\n<link rel="canonical" href="https://turtleblockai.com/builds/">', 1)
        open(f, "w").write(s)
        written.append(f)
    print("\n".join(os.path.relpath(w, REPO) for w in written))

if __name__ == "__main__":
    main()
