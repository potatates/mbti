// Shared header, footer, status banner and mockup controls for every page.
// Each page sets <body data-page="home|tests|types|theory|results|type">.
(function () {
  const page = document.body.dataset.page || "";
  const cur = p => (p === page ? ' aria-current="page"' : "");
  const logo = '<span class="logo-mark" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span><b>荣格斯</b><small>JUNGUS</small></span>';

  const banner = `
  <div class="banner" id="banner" role="status">
    <div class="container">
      <p><b>服务通知</b>　专业版智能解读已陆续恢复，标准版智能解读将尽快恢复。</p>
      <button type="button" aria-label="关闭通知" id="banner-x">×</button>
    </div>
  </div>`;

  const header = `
  <header class="site">
    <div class="container">
      <a class="logo" href="index.html" aria-label="荣格斯 首页">${logo}</a>
      <nav class="primary" aria-label="主导航">
        <a href="tests.html"${cur("tests")}>测试</a>
        <a href="types.html"${cur("types") || cur("type")}>64型图鉴</a>
        <a href="theory.html"${cur("theory")}>理论</a>
      </nav>
      <div class="header-actions">
        <a class="results-link" href="results.html"${cur("results")}><span class="label">我的结果</span><span class="count">2</span></a>
        <a class="btn btn-primary btn-sm" href="tests.html">开始测试</a>
      </div>
    </div>
  </header>`;

  const footer = `
  <footer>
    <div class="container">
      <div class="foot-grid">
        <div class="brand-col">
          <a class="logo" href="index.html">${logo}</a>
          <p style="margin-top:14px;max-width:22em">心理测评个体化时代。让人格理解成为更稳定、可复查、可持续迭代的测量过程。</p>
        </div>
        <div><h4>测试</h4><ul><li><a href="tests.html#standard">标准版</a></li><li><a href="tests.html#pro">专业版</a></li><li><a href="tests.html#more">更多测试</a></li></ul></div>
        <div><h4>探索</h4><ul><li><a href="types.html">64型图鉴</a></li><li><a href="theory.html#function">功能模型</a></li><li><a href="theory.html#type">类型模型</a></li></ul></div>
        <div><h4>我的结果</h4><ul><li><a href="results.html">查看我的结果</a></li><li><a href="results.html#faq">结果保存说明</a></li></ul></div>
        <div><h4><a href="about.html#contact">联系我们</a></h4><ul><li>QQ群 <span class="mono">852633727</span></li><li>微信公众号 Jungus荣格斯</li><li><a href="https://www.zhihu.com/people/jungusrong-ge-si">知乎</a></li><li><a href="https://www.jungus.cn/messageboard">留言板</a></li></ul></div>
      </div>
      <div class="foot-bottom">
        <span><a href="about.html">关于荣格斯</a> · <a href="https://www.jungus.cn/legal.html">版权与品牌声明</a> · 辽ICP备2026012405号-1</span>
        <span class="theme-switch" aria-label="显示模式"><span class="on">自动</span><span>日间</span><span>夜间</span></span>
      </div>
    </div>
  </footer>`;

  const ctl = `
  <div class="mock-ctl" role="group" aria-label="Mockup state">
    <span class="lbl">Mockup</span>
    <button type="button" data-state="new">新访客</button>
    <button type="button" data-state="returning">回访用户</button>
  </div>`;

  document.getElementById("site-header").outerHTML = banner + header;
  document.getElementById("site-footer").outerHTML = footer + ctl;

  // Banner dismissal is remembered for the session.
  const store = {
    get(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }
  };
  const b = document.getElementById("banner");
  if (store.get("bannerClosed")) b.hidden = true;
  document.getElementById("banner-x").onclick = () => { b.hidden = true; store.set("bannerClosed", "1"); };

  // Visitor state carries across pages so reviewers can walk the whole flow.
  const btns = document.querySelectorAll(".mock-ctl button");
  function setState(s) {
    document.body.classList.toggle("returning", s === "returning");
    btns.forEach(x => x.setAttribute("aria-pressed", String(x.dataset.state === s)));
    store.set("visitor", s);
    document.dispatchEvent(new CustomEvent("visitorchange", { detail: s }));
  }
  btns.forEach(x => (x.onclick = () => setState(x.dataset.state)));
  setState(location.hash === "#returning" ? "returning" : store.get("visitor") || "new");
})();
