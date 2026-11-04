# 荣格斯 JUNGUS 首页重设计（概念稿）

A hi-fi concept mockup of a redesigned [jungus.cn](https://www.jungus.cn/) homepage. The redesign focuses on user flow and information architecture.

Live mockup: https://potatates.github.io/mbti/

## Pages

| Page | File | What it does |
|---|---|---|
| 首页 Home | `index.html` | One primary CTA, test chooser, type teaser, trust, footer |
| 测试 Tests | `tests.html` | Two tests compared on what you get, length and time; a recommended default; a comparison table; what to expect; extra tests kept separate |
| 64型图鉴 Types | `types.html` | 8×8 matrix of type codes with filters; a **single click** shows the type's name, tagline, traits and representative people (the current site needs a double-click or long-press); the 8 temperaments and 8 interaction modes |
| 类型页 Type | `type.html#INTPOA` | One template for all 64 types: the type's own interpretation first, with representative people, core functions and a code breakdown in the sidebar; then similar types and how they differ, what the type is made of, and previous/next |
| 理论 Theory | `theory.html` | Reading paths by goal ("understand my result" vs "learn the theory"), then the function-model and type-model article lists |
| 关于 About | `about.html` | Who Jungus is, what it does, and contact channels |
| 我的结果 My results | `results.html` | A designed empty state for new visitors; for returning visitors, results list, version comparison, timeline, privacy settings and FAQ |

Shared files live in `assets/`: `style.css`, `site.js` (header, footer, status banner, mockup switch), `data.js` (temperaments, interaction modes, helpers) and `types-data.js` (text for all 64 types).

## What changed and why

| Current site | Redesign | Principle |
|---|---|---|
| The hero has no button to start a test | One primary CTA, **开始测试**, in the hero and header | One primary action per screen |
| 4 links to 我的结果 and 3 to the saving rules on the homepage | Saving info becomes one trust line under the CTA | Say it once, in the right place |
| "我的结果 0" shows to every new visitor | Results link and "欢迎回来" strip appear only for returning visitors | Conditional UI; don't advertise an empty state |
| Service notice sits in the middle of the hero | Slim, dismissible status banner at the top | Separate system status from the pitch |
| Nav: 认识你自己 · 测评产品 · 理论介绍 · 联系我们 | Nav: 测试 · 64型图鉴 · 理论 | Label by user goals, not org structure |
| 4 test names in a hover dropdown | Test chooser with time, length and outcome, plus a recommended default | Hick's law; put decision info on the choice |
| Contact and theme switch in the header | Moved to the footer | Jakob's law: low-frequency tasks go in the footer |
| Six-item "What we do" section | Three proof points: theory, team, data | Compress credibility |

## Mockup controls

The pill in the bottom-right corner switches between **新访客** (new visitor) and **回访用户** (returning visitor). The choice carries across pages, so you can walk through the whole flow as either visitor. Add `#returning` to a URL to open in the returning state.

## Notes

- The standard test's duration isn't published on the current site, so the mockup shows its question count (32) instead.
- Type names follow the site's own pattern of interaction mode + temperament (e.g. ISTJBA = 周全践行型实操者).
- All type content (names, interpretations, representative people, core functions, similar-type comparisons) is the text from jungus.cn's own type data, without its images. Results on `results.html` are example data.
- 文化思维测试 and 辩证思维测试 link back to the homepage on the current site, so the mockup marks them 即将开放 (coming soon).
- Dark mode follows the system setting.
- This is an unofficial concept for design practice and is not affiliated with Jungus.
