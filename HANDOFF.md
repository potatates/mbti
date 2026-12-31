# Handoff: design precision pass

For the next agent working on this repo. Read this before changing anything.

## The situation in one paragraph

This is an unofficial redesign of jungus.cn, built by an aspiring designer (the user) as a portfolio and learning project. The information architecture and user flows are in decent shape. The visual and interaction design is not. It was built by adding components until each page looked full, not by deciding what each element is for. The user's words: "very general and not good design, and very thoughtless, e.g. the breadcrumbs." They are right. Your job is to make the design precise: every element earns its place, says something not already on screen, and follows one consistent system. Removing things counts as progress here as much as adding them.

## How the repo works

- `data/` holds content (`types.json` has all 64 types; `families.json` has temperaments and modes). `src/layout.html` is the shared shell. `src/pages/` holds each page's main content. `scripts/build.py` generates everything else.
- **Never edit the generated files** (root `*.html`, `types/*.html`, `assets/data.js`, `sitemap.xml`). Edit `src/`, `data/`, `assets/*.css|js` or `build.py`, then run `python3 scripts/build.py`.
- `scripts/audit.js` crawls the built site for broken links, script errors, overflow at 390px and axe accessibility violations. It passes today (71 pages, no violations). Keep it passing. Run it like this:
  ```bash
  npm i --no-save axe-core@4.10.2
  (cd .. && python3 -m http.server 8765 &)
  node scripts/audit.js
  ```
  If Node can't find Playwright, add its folder to `NODE_PATH` (in the cloud container it's `/opt/node-tools/node_modules`).
- The site is live on GitHub Pages at https://potatates.github.io/mbti/ from `main`.

## Constraints you must keep

1. **No invented content.** Every type name, interpretation, representative person and function label comes from jungus.cn's own data in `data/types.json`. Where the real site has no information (the standard test's duration, the two upcoming tests), the page says so: 未标注 and 即将开放. Don't fill gaps with plausible copy.
2. **It must not pose as the official site.** Keep the footer disclaimer, the `noindex` meta tag, and the removal of Jungus's ICP number. Don't add their real logo, photos or legal text.
3. **System fonts only.** Google Fonts is unreliable in mainland China, where the audience is. Watch out for this: the Linux container renders Noto Sans CJK, which has a weight 900. Users get PingFang SC (Mac/iOS, max 600 Semibold) or Microsoft YaHei (Windows, regular and bold only). The current `font-weight:900` headlines look heavier in your screenshots than they ever will for a real user. Design with 400 / 600 only, and judge headings knowing that's all real users get.
4. **Progressive enhancement.** Every page works without JavaScript. Catalog cells are real links, and type pages are static HTML. Keep it that way.
5. **Works at 390px, light and dark, keyboard only.** The audit checks some of this. Look at the rest yourself.

## The worked example: breadcrumbs

This one shows the kind of thinking that was missing everywhere.

- **On the top-level pages they carry no information.** 测试, 64型图鉴, 理论, 我的结果 and 关于 each show "首页 / 测试" right above an h1 that says the same thing, under a nav bar that already highlights 测试. That's three signals for one fact.
- **On type pages the trail is wrong, not just redundant.** It reads 首页 / 64型图鉴 / ENF 宣讲者 / ENFJOA. A type has **two** parents: its temperament (row) and its interaction mode (column). This is a faceted taxonomy, and a linear trail arbitrarily picks one facet. The middle crumb also links to `types.html?t=ENF`, a filter state, not a page. The last crumb repeats the 88px code directly below it.
- **On mobile** the trail adds a line of 13px grey text on top of a header that is already two rows plus a banner.
- **Better:** remove breadcrumbs from every top-level page. On type pages, replace the trail with one back link ("← 64型图鉴", ideally returning to the filter the user came from). The hero already has a composition line, and it can show both parents as links: ENF 宣讲者 × JOA 计划规则型.

Apply the same question to every element below: **what does this tell the user that isn't already on screen, and what would they lose without it?**

## Specific problems, with where to find them

### Repetition: things said two or three times

- **Type page composition is stated three times:** the hero line "计划规则型宣讲者 · ENF 宣讲者 × JOA 计划规则型", the 代码拆解 sidebar card (6 letter boxes), and the whole "ENFJOA 由什么组成" section. Pick one.
- **The tests page shows the same facts three ways:** two cards, then a comparison table, then an FAQ. The table repeats the cards almost exactly.
- **Homepage chooser → tests page chooser.** The homepage's "开始标准版" button links to `tests.html#standard`, which shows the same card with another "开始标准版" button. That's a dead click. The home buttons should go straight to the test, or the homepage should drop its full cards.
- **The recommendation has two names:** the ribbon says 推荐第一次测试 and the table badge says 推荐新手. Use one phrase.

### Inconsistency the user will notice

- **The test cards aren't comparable.** The standard card's fact rows are 你会得到 / 题量 / 适合, and the pro card's are 你会得到 / 用时 / 题量. Side-by-side cards must list the same attributes in the same positions; use 未标注 where the data doesn't exist.
- **The homepage "64 型人格，怎么来的？" mode chips** show names for JBH–JOA but bare codes for PBH, POH, PBA and POA (`src/pages/index.html`). That's left over from before the names were known. They're in `data/families.json` now.
- **The core-functions list on type pages mixes categories.** Its first item (e.g. "OA 黑白分明") is an interaction-letter trait. The next two are functions with 主导 and 辅助 role chips. They look like one list but aren't one kind of thing.
- **No system behind the values.** The CSS uses 13 corner radii, 20 font sizes (8px–40px) and 20 gap values. Define a scale first (for example spacing 4/8/12/16/24/32/48/64, about six type sizes, and 3 radii), then map every value to it.

### Color that means two things

- **`--brand` and `--nt` are the same blue (#1667B7).** In the catalog, the four family colors mean something (NT blue, NF purple, SF orange, ST teal). Every button, link, active nav pill and selected cell is also NT blue, so the interface quietly reads as "the NT family". Separate brand from data colors.
- **The hero gradient on 认知功能** runs through all four family colors as decoration. That dilutes the one place those colors carry meaning.
- **The homepage hero matrix uses pseudo-random opacities** (`build.py`, `home_matrix`: `((i * 37) % 23)`). It looks like a heatmap, which implies data that doesn't exist. Either encode something real or use flat color.

### Generic template patterns to remove

- **Everything is the same white rounded card with a 1px border:** test cards, stats, side cards, neighbor cards, info cards, FAQ rows, settings, mini cards. When everything is a card, nothing stands out. Use cards only where the grouping is the point.
- **English uppercase eyebrows on a Chinese page** (JUNGIAN COGNITIVE FUNCTIONS, CHOOSE A TEST, EXPLORE THE TYPES, WHY JUNGUS, STANDARD · 2.0 版) are decoration that Chinese readers skip.
- **The 4px colored top border on info cards**, the blue-to-purple gradient CTA bands, and hover lift on every card are all common AI-template tells.
- **English names under every Chinese name** (The Teacher, Trail Blazers, Structured Planners). This may be intentional, since the source data has them, but it should be a decision and not a default. Ask the user.

### Page-level issues

- **Mobile header:** the banner, header row and nav row are all sticky: 171px of an 844px screen. Make the banner scroll away, and rethink the mobile nav, for example a compact menu.
- **Type page, mobile:** the interpretation is one wall of text (ENFJOA's first paragraph is 647 characters), and people, functions and similar types only appear after it. Consider what someone scanning on a phone needs first.
- **Type page, desktop:** the 88px code dominates, and the human name (传道解惑) is secondary. The code is an ID; the name is what people remember. Decide which leads, and size accordingly. Ask the user if unsure.
- **Catalog:** 16 filter chips wrap so "POA 自我风格型" sits alone on a third line. The chips also duplicate the table's own row and column headers, and making the headers the filters would be more direct (jungus.cn does this). The preview panel defaults to INTPOA for no reason.
- **Results, empty state:** privacy settings, export and 清除 are fully active when there is nothing to export or clear. Hide them, or show a disabled state that explains why.

## How to work

1. **Look before you change.** Screenshot each page at 390px and 1440px, in light and dark, before and after every change, and compare them. Don't judge from the code.
2. **Tokens first.** Settle spacing, type, radius and color roles (brand, data families, text, surfaces, states) before restyling pages. Most of the inconsistency above disappears once values have to come from a scale.
3. **Remove before you add.** For each element, ask the breadcrumb question. If the answer is "nothing new", delete it.
4. **Make repeated things identical.** Same component, same anatomy, same order, same wording, everywhere it appears.
5. **One area at a time.** Change it, rebuild, run the audit, screenshot, then move on.
6. **Ask the user about real choices** (bilingual names, code vs. name, whether the homepage keeps a chooser). Don't silently decide taste questions, and don't ask about things you can check.

## Working with this user

- They are learning design and want to build their vocabulary. Name things with the proper term (faceted navigation, visual hierarchy, design tokens, affordance) and define each term the first time in plain words.
- They notice vague or lazy work and will call it out. Explain *why* each change is better, in terms of what the user of the site gets, not just what changed.
- They follow the work in the Claude app, often on a phone. Keep explanations short and concrete, and show before-and-after where you can.

## Before you call it done

- `python3 scripts/build.py` runs clean, and `node scripts/audit.js` reports no problems.
- Every page has been checked at 390px and 1440px, in light and dark, by looking at screenshots.
- There is no content in the pages that isn't in `data/` or on jungus.cn.
- The README still describes the site accurately.
