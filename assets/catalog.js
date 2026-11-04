// 64型图鉴: filter by temperament / interaction mode, search, and preview on hover or focus.
// Every cell is a real link to its type page, so the page works without this script.
(function () {
  const D = window.JUNGUS_DATA;
  const cells = [...document.querySelectorAll(".tcell")];
  const detail = document.getElementById("detail");
  const count = document.getElementById("result-count");
  const search = document.getElementById("type-search");
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const tOf = c => D.temperaments.find(x => x.code === c.slice(0, 3));
  const mOf = c => D.modes.find(x => x.code === c.slice(3));

  const q = new URLSearchParams(location.search);
  const state = { t: q.get("t") || "", m: q.get("m") || "", text: q.get("q") || "" };
  search.value = state.text;

  function preview(code) {
    const d = D.types[code], t = tOf(code), m = mOf(code);
    detail.innerHTML = `<div class="detail-in fam-${t.fam}"><p class="code">${code}</p>
      <div><h3>${esc(d.title)}</h3><p class="dsub">${esc(d.subtitle)}</p></div>
      <div class="tags">${d.tags.map(x => `<span class="tag">${esc(x)}</span>`).join("")}</div>
      <div class="row"><span class="k">组成</span><p>${t.code} ${t.name} × ${m.code} ${m.name}</p></div>
      <div class="row"><span class="k">代表人物</span><p>${esc(d.people)}</p></div>
      <a class="btn btn-primary" href="types/${code}.html">查看 ${code} 类型页</a></div>`;
  }

  function matches(code) {
    if (state.t && !code.startsWith(state.t)) return false;
    if (state.m && !code.endsWith(state.m)) return false;
    const s = state.text.trim().toUpperCase();
    if (!s) return true;
    const d = D.types[code];
    const hay = [code, d.title, d.subtitle, tOf(code).name, mOf(code).name, ...d.tags].join(" ").toUpperCase();
    return hay.includes(s);
  }

  function update() {
    let n = 0, first = null;
    cells.forEach(c => {
      const ok = matches(c.dataset.code);
      c.classList.toggle("dim", !ok);
      c.tabIndex = ok ? 0 : -1;
      if (ok) { n++; first = first || c.dataset.code; }
    });
    count.textContent = n === 64 ? "共 64 型" : n ? `找到 ${n} 型` : "没有找到匹配的类型，换个关键词试试";
    document.querySelectorAll(".fchip").forEach(b => {
      b.setAttribute("aria-pressed", String((b.dataset.kind === "t" ? state.t : state.m) === b.dataset.code));
    });
    if (first && n < 64) preview(first);
    const p = new URLSearchParams();
    if (state.t) p.set("t", state.t);
    if (state.m) p.set("m", state.m);
    if (state.text) p.set("q", state.text);
    history.replaceState(null, "", location.pathname + (p.toString() ? "?" + p : "") + location.hash);
  }

  document.querySelector(".filters").addEventListener("click", ev => {
    const b = ev.target.closest(".fchip");
    if (!b) return;
    state[b.dataset.kind] = b.dataset.code;
    update();
  });
  search.addEventListener("input", () => { state.text = search.value; update(); });
  cells.forEach(c => {
    c.addEventListener("mouseenter", () => preview(c.dataset.code));
    c.addEventListener("focus", () => preview(c.dataset.code));
  });
  update();
})();
