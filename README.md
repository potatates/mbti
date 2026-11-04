# 荣格斯 JUNGUS 网站重设计

An unofficial redesign of [jungus.cn](https://www.jungus.cn/), focused on user flow and information architecture. It's a design practice project and isn't affiliated with Jungus. All test, theory and type content belongs to Jungus.

**Live site:** https://potatates.github.io/mbti/

## What changed and why

| Current site | Redesign | Principle |
|---|---|---|
| The hero has no button to start a test | One primary CTA, **开始测试**, in the hero and the header | One primary action per screen |
| 4 links to 我的结果 and 3 to the saving rules on the homepage | Saving info becomes one trust line under the CTA | Say it once, in the right place |
| "我的结果 0" shows to every new visitor | The count only appears once there's a result; returning visitors get a "欢迎回来" strip | Don't advertise an empty state |
| Service notice sits in the middle of the hero | A slim status banner at the top that stays closed once dismissed | Separate system status from the pitch |
| Nav: 认识你自己 · 测评产品 · 理论介绍 · 联系我们 | Nav: 测试 · 64型图鉴 · 理论 | Label by user goals, not org structure |
| 4 test names in a hover dropdown | A test chooser with what you get, length and time, plus a recommended default | Hick's law; put decision info on the choice |
| 64-type matrix needs a double-click or long-press | Every cell is a link: hover to preview, click to open | Discoverability |
| Contact and theme switch in the header | Moved to the footer | Jakob's law |

## Pages

| Page | URL | What it does |
|---|---|---|
| 首页 | `/` | Hero with one CTA, test chooser, type explainer, trust, final CTA |
| 测试 | `tests.html` | Two tests compared, comparison table, what to expect, upcoming tests |
| 64型图鉴 | `types.html` | Search, filters, 8×8 matrix with preview, temperaments and interaction modes |
| 类型页 | `types/INTPOA.html` | One page per type (64): interpretation, people, core functions, code breakdown, similar types |
| 理论 | `theory.html` | Reading paths by goal, then the function-model and type-model articles |
| 我的结果 | `results.html` | Results saved on this device, version comparison, timeline, privacy controls |
| 关于 | `about.html` | Who Jungus is, what they do, contact |
| 404 | `404.html` | Shown by GitHub Pages for any missing URL |

## How it works

The site is plain HTML, CSS and a little JavaScript, with no framework. Pages are generated from templates and data by a small build script, so every page (including all 64 type pages) is real HTML that works without JavaScript.

```
data/            Content: families.json (temperaments, modes) and types.json (64 types)
src/layout.html  Shared page shell: head, header, footer
src/pages/       Each page's main content, with its title and description in a JSON comment
scripts/build.py Builds the root *.html files, types/*.html, assets/data.js and sitemap.xml
assets/          style.css, site.js (theme, banner, results store), catalog.js, results.js
```

To change something, edit `data/` or `src/` and rebuild:

```bash
python3 scripts/build.py
```

Don't edit the generated `*.html`, `types/` or `assets/data.js` by hand; the next build overwrites them.

## Behavior

- **Results** are read from `localStorage` (`jungus.results`) on this device only, matching how jungus.cn stores them. Tests are taken on jungus.cn, so results from there don't appear here.
- **Example results:** the empty 我的结果 page has a 查看示例结果 button. It shows sample data for the current browser tab without saving anything, and a bar at the bottom lets you exit.
- **Theme:** 自动 / 日间 / 夜间 in the footer, remembered across visits.
- **Fonts:** system fonts only. Google Fonts is unreliable in mainland China, where Jungus's users are.
- **Search engines:** every page is marked `noindex` so this unofficial copy never competes with jungus.cn in search results. Remove that line from `src/layout.html` if you want it indexed.

## Content notes

- Type names, interpretations, representative people, core functions and similar-type comparisons are the text from jungus.cn's own type data, without its images.
- The standard test's duration isn't published on jungus.cn, so the site shows its question count (32) instead.
- 文化思维测试 and 辩证思维测试 aren't live on jungus.cn yet, so they're marked 即将开放 (coming soon).

## Quality checks

Before the last release, all 71 pages were crawled at desktop and phone widths and checked for broken links, script errors, horizontal overflow and accessibility issues (axe-core, WCAG 2 AA). The crawl found none of those problems.
