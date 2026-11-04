#!/usr/bin/env python3
"""Build the static site.

    python3 scripts/build.py

Reads src/layout.html, src/pages/*.html and data/*.json, and writes:
  - one HTML file per page in the repo root
  - types/<CODE>.html for all 64 types
  - assets/data.js (the small slice of data the browser scripts need)
  - sitemap.xml

Each page in src/pages starts with a JSON comment holding its metadata:
  <!--{"title": "...", "description": "...", "page": "tests", "scripts": ["catalog.js"]}-->
"""
import html
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "src"
SITE_URL = "https://potatates.github.io/mbti/"
BRAND = "荣格斯 JUNGUS"

families = json.loads((ROOT / "data/families.json").read_text(encoding="utf-8"))
types = json.loads((ROOT / "data/types.json").read_text(encoding="utf-8"))
T = families["temperaments"]
M = families["modes"]
LETTERS = families["letters"]
ORDER = [t["code"] + m["code"] for t in T for m in M]
layout = (SRC / "layout.html").read_text(encoding="utf-8")
e = html.escape


def temp(code):
    return next(t for t in T if t["code"] == code[:3])


def mode(code):
    return next(m for m in M if m["code"] == code[3:])


def full_name(code):
    return mode(code)["name"] + temp(code)["name"]


def render(body, *, title, description, page, root, path, scripts=(), body_attrs=""):
    out = layout
    nav = {
        "tests": page == "tests",
        "types": page in ("types", "type"),
        "theory": page == "theory",
        "results": page == "results",
    }
    for key, on in nav.items():
        out = out.replace("{{cur:%s}}" % key, ' aria-current="page"' if on else "")
    script_tags = "".join(f'\n<script src="{root}assets/{s}"></script>' for s in scripts)
    full_title = f"{title} · {BRAND}" if title else f"{BRAND} · 认识你自己，从认知功能开始"
    return (out.replace("{{title}}", e(full_title))
               .replace("{{description}}", e(description))
               .replace("{{canonical}}", SITE_URL + path)
               .replace("{{body_attrs}}", body_attrs)
               .replace("{{page}}", page)
               .replace("{{scripts}}", script_tags)
               .replace("{{body}}", body)
               .replace("{{root}}", root))


def home_matrix():
    cells = ['<span aria-hidden="true"></span>'] + [f'<span class="ch" aria-hidden="true">{m["code"]}</span>' for m in M]
    i = 0
    for t in T:
        cells.append(f'<span class="rh" aria-hidden="true">{t["code"]}</span>')
        for m in M:
            c = t["code"] + m["code"]
            o = 0.16 + ((i * 37) % 23) / 100
            on = " on" if c == "INTPOA" else ""
            cells.append(f'<a class="cell{on}" href="types/{c}.html" title="{c} {e(types[c]["title"])}" '
                         f'aria-label="{c} {e(types[c]["title"])}" style="--c:var(--{t["fam"]});--o:{o:.2f};--i:{i}"></a>')
            i += 1
    return '<div class="matrix">' + "".join(cells) + "</div>"


def chips(items, kind):
    out = [f'<button type="button" class="fchip" data-kind="{kind}" data-code="" aria-pressed="true">全部</button>']
    out += [f'<button type="button" class="fchip" data-kind="{kind}" data-code="{x["code"]}" aria-pressed="false"><em>{x["code"]}</em>{x["name"]}</button>' for x in items]
    return "".join(out)


def catalog_grid():
    rows = ['<table class="tgrid"><caption class="sr-only">64 型矩阵：行是外显气质，列是互动模式</caption><thead><tr><td></td>']
    rows += [f'<th scope="col"><b>{m["code"]}</b>{m["name"]}</th>' for m in M]
    rows.append("</tr></thead><tbody>")
    for t in T:
        rows.append(f'<tr><th scope="row"><b>{t["code"]}</b>{t["name"]}</th>')
        for m in M:
            c = t["code"] + m["code"]
            rows.append(f'<td><a class="tcell fam-{t["fam"]}" href="types/{c}.html" data-code="{c}" data-t="{t["code"]}" data-m="{m["code"]}" '
                        f'aria-label="{c} {e(types[c]["title"])}"><span class="c">{c}</span></a></td>')
        rows.append("</tr>")
    rows.append("</tbody></table>")
    return "".join(rows)


def detail_html(code):
    d, t, m = types[code], temp(code), mode(code)
    tags = "".join(f'<span class="tag">{e(x)}</span>' for x in d["tags"])
    return (f'<div class="detail-in fam-{t["fam"]}"><p class="code">{code}</p>'
            f'<div><h3>{e(d["title"])}</h3><p class="dsub">{e(d["subtitle"])}</p></div>'
            f'<div class="tags">{tags}</div>'
            f'<div class="row"><span class="k">组成</span><p>{t["code"]} {t["name"]} × {m["code"]} {m["name"]}</p></div>'
            f'<div class="row"><span class="k">代表人物</span><p>{e(d["people"])}</p></div>'
            f'<a class="btn btn-primary" href="types/{code}.html">查看 {code} 类型页</a></div>')


def info_cards(items, kind):
    if kind == "t":
        return "".join(f'<a class="info-card fam-{t["fam"]}" href="types.html?t={t["code"]}"><span class="c">{t["code"]}</span>'
                       f'<h3>{t["name"]} <span class="en">{t["en"]}</span></h3><p>{e(t["short"])}</p></a>' for t in items)
    return "".join(f'<a class="info-card" href="types.html?m={m["code"]}"><span class="c">{m["code"]}</span>'
                   f'<h3>{m["name"]} <span class="en">{m["en"]}</span></h3><span class="fn">{m["funcs"]}</span><p>{e(m["short"])}</p></a>' for m in items)


PARTS = {
    "{{home_matrix}}": home_matrix,
    "{{temp_chips}}": lambda: chips(T, "t"),
    "{{mode_chips}}": lambda: chips(M, "m"),
    "{{catalog_grid}}": catalog_grid,
    "{{detail_default}}": lambda: detail_html("INTPOA"),
    "{{temp_cards}}": lambda: info_cards(T, "t"),
    "{{mode_cards}}": lambda: info_cards(M, "m"),
}


def build_pages():
    built = []
    for f in sorted((SRC / "pages").glob("*.html")):
        text = f.read_text(encoding="utf-8")
        m = re.match(r"<!--(\{.*?\})-->\n", text, re.S)
        meta = json.loads(m.group(1))
        body = text[m.end():]
        for key, fn in PARTS.items():
            if key in body:
                body = body.replace(key, fn())
        # 404.html is served for any missing URL, at any depth, so it needs absolute paths.
        root = "/mbti/" if f.name == "404.html" else ""
        out = render(body, title=meta.get("title", ""), description=meta["description"],
                     page=meta["page"], root=root, path="" if f.name == "index.html" else f.name,
                     scripts=meta.get("scripts", []))
        (ROOT / f.name).write_text(out, encoding="utf-8")
        built.append(f.name)
    return built


def type_page(code):
    d = types[code]
    t, m = temp(code), mode(code)
    i = ORDER.index(code)
    prev, nxt = ORDER[i - 1], ORDER[(i + 1) % 64]
    roles = ["", "主导", "辅助"]
    funcs = "".join(
        f'<li><b>{e(fn["letter"])}</b><div><strong>{e(fn["label"])}</strong>'
        + (f'<em>{roles[j]}</em>' if roles[j] else "")
        + f'<span>{e(fn["summary"])}</span></div></li>'
        for j, fn in enumerate(d["funcs"][:3]))
    letters = "".join(f"<div><b>{ch}</b><span>{LETTERS[ch]}</span></div>" for ch in code)
    neighbors = "".join(f"""
        <a class="neighbor-card" href="{n['code']}.html">
          <div class="nh"><b>{n['code']}</b><span>{e(types[n['code']]['title'])}</span><em>{e(n['relation'])}</em></div>
          <p>{e(n['summary'])}</p>
        </a>""" for n in d["neighbors"])
    paragraphs = "\n        ".join(f"<p>{e(p)}</p>" for p in d["paragraphs"])
    tags = "".join(f'<span class="tag">{e(x)}</span>' for x in d["tags"])

    body = f"""
<main id="main">
  <div class="type-hero fam-{t['fam']}">
    <div class="container">
      <nav class="crumbs" aria-label="面包屑"><a href="../index.html">首页</a><span aria-hidden="true">/</span><a href="../types.html">64型图鉴</a><span aria-hidden="true">/</span><a href="../types.html?t={t['code']}">{t['code']} {t['name']}</a><span aria-hidden="true">/</span><span aria-current="page">{code}</span></nav>
      <p class="mine-chip" hidden><span class="badge-type">这是你最近一次的专业版结果</span></p>
      <p class="bigcode">{code}</p>
      <h1>{e(d['title'])}<span class="type-en">{e(d['english'])}</span></h1>
      <p class="type-sub">{e(d['subtitle'])}</p>
      <div class="tags">{tags}</div>
      <p class="type-formula">{full_name(code)} · {t['code']} {t['name']} × {m['code']} {m['name']}</p>
    </div>
  </div>

  <div class="container page-body">
    <div class="type-layout">
      <article class="type-read">
        <h2>类型解读</h2>
        {paragraphs}
      </article>
      <div class="type-side">
        <section class="side-card" aria-labelledby="s-people"><h2 class="k" id="s-people">代表人物</h2><p>{e(d['people'])}</p></section>
        <section class="side-card" aria-labelledby="s-func"><h2 class="k" id="s-func">核心功能</h2><ul class="func-list">{funcs}</ul></section>
        <section class="side-card" aria-labelledby="s-code"><h2 class="k" id="s-code">代码拆解</h2><div class="letters">{letters}</div></section>
      </div>
    </div>

    <section aria-labelledby="h-near">
      <div class="sub-head"><h2 id="h-near">容易混淆的相近类型</h2><p>只差一个字母，或者功能组合相同但顺序不同。看看 {code} 和它们的区别。</p></div>
      <div class="neighbor-grid">{neighbors}
      </div>
    </section>

    <section aria-labelledby="h-parts">
      <div class="sub-head"><h2 id="h-parts">{code} 由什么组成</h2><p>前三个字母是外显气质，后三个字母是互动模式。</p></div>
      <div class="two-col">
        <article class="prose-card fam-{t['fam']}">
          <p class="k">外显气质 · {t['en']}</p>
          <h3>{t['code']} {t['name']}</h3>
          <p>{e(t['short'])}</p>
          <a class="text-link" href="../types.html#temperaments">了解 8 种外显气质 <span aria-hidden="true">→</span></a>
        </article>
        <article class="prose-card">
          <p class="k">互动模式 · {m['en']}</p>
          <h3>{m['code']} {m['name']}</h3>
          <p>{e(m['short'])}</p>
          <a class="text-link" href="../types.html#modes">了解 8 种互动模式 <span aria-hidden="true">→</span></a>
        </article>
      </div>
    </section>

    <section class="cta-band" aria-labelledby="h-cta">
      <div class="inner">
        <div><h2 id="h-cta">你是 {code} 吗？</h2><p>做一次专业版测试，看看你的 64 型结果。</p></div>
        <a class="btn btn-lg" href="../tests.html#pro">开始专业版</a>
      </div>
    </section>

    <nav class="pager" aria-label="上一个和下一个类型">
      <a class="btn btn-ghost" href="{prev}.html" rel="prev"><span aria-hidden="true">←</span> {prev} {e(types[prev]['title'])}</a>
      <a class="btn btn-ghost" href="{nxt}.html" rel="next">{nxt} {e(types[nxt]['title'])} <span aria-hidden="true">→</span></a>
    </nav>
  </div>
</main>"""
    desc = f"{code} {d['title']}：{d['subtitle']}。{full_name(code)}，荣格斯 64 型人格之一。"
    return render(body, title=f"{code} {d['title']}", description=desc, page="type",
                  root="../", path=f"types/{code}.html",
                  body_attrs=f' data-code="{code}"')


def build_types():
    out_dir = ROOT / "types"
    out_dir.mkdir(exist_ok=True)
    for code in ORDER:
        (out_dir / f"{code}.html").write_text(type_page(code), encoding="utf-8")


def build_data_js():
    # Only what the catalog preview panel and results page need.
    slim = {c: {"title": d["title"], "subtitle": d["subtitle"], "tags": d["tags"], "people": d["people"]}
            for c, d in types.items()}
    fam = {"temperaments": [{k: t[k] for k in ("code", "name", "fam")} for t in T],
           "modes": [{k: m[k] for k in ("code", "name")} for m in M]}
    js = ("// Generated by scripts/build.py from data/*.json. Do not edit by hand.\n"
          f"window.JUNGUS_DATA = {json.dumps({'types': slim, **fam}, ensure_ascii=False)};\n")
    (ROOT / "assets/data.js").write_text(js, encoding="utf-8")


def build_sitemap(pages):
    urls = [SITE_URL + ("" if p == "index.html" else p) for p in pages if p != "404.html"]
    urls += [f"{SITE_URL}types/{c}.html" for c in ORDER]
    xml = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    xml += "".join(f"  <url><loc>{u}</loc></url>\n" for u in urls) + "</urlset>\n"
    (ROOT / "sitemap.xml").write_text(xml, encoding="utf-8")


if __name__ == "__main__":
    pages = build_pages()
    build_types()
    build_data_js()
    build_sitemap(pages)
    print(f"Built {len(pages)} pages and {len(ORDER)} type pages.")
