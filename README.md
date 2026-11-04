# 荣格斯 JUNGUS 首页重设计（概念稿）

A hi-fi concept mockup of a redesigned [jungus.cn](https://www.jungus.cn/) homepage. The redesign focuses on user flow and information architecture.

Open `index.html` in a browser. There are no build steps or dependencies.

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

The pill in the bottom-right corner switches between **新访客** (new visitor) and **回访用户** (returning visitor), so you can compare the two states. Add `#returning` to the URL to open in the returning state.

## Notes

- The standard test's duration isn't published on the current site, so it's marked 待补充 (to be filled in).
- Interaction-mode names for PBH, POH, PBA and POA were left blank rather than invented.
- Dark mode follows the system setting.
- This is an unofficial concept for design practice and is not affiliated with Jungus.
