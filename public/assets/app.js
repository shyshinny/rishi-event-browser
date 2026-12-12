/* 日十活動資料庫：前台（唯讀） */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const app = $("#app");
  const LINE_OA = "@077hqexl"; // 日十 LINE 官方帳號
  const state = { db: null, tab: "all", types: new Set(), goal: "", q: "" };

  const TABS = [
    { id: "all", name: "全部" },
    { id: "featured", name: "⭐ 推薦活動", fn: (e) => e.featured || e.types.includes("推薦") },
    { id: "daily", name: "常駐活動", fn: (e) => e.status === "可日常運用活動" },
    { id: "history", name: "歷史文宣", fn: (e) => e.status === "歷史文宣(可參考)" },
  ];

  const badgeClass = (s) =>
    s === "總部活動-進行中" ? "b-live" : s === "可日常運用活動" ? "b-daily" : s === "總部活動-籌備中" ? "b-prep" : "";
  const statusName = (s) => (s === "歷史文宣(可參考)" ? "歷史文宣" : s === "可日常運用活動" ? "常駐可用" : s);

  async function load() {
    state.db = await (await fetch("/data.json", { cache: "no-cache" })).json();
    state.db.events.sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")) || (a.order ?? 0) - (b.order ?? 0));
    route();
  }

  /* ---------- 列表 ---------- */
  function filtered() {
    const tab = TABS.find((t) => t.id === state.tab);
    const q = state.q.trim().toLowerCase();
    return state.db.events.filter((e) => {
      if (tab.fn && !tab.fn(e)) return false;
      if (state.goal && !(e.goals || []).includes(state.goal)) return false;
      for (const t of state.types) if (!e.types.includes(t)) return false;
      if (q) {
        const hay = [e.title, e.summary, e.audience, e.steps, e.notes, ...(e.types || []), ...(e.goals || [])].join(" ").toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function cardHTML(e) {
    const img = e.images?.[0]?.url;
    return `<a class="card" href="?e=${encodeURIComponent(e.id)}" data-id="${esc(e.id)}">
      <div class="thumb">${img ? `<img loading="lazy" src="${esc(img)}" alt="${esc(e.title)}">` : `<div class="ph">${esc(e.title)}<small>尚無預覽圖</small></div>`}
        ${e.featured ? `<span class="star">推薦</span>` : ""}
        ${e.images?.length > 1 ? `<span class="nimg">${e.images.length} 張</span>` : ""}
      </div>
      <div class="cbody">
        <h3 class="ctitle">${esc(e.title)}</h3>
        <span class="badge ${badgeClass(e.status)}">${esc(statusName(e.status))}</span>
        <div class="tags">${(e.types || []).slice(0, 4).map((t) => `<span class="tag">${esc(t)}</span>`).join("")}</div>
      </div></a>`;
  }

  function renderList() {
    document.title = "日十活動資料庫｜加盟主活動參考";
    const db = state.db;
    const list = filtered();
    const active = state.types.size || state.goal || state.q;
    app.innerHTML = `
      <nav class="tabs">${TABS.map((t) => `<button class="tab ${t.id === state.tab ? "on" : ""}" data-tab="${t.id}">${t.name}</button>`).join("")}</nav>
      <div class="label">我想要…</div>
      <div class="chips">${db.goals.map((g) => `<button class="chip ${state.goal === g ? "on" : ""}" data-goal="${esc(g)}">${esc(g)}</button>`).join("")}</div>
      <div class="label">活動類別</div>
      <div class="chips">${db.types.map((t) => `<button class="chip ${state.types.has(t) ? "on" : ""}" data-type="${esc(t)}">${esc(t)}</button>`).join("")}</div>
      <div class="count"><span>共 ${list.length} 個活動</span>${active ? `<button class="linkbtn" data-clear>清除篩選</button>` : ""}</div>
      ${list.length ? `<div class="grid">${list.map(cardHTML).join("")}</div>` : `<div class="empty">找不到符合的活動，試試其他篩選條件</div>`}
      <div class="foot">日十餐飲國際有限公司 行銷處</div>`;
  }

  /* ---------- 詳細頁 ---------- */
  const lines = (s) => String(s || "").split(/\n+/).map((x) => x.replace(/^\s*(\d+[.、)]|[-•・])\s*/, "").trim()).filter(Boolean);

  function renderDetail(id) {
    const e = state.db.events.find((x) => x.id === id);
    if (!e) { history.replaceState(null, "", "/"); return renderList(); }
    document.title = `${e.title}｜日十活動資料庫`;
    const catalog = state.db.catalog;
    const mats = (e.materials || []).map((n) => catalog.find((c) => c.name === n) || { name: n, price: 0 });
    const steps = lines(e.steps);
    const sec = (title, body) => (body ? `<section class="sec"><h2>${title}</h2>${body}</section>` : "");
    const para = (s) => (s ? `<p>${esc(s)}</p>` : "");

    app.innerHTML = `<div class="detail">
      <button class="back" data-back>‹ 返回活動列表</button>
      ${e.images?.length ? `<div class="gallery">${e.images.map((im) => `<figure class="gitem"><img src="${esc(im.url)}" alt="${esc(im.caption || e.title)}" data-zoom>${im.caption ? `<figcaption>${esc(im.caption)}</figcaption>` : ""}</figure>`).join("")}</div>` : ""}
      <h1 class="dtitle">${esc(e.title)}</h1>
      <div class="meta"><span class="badge ${badgeClass(e.status)}">${esc(statusName(e.status))}</span>
        ${(e.types || []).map((t) => `<span class="tag">${esc(t)}</span>`).join("")}
        ${e.date ? `<span class="tag">📅 ${esc(e.date)}${e.dateEnd ? " ~ " + esc(e.dateEnd) : ""}</span>` : ""}
        ${e.period ? `<span class="tag">⏰ ${esc(e.period)}</span>` : ""}</div>
      ${sec("活動說明", para(e.summary) || `<p style="color:var(--mute)">尚無說明</p>`)}
      ${sec("適合目標客群", para(e.audience))}
      ${sec("執行做法", steps.length > 1 ? `<ol class="steps">${steps.map((s) => `<li>${esc(s)}</li>`).join("")}</ol>` : para(e.steps))}
      ${sec("文宣選擇與報價", mats.length ? `
        <div id="mats">${mats.map((m, i) => `<div class="mat" data-i="${i}">
          <label><input type="checkbox"><span>${esc(m.name)}</span></label>
          <span class="price">$${m.price}</span>
          <div class="qty"><button data-q="-1">−</button><span>1</span><button data-q="1">＋</button></div></div>`).join("")}</div>
        <div class="total"><span>預估文宣費用</span><b id="total"></b></div>
        <div class="hint">勾選需要的文宣與數量，金額僅供參考，實際以總部報價為準。</div>` : `<p style="color:var(--mute)">此活動無需印製文宣，或請洽總部行銷處。</p>`)}
      ${sec("備註", para(e.notes))}
      ${e.contact ? sec("聯繫窗口", para(e.contact)) : ""}
    </div>
    <div class="bar"><div class="wrap">
      <button class="btn btn-ghost" data-copy>複製連結</button>
      <a class="btn btn-line" data-line target="_blank" rel="noopener">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M12 3C6.5 3 2 6.6 2 11c0 3.9 3.5 7.2 8.3 7.9.3.1.8.2.9.5.1.3.1.7 0 1l-.1.9c0 .3-.2 1 .9.5s5.9-3.5 8-6c1.5-1.6 2-3.2 2-4.8C22 6.6 17.5 3 12 3z"/></svg>
        傳到日十 LINE</a>
    </div></div>`;

    const qtys = mats.map(() => 1), on = mats.map(() => false);
    const upd = () => {
      const t = mats.reduce((s, m, i) => s + (on[i] ? m.price * qtys[i] : 0), 0);
      const tot = $("#total"); if (tot) tot.textContent = "$" + t.toLocaleString();
      const pick = mats.map((m, i) => (on[i] ? `・${m.name} x${qtys[i]}` : "")).filter(Boolean);
      const text = `【加盟主活動詢問】${e.title}\n${pick.length ? "文宣：\n" + pick.join("\n") + `\n預估 $${t.toLocaleString()}\n` : ""}${location.origin}/?e=${encodeURIComponent(e.id)}`;
      $("[data-line]").href = "https://line.me/R/oaMessage/" + encodeURIComponent(LINE_OA) + "/?" + encodeURIComponent(text);
    };
    $("#mats")?.addEventListener("click", (ev) => {
      const row = ev.target.closest(".mat"); if (!row) return;
      const i = +row.dataset.i;
      if (ev.target.matches("input")) on[i] = ev.target.checked;
      const b = ev.target.closest("[data-q]");
      if (b) { qtys[i] = Math.max(1, qtys[i] + +b.dataset.q); row.querySelector(".qty span").textContent = qtys[i]; }
      upd();
    });
    upd();
    window.scrollTo(0, 0);
  }

  /* ---------- 路由與事件 ---------- */
  function route() {
    const id = new URLSearchParams(location.search).get("e");
    id ? renderDetail(id) : renderList();
  }
  function go(url) { history.pushState(null, "", url); route(); }
  window.addEventListener("popstate", route);

  const toast = (m) => { const t = $("#toast"); t.textContent = m; t.classList.add("show"); setTimeout(() => t.classList.remove("show"), 1600); };

  document.addEventListener("click", (ev) => {
    const t = ev.target;
    const card = t.closest(".card");
    if (card) { ev.preventDefault(); state.scroll = scrollY; return go("?e=" + encodeURIComponent(card.dataset.id)); }
    if (t.closest("[data-home]")) { ev.preventDefault(); state.tab = "all"; state.types.clear(); state.goal = ""; return go("/"); }
    if (t.closest("[data-back]")) { if (history.length > 1 && state.scroll != null) { history.back(); setTimeout(() => scrollTo(0, state.scroll), 30); } else go("/"); return; }
    const tab = t.closest("[data-tab]"); if (tab) { state.tab = tab.dataset.tab; return renderList(); }
    const g = t.closest("[data-goal]"); if (g) { state.goal = state.goal === g.dataset.goal ? "" : g.dataset.goal; return renderList(); }
    const ty = t.closest("[data-type]"); if (ty) { const v = ty.dataset.type; state.types.has(v) ? state.types.delete(v) : state.types.add(v); return renderList(); }
    if (t.closest("[data-clear]")) { state.types.clear(); state.goal = ""; state.q = ""; $("#q").value = ""; return renderList(); }
    if (t.closest("[data-copy]")) { navigator.clipboard?.writeText(location.href).then(() => toast("已複製連結")); return; }
    if (t.matches("[data-zoom]")) { const lb = $("#lb"); lb.querySelector("img").src = t.src; lb.classList.add("show"); return; }
    if (t.closest("#lb")) $("#lb").classList.remove("show");
  });
  $("#q").addEventListener("input", (ev) => {
    state.q = ev.target.value;
    if (new URLSearchParams(location.search).get("e")) history.pushState(null, "", "/");
    renderList();
  });

  load();
})();
