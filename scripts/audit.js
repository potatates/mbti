// Crawl the built site and report broken links, script errors, horizontal
// overflow at phone width, and accessibility violations (axe-core, WCAG 2 AA).
//
//   npm i --no-save axe-core@4.10.2
//   (cd .. && python3 -m http.server 8765)      # serve the folder above the repo
//   node scripts/audit.js                       # defaults to http://localhost:8765/mbti/
//
// Needs Playwright with a Chromium browser.
const { chromium } = require("playwright");
const fs = require("fs");

const BASE = process.argv[2] || "http://localhost:8765/mbti/";
const axe = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");

(async () => {
  const browser = await chromium.launch();
  const seen = new Set(), queue = [BASE], broken = [], errors = [], issues = {};
  while (queue.length) {
    const url = queue.shift();
    if (seen.has(url)) continue;
    seen.add(url);
    for (const width of [1280, 390]) {
      const page = await browser.newPage({ viewport: { width, height: 900 } });
      page.on("pageerror", e => errors.push(`${url} ${e.message}`));
      page.on("console", m => { if (m.type() === "error") errors.push(`${url} ${m.text()}`); });
      const res = await page.goto(url);
      if (res.status() >= 400) broken.push(`${url} ${res.status()}`);
      await page.waitForTimeout(250);
      const sw = await page.evaluate(() => document.documentElement.scrollWidth);
      if (sw > width) errors.push(`${url} overflows at ${width}px (${sw}px wide)`);
      if (width === 1280) {
        for (const h of await page.$$eval("a[href]", as => as.map(a => a.href))) {
          const u = h.split("#")[0].split("?")[0];
          if (u.startsWith(BASE) && !seen.has(u)) queue.push(u);
        }
        await page.addScriptTag({ content: axe });
        const v = await page.evaluate(async () =>
          (await axe.run(document, { runOnly: ["wcag2a", "wcag2aa", "best-practice"] })).violations
            .map(x => ({ key: `${x.impact} ${x.id}`, n: x.nodes.length, where: x.nodes[0].target.join(" ") })));
        for (const x of v) (issues[x.key] = issues[x.key] || []).push(`${url.replace(BASE, "")} x${x.n} ${x.where}`);
      }
      await page.close();
    }
  }
  console.log(`Pages crawled: ${seen.size}`);
  console.log(`Broken links: ${broken.length ? "\n  " + broken.join("\n  ") : "none"}`);
  console.log(`Errors: ${errors.length ? "\n  " + errors.join("\n  ") : "none"}`);
  const keys = Object.keys(issues);
  console.log(`Accessibility: ${keys.length ? "" : "no violations"}`);
  for (const k of keys) console.log(`  ${k} on ${issues[k].length} pages, e.g. ${issues[k][0]}`);
  await browser.close();
  process.exit(broken.length || errors.length || keys.length ? 1 : 0);
})();
