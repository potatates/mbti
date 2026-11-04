// 我的结果: render the saved results for this device, plus privacy controls.
(function () {
  const S = window.JUNGUS_STORE, D = window.JUNGUS_DATA;
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const fmt = iso => { const d = new Date(iso); return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`; };
  const label = v => (v === "pro" ? "专业版" : "标准版");

  function render() {
    const all = S.all().sort((a, b) => b.completedAt.localeCompare(a.completedAt));
    $("empty").hidden = all.length > 0;
    $("filled").hidden = all.length === 0;
    if (!all.length) return;

    const pro = all.filter(r => r.version === "pro"), std = all.filter(r => r.version === "std");
    $("stats").innerHTML = [["全部结果", all.length], ["专业版", pro.length], ["标准版", std.length]]
      .map(([l, v]) => `<div class="stat"><span class="v">${v}</span><span class="l">${l}</span></div>`).join("");

    $("list").innerHTML = all.map(r => {
      const d = r.version === "pro" ? D.types[r.code] : null;
      return `<li class="result-row" data-v="${r.version}">
        <span class="badge-type">${esc(r.code)}</span>
        <div><b>${label(r.version)}${d ? ` · ${esc(d.title)}` : " · 八维功能倾向"}</b><div class="meta">${fmt(r.completedAt)} 完成</div></div>
        <div class="acts">${d ? `<a class="text-link" href="types/${esc(r.code)}.html">阅读类型页 <span aria-hidden="true">→</span></a>` : ""}</div>
      </li>`;
    }).join("");

    if (pro.length && std.length) {
      const a = std[0].code, b = pro[0].code.slice(0, 4);
      const same = [...a].filter((ch, i) => ch === b[i]).length;
      const mark = (s, o) => [...s].map((ch, i) => (ch === o[i] ? ch : `<mark>${ch}</mark>`)).join("");
      $("compare").innerHTML = `<div class="compare-box">
          <div class="side"><span class="l">标准版 · ${fmt(std[0].completedAt)}</span><span class="v">${mark(a, b)}</span></div>
          <div class="eq">${same} / 4<br>字母相同</div>
          <div class="side"><span class="l">专业版 · ${fmt(pro[0].completedAt)}</span><span class="v">${mark(b, a)}<span class="rest">${esc(pro[0].code.slice(4))}</span></span></div>
        </div>
        <p>${same === 4 ? "两个版本的前四个字母一致。" : "两次结果不同，不等于某一次测错了，也不能直接证明人格发生了确定变化。"}</p>`;
    } else {
      $("compare").innerHTML = `<div class="compare-empty"><p>至少需要一份标准版结果和一份专业版结果才能比较。</p><a class="text-link" href="tests.html">去做${std.length ? "专业版" : "标准版"} <span aria-hidden="true">→</span></a></div>`;
    }

    $("timeline").innerHTML = all.map(r => `<li><time datetime="${r.completedAt}">${fmt(r.completedAt)}</time><div><b>${label(r.version)} · ${esc(r.code)}</b></div></li>`).join("");
  }

  // Version filter
  document.querySelector(".seg").addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    document.querySelectorAll(".seg button").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
    document.querySelectorAll(".result-row").forEach(r => { r.hidden = b.dataset.f !== "all" && r.dataset.v !== b.dataset.f; });
  });

  // Research toggle
  const rt = $("research");
  rt.setAttribute("aria-checked", String(S.research.get()));
  rt.addEventListener("click", () => {
    const on = rt.getAttribute("aria-checked") !== "true";
    rt.setAttribute("aria-checked", String(on));
    if (!S.demo) S.research.set(on);
    say(on ? "已开启匿名研究分析。" : "已关闭匿名研究分析，“我的结果”不受影响。");
  });

  // Export
  $("export").addEventListener("click", () => {
    const data = { exportedAt: new Date().toISOString(), device: "this-browser", results: S.all() };
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: "jungus-results.json" });
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    say(S.all().length ? "已导出留存摘要。" : "本设备还没有结果，已导出一份空摘要。");
  });

  // Clear, with an in-page confirmation step
  const box = $("clear-box"), clearBtn = $("clear");
  clearBtn.addEventListener("click", () => {
    if (box.classList.contains("confirming")) return;
    box.classList.add("confirming");
    const c = document.createElement("div");
    c.className = "confirm";
    c.innerHTML = `<span>确定清除本设备的 ${S.all().length} 份结果？</span><button type="button" class="btn btn-danger btn-sm" data-yes>确定清除</button><button type="button" class="btn btn-ghost btn-sm" data-no>取消</button>`;
    box.appendChild(c);
    c.querySelector("[data-no]").focus();
    c.addEventListener("click", ev => {
      if (ev.target.matches("[data-yes]")) {
        if (S.demo) say("示例模式下不会清除任何数据。");
        else { S.clear(); say("已清除本设备结果列表。"); render(); }
      }
      if (ev.target.matches("[data-yes],[data-no]")) { c.remove(); box.classList.remove("confirming"); clearBtn.focus(); }
    });
  });

  function say(msg) { $("privacy-msg").textContent = msg; }
  render();
})();
