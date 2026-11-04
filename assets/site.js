// Shared behavior for every page: theme, status banner, results store, demo mode.
(function () {
  const ls = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
    del(k) { try { localStorage.removeItem(k); } catch (e) {} }
  };
  const ss = {
    get(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} },
    del(k) { try { sessionStorage.removeItem(k); } catch (e) {} }
  };

  /* ---------- Theme: 自动 / 日间 / 夜间 ---------- */
  const root = document.documentElement;
  const themeBtns = document.querySelectorAll("[data-theme-set]");
  function applyTheme(t) {
    if (t === "light" || t === "dark") { root.dataset.theme = t; ls.set("jungus.theme", t); }
    else { delete root.dataset.theme; ls.del("jungus.theme"); t = "auto"; }
    themeBtns.forEach(b => b.setAttribute("aria-pressed", String(b.dataset.themeSet === t)));
  }
  themeBtns.forEach(b => b.addEventListener("click", () => applyTheme(b.dataset.themeSet)));
  applyTheme(ls.get("jungus.theme") || "auto");

  /* ---------- Status banner: shown until dismissed ---------- */
  const BANNER_ID = "2026-11-ai-reading";
  const banner = document.getElementById("banner");
  if (banner && ls.get("jungus.banner") !== BANNER_ID) banner.hidden = false;
  banner?.querySelector(".banner-x").addEventListener("click", () => { banner.hidden = true; ls.set("jungus.banner", BANNER_ID); });

  /* ---------- Demo mode (?demo) shows sample results without saving them ---------- */
  const q = new URLSearchParams(location.search);
  if (q.get("demo") === "off") ss.del("jungus.demo");
  else if (q.has("demo")) ss.set("jungus.demo", "1");
  const demo = ss.get("jungus.demo") === "1";
  if (q.has("demo")) history.replaceState(null, "", location.pathname + location.hash);
  if (demo) document.getElementById("demo-bar").hidden = false;

  const SAMPLE = [
    { id: "demo-pro", version: "pro", code: "INTPOA", completedAt: "2026-11-02T20:14:00+08:00" },
    { id: "demo-std", version: "std", code: "INTJ", completedAt: "2026-10-12T21:40:00+08:00" }
  ];

  /* ---------- Results store: this device and this browser only ---------- */
  const KEY = "jungus.results";
  const store = {
    demo,
    all() {
      if (demo) return SAMPLE.slice();
      try { const v = JSON.parse(ls.get(KEY) || "[]"); return Array.isArray(v) ? v : []; } catch (e) { return []; }
    },
    clear() { if (!demo) ls.del(KEY); },
    latest(version) {
      return this.all().filter(r => !version || r.version === version)
        .sort((a, b) => b.completedAt.localeCompare(a.completedAt))[0] || null;
    },
    research: {
      get() { return ls.get("jungus.research") !== "off"; },
      set(on) { ls.set("jungus.research", on ? "on" : "off"); }
    }
  };
  window.JUNGUS_STORE = store;

  // Header count and page-level state.
  const n = store.all().length;
  document.body.classList.toggle("has-results", n > 0);
  const count = document.querySelector(".results-link .count");
  if (count && n > 0) { count.textContent = n; count.hidden = false; count.setAttribute("aria-label", n + " 份结果"); }

  // Returning-visitor strip on the homepage.
  const strip = document.getElementById("returning");
  const pro = store.latest("pro");
  const last = store.latest();
  if (strip && last) {
    strip.hidden = false;
    strip.querySelector("[data-code]").textContent = last.code;
    strip.querySelector("[data-meta]").textContent =
      `本设备保存了 ${n} 份结果 · 最近一次：${last.version === "pro" ? "专业版" : "标准版"}`;
    const typeLink = strip.querySelector("[data-type-link]");
    if (pro) { typeLink.href = `types/${pro.code}.html`; typeLink.querySelector("span").textContent = pro.code; }
    else typeLink.hidden = true;
  }
  // "This is your result" chip on a type page.
  const mine = document.querySelector(".mine-chip");
  if (mine && pro && pro.code === document.body.dataset.code) mine.hidden = false;
})();
