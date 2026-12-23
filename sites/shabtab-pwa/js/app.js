/* ============================================================
   شب‌تاب — هستهٔ برنامه: وضعیت، مسیریاب، نماها و موتورهای سرگرمی
   ============================================================ */
"use strict";

const App = (() => {

  const KEY = "shabtab-demo-state-v1";
  const $ = s => document.querySelector(s);
  const mainEl = document.getElementById("main-view");

  /* ---------- وضعیت پایدار (localStorage) ---------- */
  function defaults() {
    return {
      v: 1,
      theme: "auto", accent: "violet", lang: "fa",
      user: null, onboarded: false,
      likes: {}, saves: {}, follows: {},
      extraPosts: [], commentsAdded: {}, msgsAdded: {}, extraChats: [],
      chatsRead: {}, notifRead: {}, notifsCleared: false,
      best: {}, seen: {}, demoToasted: false
    };
  }
  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) return Object.assign(defaults(), JSON.parse(raw) || {});
    } catch (e) { /* حافظهٔ ناسازگار — شروع تازه */ }
    return defaults();
  }
  const st = load();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { /* noop */ } };

  /* ---------- ابزارهای داده ---------- */
  const t = k => (Data.i18n[st.lang] && Data.i18n[st.lang][k]) ?? Data.i18n.fa[k] ?? k;
  const userById = id => (id === "me" ? st.user : Data.users.find(u => u.id === id) || null);
  const allPosts = () => Data.posts.concat(st.extraPosts).sort((a, b) => a.ts - b.ts);
  const userPosts = uid => allPosts().filter(p => p.uid === uid);
  const allChats = () => Data.chats.concat(st.extraChats || []);
  const chatById = cid => allChats().find(c => c.id === cid);
  const chatMessages = chat => (chat.msgs.concat(st.msgsAdded[chat.id] || [])).sort((a, b) => b.ts - a.ts);
  const likeCount = pid => {
    const p = allPosts().find(x => x.id === pid);
    return (p ? p.likes : 0) + (st.likes[pid] ? 1 : 0);
  };
  const catInfo = cid => Data.cats.find(c => c.id === cid) || Data.cats[0];

  /* ---------- تم، رنگ تأکیدی و زبان ---------- */
  const mqLight = window.matchMedia("(prefers-color-scheme: light)");
  const mqStandalone = window.matchMedia("(display-mode: standalone)");
  function effectiveTheme() {
    return st.theme === "auto" ? (mqLight.matches ? "light" : "dark") : st.theme;
  }
  function applyTheme() {
    const th = effectiveTheme();
    document.documentElement.dataset.theme = th;
    const meta = document.getElementById("meta-theme");
    if (meta) meta.setAttribute("content", th === "light" ? "#f2f3fa" : "#0b0d14");
  }
  function applyAccent() { document.documentElement.dataset.accent = st.accent || "violet"; }
  function applyLang() {
    document.documentElement.lang = st.lang;
    document.documentElement.dir = st.lang === "fa" ? "rtl" : "ltr";
  }
  function updateThemeIcon() {
    const th = effectiveTheme();
    const elb = document.getElementById("tb-theme");
    if (elb) elb.innerHTML = UI.icon(th === "dark" ? "sun" : "moon");
    document.querySelectorAll('[data-action="set-theme"]').forEach(b => b.classList.toggle("on", b.dataset.v === st.theme));
  }

  /* ---------- پوسته (نوار کناری، نوار بالا، ناوبری پایین) ---------- */
  function buildChrome() {
    const nav = [
      { route: "feed", href: "#/", label: t("nav_home"), icon: "home" },
      { route: "explore", href: "#/explore", label: t("nav_explore"), icon: "compass" },
      { route: "chat", href: "#/chat", label: t("nav_chat"), icon: "chat", badge: "chat" },
      { route: "notifs", href: "#/notifs", label: t("nav_notifs"), icon: "bell", badge: "notif" },
      { route: "profile", href: "#/profile", label: t("nav_profile"), icon: "user" },
      { route: "settings", href: "#/settings", label: t("nav_settings"), icon: "sliders" }
    ];
    const link = n => `<a href="${n.href}" data-route="${n.route}">${UI.icon(n.icon)}<span>${UI.esc(n.label)}</span>`
      + (n.badge ? `<span class="navbadge hidden" data-badge="${n.badge}"></span>` : "") + `</a>`;
    const sb = document.getElementById("sidebar");
    sb.innerHTML = `
      <div class="brand"><span class="logo">${Art.logo()}</span><div><b>${UI.esc(t("brand"))}</b><small>${UI.esc(t("tagline"))}</small></div></div>
      <span class="demo-pill">${UI.icon("sparkle")}${UI.esc(t("demo_badge"))}</span>
      <nav class="snav" aria-label="${UI.esc(t("nav_settings"))}">${nav.slice(0, 5).map(link).join("")}${link(nav[5])}</nav>
      <div class="sinstall"><div class="card">
        <b style="font-size:13.5px">${UI.esc(t("act_install"))}</b>
        <p>${UI.esc(t("demo_note"))}</p>
        <button type="button" class="btn btn-primary btn-sm" data-action="install">${UI.icon("download")}<span>${UI.esc(t("act_install"))}</span></button>
      </div></div>
      <div class="sver">شب‌تاب ۱٫۰ · نسخهٔ نمایشی آفلاین</div>`;

    const tb = document.getElementById("topbar");
    tb.innerHTML = `
      <div class="mbrand"><span class="logo">${Art.logo()}</span></div>
      <h1 id="page-title"></h1>
      <span class="demo-pill">${UI.esc(t("demo_badge"))}</span>
      <div class="tactions">
        <button type="button" class="iconbtn" id="tb-theme" data-action="toggle-theme" aria-label="${UI.esc(t("lbl_theme"))}">${UI.icon("moon")}</button>
        <button type="button" class="iconbtn" id="tb-install" data-action="install" aria-label="${UI.esc(t("act_install"))}">${UI.icon("download")}</button>
      </div>`;

    document.getElementById("bottomnav").innerHTML = nav.slice(0, 5).map(link).join("");
  }

  function updateBadges() {
    const chatN = allChats().filter(c => c.unread && !st.chatsRead[c.id]).length;
    const notifN = st.notifsCleared ? 0 : Data.notifs.filter(n => !n.read && !st.notifRead[n.id]).length;
    document.querySelectorAll('[data-badge="chat"]').forEach(el => {
      el.textContent = UI.faNum(chatN);
      el.classList.toggle("hidden", chatN === 0);
    });
    document.querySelectorAll('[data-badge="notif"]').forEach(el => {
      el.textContent = UI.faNum(notifN);
      el.classList.toggle("hidden", notifN === 0);
    });
  }

  function updateChrome(name) {
    document.querySelectorAll("[data-route]").forEach(a => {
      const on = a.dataset.route === name || (name === "chat" && a.dataset.route === "chat");
      a.classList.toggle("active", on);
      if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
    const titleEl = document.getElementById("page-title");
    if (titleEl) titleEl.textContent = t("title_" + name) || t("brand");
    document.getElementById("tb-install").classList.toggle("hidden", mqStandalone.matches);
    document.querySelector(".topbar .demo-pill").classList.toggle("hidden", name === "login");
    updateThemeIcon();
    updateBadges();
    updateInstallStatus();
  }

  /* ---------- مسیریاب ---------- */
  let renderToken = 0;
  function go(h) { if (location.hash === h) render(); else location.hash = h; }
  function paint(html, bind) {
    mainEl.innerHTML = `<div class="page">${html}</div>`;
    mainEl.scrollTop = 0;
    if (typeof bind === "function") bind();
  }
  function withSkeleton(key, build, bind) {
    if (!st.seen[key]) {
      st.seen[key] = true; save();
      const token = renderToken;
      mainEl.innerHTML = `<div class="page">${UI.skeleton(key)}</div>`;
      setTimeout(() => { if (token === renderToken) paint(build(), bind); }, 480);
    } else paint(build(), bind);
  }

  function render() {
    const seg = location.hash.replace(/^#/, "").split("/").filter(Boolean);
    const name = seg[0] || "feed";
    if (!st.user && name !== "login") { location.replace("#/login"); return; }
    if (st.user && name === "login") { location.replace("#/"); return; }
    renderToken++;
    updateChrome(name);
    switch (name) {
      case "feed": viewFeed(); break;
      case "explore": viewExplore(); break;
      case "chat": if (seg[1]) viewChatDetail(seg[1]); else viewChatList(); break;
      case "notifs": viewNotifications(); break;
      case "profile": viewProfile(seg[1]); break;
      case "settings": viewSettings(); break;
      case "login": viewLogin(); break;
      default: go("/"); break;
    }
  }

  /* ---------- نمای خانه / فید ---------- */
  function viewFeed() {
    const posts = allPosts();
    const sugg = Data.users.filter(u => !st.follows[u.id]).slice(0, 4);
    const trendChips = Data.trending.map(x =>
      `<button type="button" class="chip" data-action="trend" data-q="${UI.esc(x)}">#${UI.esc(x)}</button>`).join("");
    const suggHtml = sugg.length ? `
      <section class="sugg card">
        <div class="sugg-head"><b>${UI.esc(t("lbl_suggested"))}</b></div>
        <div class="sugg-row">${sugg.map(u => UI.userRow(u, false)).join("")}</div>
      </section>` : "";
    const html = `
      <section class="trend card">
        <div class="tlabel">${UI.icon("trending")}<span>${UI.esc(t("lbl_trending"))}</span></div>
        <div class="chips scroll">${trendChips}</div>
      </section>
      ${suggHtml}
      ${posts.map(p => UI.postCard(p, userById(p.uid))).join("")}
      <button type="button" class="fab" data-action="new-post" aria-label="${UI.esc(t("act_new_post"))}">${UI.icon("plus")}</button>`;
    withSkeleton("feed", () => html);
  }

  /* ---------- نمای کشف ---------- */
  let pendingQ = "";
  let exploreCat = "all";
  function exploreGrid(cat, q) {
    q = (q || "").trim();
    const ci = catInfo(cat);
    const items = Data.explore.filter(it =>
      (cat === "all" || it.type === cat) &&
      (!q || it.title.includes(q) || it.meta.includes(q) || ci.label.includes(q)));
    if (!items.length) {
      return `<div class="no-result">${UI.emptyState({ kind: "search", title: t("empty_search_t"), desc: t("empty_search_d") })}</div>`;
    }
    return items.map(it => UI.exploreCard(it, ci.label, ci.icon || "sparkle")).join("");
  }
  function viewExplore() {
    const q0 = pendingQ; pendingQ = "";
    const catChips = Data.cats.map(c =>
      `<button type="button" class="chip${c.id === exploreCat ? " on" : ""}" data-action="cat" data-cat="${c.id}">${c.icon ? UI.icon(c.icon) : ""}${UI.esc(c.label)}</button>`).join("");
    const html = `
      <div class="explore-head">
        <div class="searchbar">${UI.icon("search")}<input id="explore-q" type="search" placeholder="${UI.esc(t("ph_search"))}" value="${UI.esc(q0)}" aria-label="${UI.esc(t("ph_search"))}"></div>
        <div class="chips" id="explore-cats">${catChips}</div>
      </div>
      <div class="egrid" id="egrid">${exploreGrid(exploreCat, q0)}</div>`;
    const bind = () => {
      const inp = document.getElementById("explore-q");
      if (!inp) return;
      inp.addEventListener("input", () => {
        const grid = document.getElementById("egrid");
        if (grid) grid.innerHTML = exploreGrid(exploreCat, inp.value);
      });
    };
    withSkeleton("explore", () => html, bind);
  }

  /* ---------- نمای گفتگوها ---------- */
  function msgHTML(m) {
    return `<div class="msg ${m.from === "me" ? "me" : "them"}">
      <div class="bubble">${UI.esc(m.text)}</div>
      <div class="mt">${UI.faTime(m.ts)}</div>
    </div>`;
  }
  function viewChatList() {
    const rows = allChats().map(c => UI.chatRow(c, userById(c.uid))).join("");
    withSkeleton("chat", () => `<div class="chatlist">${rows}</div>`);
  }
  function refreshMsgs(cid) {
    const chat = chatById(cid);
    const box = document.getElementById("msgs");
    if (!chat || !box) return;
    box.innerHTML = chatMessages(chat).map(msgHTML).join("");
    box.scrollTop = box.scrollHeight;
  }
  function viewChatDetail(cid) {
    const chat = chatById(cid);
    if (!chat) { go("/chat"); return; }
    if (!st.chatsRead[cid]) { st.chatsRead[cid] = true; save(); updateBadges(); }
    const user = userById(chat.uid);
    const html = `
      <div class="chatwrap">
        <div class="chead card">
          <button type="button" class="iconbtn" data-action="back" aria-label="بازگشت">${UI.icon("back")}</button>
          ${UI.avatarHTML(user.seed, user.name, "av-36")}
          <div class="who" style="flex:1;min-width:0">
            <b>${UI.esc(user.name)}</b>
            <span class="sub"><i class="dot" style="display:inline-block;width:7px;height:7px;border-radius:50%;background:var(--ok)"></i> ${UI.esc(t("lbl_online"))}</span>
          </div>
          <a href="#/profile/${UI.esc(user.id)}" class="btn btn-ghost btn-sm">${UI.icon("user")}<span>${UI.esc(t("nav_profile"))}</span></a>
        </div>
        <div class="msgs" id="msgs">${chatMessages(chat).map(msgHTML).join("")}</div>
        <form class="msgform" id="msgform">
          <div class="searchbar"><input id="msg-input" type="text" placeholder="${UI.esc(t("ph_message"))}" autocomplete="off" aria-label="${UI.esc(t("ph_message"))}"></div>
          <button type="submit" class="btn btn-primary" aria-label="${UI.esc(t("act_send"))}">${UI.icon("send")}</button>
        </form>
      </div>`;
    paint(html, () => {
      const box = document.getElementById("msgs");
      if (box) box.scrollTop = box.scrollHeight;
      document.getElementById("msgform").addEventListener("submit", e => {
        e.preventDefault();
        const inp = document.getElementById("msg-input");
        const txt = (inp.value || "").trim();
        if (!txt) return;
        inp.value = "";
        (st.msgsAdded[cid] = st.msgsAdded[cid] || []).push({ from: "me", text: txt, ts: 0 });
        save();
        refreshMsgs(cid);
        const token = renderToken;
        const boxEl = document.getElementById("msgs");
        setTimeout(() => {
          if (token !== renderToken || !document.getElementById("msgs")) return;
          const tp = document.createElement("div");
          tp.className = "typing";
          tp.textContent = user.name + " " + t("lbl_typing");
          boxEl.appendChild(tp);
          boxEl.scrollTop = boxEl.scrollHeight;
        }, 800);
        setTimeout(() => {
          if (token !== renderToken || !document.getElementById("msgs")) return;
          (st.msgsAdded[cid]).push({ from: "them", text: Data.replies[Math.floor(Math.random() * Data.replies.length)], ts: 0 });
          save();
          refreshMsgs(cid);
          UI.toast(t("toast_reply"), "send");
        }, 2300);
      });
    });
  }

  /* ---------- نمای اعلان‌ها ---------- */
  function viewNotifications() {
    const list = st.notifsCleared ? [] : Data.notifs;
    const rows = list.length
      ? list.map(n => UI.notifRow(n)).join("")
      : UI.emptyState({ kind: "notif", title: t("empty_notifs_t"), desc: t("empty_notifs_d") });
    const html = `
      <div class="page-head">
        <h2>${UI.esc(t("title_notifs"))}</h2>
        <div style="display:flex; gap:8px">
          <button type="button" class="btn btn-ghost btn-sm" data-action="mark-all">${UI.icon("check")}<span>${UI.esc(t("act_mark_all"))}</span></button>
          <button type="button" class="btn btn-ghost btn-sm" data-action="clear-notifs">${UI.icon("trash")}<span>${UI.esc(t("act_clear_all"))}</span></button>
        </div>
      </div>
      <div class="nlist">${rows}</div>`;
    paint(html);
  }

  /* ---------- نمای پروفایل ---------- */
  let profileTab = "posts";
  function viewProfile(uidParam) {
    const isMe = !uidParam || uidParam === "me";
    const u = isMe ? st.user : userById(uidParam);
    if (!u) { go("/profile"); return; }
    const followers = u.followers + (st.follows[u.id] ? 1 : 0);
    const posts = userPosts(u.id);
    const followed = !!st.follows[u.id];
    const showTabs = isMe;
    const tab = showTabs ? profileTab : "posts";
    const list = tab === "saves" ? allPosts().filter(p => st.saves[p.id]) : posts;

    let grid;
    if (!list.length) {
      grid = tab === "saves"
        ? UI.emptyState({
            kind: "save", title: t("empty_saves_t"), desc: t("empty_saves_d"),
            actionHtml: `<button type="button" class="btn btn-soft btn-sm" data-action="go-feed">${UI.icon("home")}<span>${UI.esc(t("nav_home"))}</span></button>`
          })
        : UI.emptyState({ kind: "chat", title: t("empty_posts_t"), desc: t("empty_posts_d") });
    } else {
      grid = list.map(p => p.art
        ? `<a class="gitem" role="button" tabindex="0" data-action="open-post" data-id="${UI.esc(p.id)}" aria-label="نمایش پست">${Art.postArt(p.art)}</a>`
        : `<a class="gitem gtext" role="button" tabindex="0" data-action="open-post" data-id="${UI.esc(p.id)}" aria-label="نمایش پست"><b>${UI.esc(p.text)}</b></a>`
      ).join("");
    }

    const btns = isMe
      ? `<button type="button" class="btn btn-primary btn-sm" data-action="edit-profile">${UI.icon("edit")}<span>${UI.esc(t("act_edit_profile"))}</span></button>
         <button type="button" class="btn btn-ghost btn-sm" data-action="share-profile">${UI.icon("share")}<span>${UI.esc(t("act_share_profile"))}</span></button>`
      : `<button type="button" class="btn ${followed ? "btn-ghost on" : "btn-primary"} btn-sm" data-action="follow" data-uid="${UI.esc(u.id)}" aria-pressed="${followed}">${UI.esc(followed ? t("act_unfollow") : t("act_follow"))}</button>
         <button type="button" class="btn btn-ghost btn-sm" data-action="msg-user" data-uid="${UI.esc(u.id)}">${UI.icon("chat")}<span>${UI.esc(t("act_message"))}</span></button>`;

    const html = `
      <section class="phead card">
        <div class="avwrap">${UI.avatarHTML(u.seed, u.name, "av-96", true)}</div>
        <div class="pn">${UI.esc(u.name)}${u.verified ? Art.vbadge() : ""}</div>
        <div class="phd">@${UI.esc(u.handle)}${isMe ? " · شما" : ""}</div>
        ${u.bio ? `<p class="pbio">${UI.esc(u.bio)}</p>` : ""}
        <div class="pstats">
          <div class="st"><b>${UI.faNum(posts.length)}</b><span>${UI.esc(t("lbl_posts"))}</span></div>
          <div class="st"><b>${UI.faNum(followers)}</b><span>${UI.esc(t("lbl_followers"))}</span></div>
          <div class="st"><b>${UI.faNum(u.following)}</b><span>${UI.esc(t("lbl_following"))}</span></div>
        </div>
        <div class="pbtns">${btns}</div>
      </section>
      ${showTabs ? `<div class="ptabs">
        <button type="button" class="chip${tab === "posts" ? " on" : ""}" data-action="tab" data-v="posts">${UI.icon("image")}<span>${UI.esc(t("lbl_posts"))}</span></button>
        <button type="button" class="chip${tab === "saves" ? " on" : ""}" data-action="tab" data-v="saves">${UI.icon("bookmark")}<span>${UI.esc(t("lbl_saves"))}</span></button>
      </div>` : ""}
      <div class="pgrid">${grid}</div>`;
    paint(html);
  }

  /* ---------- نمای تنظیمات ---------- */
  function viewSettings() {
    const seg = (act, cur, items) => items.map(it =>
      `<button type="button" class="${it.v === cur ? "on" : ""}" data-action="${act}" data-v="${it.v}">${UI.esc(it.l)}</button>`).join("");
    const html = `
      <section class="sgroup card">
        <div class="stitle">${UI.esc(t("lbl_theme"))}</div>
        <div class="srow">
          <span class="sic">${UI.icon("moon")}</span>
          <span class="stxt"><b>${UI.esc(t("lbl_theme"))}</b><span class="sub">${UI.esc(t("lbl_dark"))} / ${UI.esc(t("lbl_light"))} / ${UI.esc(t("lbl_auto"))}</span></span>
          <div class="seg" role="group" aria-label="${UI.esc(t("lbl_theme"))}">${seg("set-theme", st.theme, [
            { v: "light", l: t("lbl_light") }, { v: "dark", l: t("lbl_dark") }, { v: "auto", l: t("lbl_auto") }
          ])}</div>
        </div>
        <div class="srow">
          <span class="sic">${UI.icon("sparkle")}</span>
          <span class="stxt"><b>${UI.esc(t("demo_badge"))} · رنگ تأکیدی</b><span class="sub">${UI.faNum(3)} ${UI.esc(t("lbl_theme"))}</span></span>
          <div class="swatches" role="group" aria-label="رنگ تأکیدی">
            <button type="button" class="swatch sw-violet${st.accent === "violet" ? " on" : ""}" data-action="set-accent" data-v="violet" aria-label="بنفش"></button>
            <button type="button" class="swatch sw-ocean${st.accent === "ocean" ? " on" : ""}" data-action="set-accent" data-v="ocean" aria-label="آبی"></button>
            <button type="button" class="swatch sw-sunset${st.accent === "sunset" ? " on" : ""}" data-action="set-accent" data-v="sunset" aria-label="غروب"></button>
          </div>
        </div>
        <div class="srow">
          <span class="sic">${UI.icon("globe")}</span>
          <span class="stxt"><b>${UI.esc(t("lbl_language"))}</b><span class="sub">fa / en</span></span>
          <div class="seg" role="group" aria-label="${UI.esc(t("lbl_language"))}">${seg("set-lang", st.lang, [
            { v: "fa", l: "فارسی" }, { v: "en", l: "English" }
          ])}</div>
        </div>
      </section>
      <section class="sgroup card">
        <div class="stitle">${UI.esc(t("lbl_app"))}</div>
        <div class="srow">
          <span class="sic">${UI.icon("download")}</span>
          <span class="stxt"><b>${UI.esc(t("act_install"))}</b><span class="sub" id="install-status"></span></span>
          <button type="button" class="btn btn-primary btn-sm" data-action="install">${UI.icon("download")}<span>${UI.esc(t("act_install"))}</span></button>
        </div>
      </section>
      <section class="sgroup card">
        <div class="stitle">${UI.esc(t("lbl_data"))}</div>
        <div class="srow">
          <span class="sic">${UI.icon("refresh")}</span>
          <span class="stxt"><b>${UI.esc(t("act_clear_cache"))}</b><span class="sub">service worker · cache-first</span></span>
          <button type="button" class="btn btn-ghost btn-sm" data-action="clear-cache">${UI.icon("trash")}<span>${UI.esc(t("act_clear_cache"))}</span></button>
        </div>
        <div class="srow">
          <span class="sic">${UI.icon("info")}</span>
          <span class="stxt"><b>${UI.esc(t("act_reset"))}</b><span class="sub">localStorage</span></span>
          <button type="button" class="btn btn-danger btn-sm" data-action="reset-data">${UI.icon("trash")}<span>${UI.esc(t("act_reset"))}</span></button>
        </div>
      </section>
      <section class="card aboutcard">
        <b>${UI.esc(t("lbl_about"))}</b><br>
        ${UI.esc(t("demo_note"))}<br>
        ${UI.esc(t("brand"))} ${UI.faNum(1)}.۰ · ${UI.esc(t("demo_badge"))} — بدون سرور، بدون CDN، بدون فونت خارجی.
      </section>`;
    paint(html, updateInstallStatus);
  }

  /* ---------- نمای ورود و آشنایی ---------- */
  let slideIdx = 0;
  let loginSeed = Math.floor(Math.random() * 9000) + 100;
  function viewLogin() {
    slideIdx = 0;
    if (!st.onboarded) {
      const html = `
        <div class="authpage" id="authpage">
          <div class="authbg"></div>
          <button type="button" class="btn btn-ghost btn-sm authlang" data-action="set-lang" data-v="${st.lang === "fa" ? "en" : "fa"}">${UI.icon("globe")}<span>${st.lang === "fa" ? "EN" : "فا"}</span></button>
          <div class="authcard card">
            <div class="logo">${Art.logo()}</div>
            <h2>${UI.esc(t("brand"))}</h2>
            <p class="sub">${UI.esc(t("tagline"))} · <span class="demo-pill" style="margin:0">${UI.esc(t("demo_badge"))}</span></p>
            <div id="slide-box"></div>
          </div>
        </div>`;
      paint(html, paintSlide);
    } else {
      const html = `
        <div class="authpage" id="authpage">
          <div class="authbg"></div>
          <button type="button" class="btn btn-ghost btn-sm authlang" data-action="set-lang" data-v="${st.lang === "fa" ? "en" : "fa"}">${UI.icon("globe")}<span>${st.lang === "fa" ? "EN" : "فا"}</span></button>
          <div class="authcard card">
            <div class="logo">${Art.logo()}</div>
            <h2>${UI.esc(t("toast_welcome"))} 👋</h2>
            <p class="sub">${UI.esc(t("brand"))} — ${UI.esc(t("tagline"))}</p>
            <form class="formcard" id="login-form">
              <span class="avpreview" id="av-prev">${Art.avatar(loginSeed, "؟")}</span>
              <div class="field" style="margin:0">
                <label for="login-name">${UI.esc(t("ph_name"))}</label>
                <input id="login-name" type="text" maxlength="28" autocomplete="off" placeholder="${UI.esc(t("ph_name"))}">
              </div>
              <button type="submit" class="btn btn-primary btn-block">${UI.icon("sparkle")}<span>${UI.esc(t("act_login"))}</span></button>
              <button type="button" class="btn btn-ghost btn-block" data-action="login-guest">${UI.icon("user")}<span>${UI.esc(t("act_guest"))}</span></button>
            </form>
            <p class="sub" style="margin-top:14px">${UI.esc(t("demo_note"))}</p>
          </div>
        </div>`;
      paint(html, () => {
        const inp = document.getElementById("login-name");
        inp.addEventListener("input", () => {
          document.getElementById("av-prev").innerHTML = Art.avatar(loginSeed, inp.value.trim() || "؟");
        });
        document.getElementById("login-form").addEventListener("submit", e => { e.preventDefault(); doLogin(inp.value.trim() || "مهمان شب‌تاب"); });
      });
    }
  }
  function paintSlide() {
    const box = document.getElementById("slide-box");
    if (!box) return;
    const s = Data.slides[slideIdx];
    const last = slideIdx === Data.slides.length - 1;
    box.innerHTML = `
      <div class="slideart">${Art.onboard(slideIdx)}</div>
      <h3 style="font-size:17px">${UI.esc(s.title)}</h3>
      <p class="sub" style="margin:6px 0 0; line-height:1.9">${UI.esc(s.text)}</p>
      <div class="dots">${Data.slides.map((_, i) => `<i class="${i === slideIdx ? "on" : ""}"></i>`).join("")}</div>
      <div style="display:flex; gap:9px; justify-content:center">
        <button type="button" class="btn btn-ghost btn-sm" data-action="slide-skip">${UI.esc(t("act_skip"))}</button>
        <button type="button" class="btn btn-primary btn-sm" data-action="slide-next">${UI.esc(last ? t("act_start") : t("act_next"))}${UI.icon(last ? "sparkle" : "chev")}</button>
      </div>`;
  }
  function doLogin(name) {
    st.user = {
      id: "me", name,
      handle: "user" + Math.floor(Math.random() * 9000 + 1000),
      bio: "تازه به شب‌تاب پیوسته‌ام؛ با من دوست شو!",
      seed: loginSeed, followers: 12, following: 34, verified: false
    };
    if (!st.extraPosts.length) st.extraPosts = Data.starterMePosts.slice();
    st.onboarded = true;
    save();
    UI.toast(t("toast_welcome") + "، " + name + "!", "sparkle");
    go("/");
  }

  /* ============================================================
     مودال‌ها و موتورهای سرگرمی
     ============================================================ */

  /* ---------- سازندهٔ پست ---------- */
  function composerModal() {
    const m = UI.openModal({
      title: t("act_new_post"), className: "m-compact",
      body: `
        <textarea id="compose-t" maxlength="400" placeholder="${UI.esc(t("ph_compose"))}" aria-label="${UI.esc(t("ph_compose"))}"></textarea>
        <div style="display:flex; justify-content:space-between; align-items:center; margin-top:12px">
          <span class="sub" id="compose-count">${UI.faNum(0)} / ${UI.faNum(400)}</span>
          <button type="button" class="btn btn-primary btn-sm" data-action="publish" id="publish-btn" disabled>${UI.icon("send")}<span>${UI.esc(t("act_publish"))}</span></button>
        </div>`
    });
    const ta = m.body.querySelector("#compose-t");
    const pb = m.body.querySelector("#publish-btn");
    ta.addEventListener("input", () => {
      m.body.querySelector("#compose-count").textContent = UI.faNum(ta.value.length) + " / " + UI.faNum(400);
      pb.disabled = ta.value.trim().length === 0;
    });
  }
  function publishPost() {
    const ta = document.getElementById("compose-t");
    const txt = (ta.value || "").trim();
    if (!txt) return;
    st.extraPosts.unshift({ id: "u" + Date.now(), uid: "me", ts: 0, likes: 0, art: 0, tags: ["تازه"], text: txt });
    save();
    UI.closeModal();
    UI.toast(t("toast_published"), "check");
    render();
  }

  /* ---------- دیدگاه‌ها ---------- */
  function commentsBodyHTML(postId) {
    const post = allPosts().find(p => p.id === postId);
    if (!post) return "";
    const author = userById(post.uid);
    const list = (Data.comments[postId] || []).concat(st.commentsAdded[postId] || []);
    const rows = list.map(c => {
      const cu = userById(c.uid) || { seed: 5, name: "کاربر" };
      return `<div style="display:flex; gap:9px; padding:9px 0; border-top:1px solid var(--line)">
        ${UI.avatarHTML(cu.seed, cu.name, "av-28")}
        <div style="flex:1; min-width:0">
          <div style="display:flex; justify-content:space-between; gap:8px"><b style="font-size:13px">${UI.esc(cu.name)}</b><span class="sub" style="font-size:11px">${UI.faTime(c.ts)}</span></div>
          <div style="font-size:13px; color:var(--text-2)">${UI.esc(c.text)}</div>
        </div>
      </div>`;
    }).join("");
    return `
      <div style="display:flex; gap:11px; align-items:center; margin-bottom:10px">
        ${UI.avatarHTML(author.seed, author.name, "av-36")}
        <div style="flex:1;min-width:0"><b style="font-size:13.5px">${UI.esc(author.name)}</b><span class="sub" style="display:block">${UI.faTime(post.ts)}</span></div>
      </div>
      <p style="font-size:14px; white-space:pre-line">${UI.esc(post.text)}</p>
      <h4 style="font-size:13px; color:var(--text-2); margin:14px 0 4px">${UI.esc(t("lbl_comments"))} (${UI.faNum(list.length)})</h4>
      <div id="c-list">${rows || `<p class="sub" style="padding:10px 0">${UI.esc(t("empty_notifs_t"))}</p>`}</div>
      <form class="msgform" id="c-form" style="margin-top:8px">
        <div class="searchbar"><input id="c-input" type="text" placeholder="${UI.esc(t("ph_comment"))}" autocomplete="off"></div>
        <button type="submit" class="btn btn-primary" aria-label="${UI.esc(t("act_send"))}">${UI.icon("send")}</button>
      </form>`;
  }
  function commentsModal(postId) {
    const m = UI.openModal({ title: t("lbl_comments"), body: commentsBodyHTML(postId) });
    const form = m.body.querySelector("#c-form");
    if (form) form.addEventListener("submit", e => {
      e.preventDefault();
      const inp = m.body.querySelector("#c-input");
      const txt = (inp.value || "").trim();
      if (!txt) return;
      (st.commentsAdded[postId] = st.commentsAdded[postId] || []).push({ uid: "me", text: txt, ts: 0 });
      save();
      inp.value = "";
      m.body.innerHTML = commentsBodyHTML(postId);
      const nf = m.body.querySelector("#c-input");
      if (nf) nf.focus({ preventScroll: true });
      const cardBtn = document.querySelector(`article[data-post="${postId}"] .act[data-action="comments"] span`);
      if (cardBtn) {
        const n = (Data.comments[postId] || []).length + (st.commentsAdded[postId] || []).length;
        cardBtn.textContent = UI.faNum(n);
      }
    });
  }
  function postModal(postId) {
    const post = allPosts().find(p => p.id === postId);
    if (!post) return;
    UI.openModal({ title: userById(post.uid).name, body: UI.postCard(post, userById(post.uid)) });
  }

  /* ---------- پخش‌کنندهٔ ساختگی (ویدیو/موسیقی/پادکست) ---------- */
  let playerCtx = null;
  function playerModal(item) {
    const author = userById(item.uid);
    const p = Art.palette(item.seed);
    const DUR = item.dur || 30;
    const fmt = s => UI.faNum(Math.floor(s / 60)) + ":" + UI.faNum(String(Math.floor(s % 60)).padStart(2, "0"));
    const m = UI.openModal({
      title: item.title, className: "m-media",
      onClose: () => { if (playerCtx) { cancelAnimationFrame(playerCtx.raf); playerCtx = null; } },
      body: `
        <div class="player"><canvas id="pv-canvas" aria-hidden="true"></canvas>
          <div class="pcenter"><button type="button" class="ppb" data-action="pp" aria-label="پخش / توقف">${UI.icon("play")}</button></div>
        </div>
        <div class="pctrls">
          <span class="ptime" id="pv-cur">${fmt(0)}</span>
          <div class="pbar"><span class="pfill" id="pv-fill"></span></div>
          <span class="ptime">${fmt(DUR)}</span>
        </div>
        <p class="pdesc">${UI.esc(item.meta)} · ${UI.esc(author.name)} — ${UI.esc(t("demo_note"))}</p>`
    });
    const cv = m.body.querySelector("#pv-canvas");
    const ctx = cv.getContext("2d");
    const C = playerCtx = { raf: 0, playing: false, ended: false, prog: 0, last: 0, DUR, item, p };
    const size = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = cv.clientWidth * dpr;
      cv.height = cv.clientHeight * dpr;
    };
    C.size = size;
    const draw = ts => {
      const w = cv.width, h = cv.height;
      if (!w || !h) return;
      const time = ts / 1000;
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, p.c1); g.addColorStop(1, p.c2);
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "rgba(8,8,16,.35)"; ctx.fillRect(0, 0, w, h);
      if (item.type === "video") {
        for (let i = 0; i < 3; i++) {
          const cx = w * (0.3 + 0.22 * i) + Math.sin(time * (0.6 + i * 0.35) + i * 2) * w * 0.12;
          const cy = h * (0.35 + 0.18 * ((i + 1) % 2)) + Math.cos(time * (0.5 + i * 0.3)) * h * 0.14;
          const rad = Math.min(w, h) * (0.28 + i * 0.06);
          const rg = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
          rg.addColorStop(0, "rgba(255,255,255,.20)");
          rg.addColorStop(1, "rgba(255,255,255,0)");
          ctx.fillStyle = rg;
          ctx.beginPath(); ctx.arc(cx, cy, rad, 0, Math.PI * 2); ctx.fill();
        }
      } else {
        const N = 26, bw = w / (N * 1.6);
        for (let i = 0; i < N; i++) {
          const base = 0.28 + Math.abs(Math.sin(i * 1.7 + item.seed)) * 0.72;
          const hh = h * base * (0.35 + 0.65 * Math.abs(Math.sin(time * 2.2 + i * 0.8)));
          const x = w * 0.08 + i * bw * 1.6;
          ctx.fillStyle = "rgba(255,255,255,.85)";
          const rr = Math.min(bw / 2, 6);
          const y = (h - hh) / 2;
          ctx.beginPath();
          ctx.roundRect ? ctx.roundRect(x, y, bw, hh, rr) : ctx.rect(x, y, bw, hh);
          ctx.fill();
        }
      }
    };
    const loop = ts => {
      const dt = C.last ? ts - C.last : 16;
      C.last = ts;
      if (C.playing && !C.ended) {
        C.prog += dt / 1000;
        if (C.prog >= C.DUR) {
          C.prog = C.DUR; C.playing = false; C.ended = true;
          m.body.querySelector(".ppb").innerHTML = UI.icon("refresh");
          UI.toast(t("player_end"), "info");
        }
        m.body.querySelector("#pv-fill").style.width = (C.prog / C.DUR * 100) + "%";
        m.body.querySelector("#pv-cur").textContent = fmt(C.prog);
      }
      draw(ts);
      C.raf = requestAnimationFrame(loop);
    };
    size();
    C.raf = requestAnimationFrame(loop);
    C.toggle = () => {
      if (C.ended) { C.ended = false; C.prog = 0; }
      C.playing = !C.playing;
      m.body.querySelector(".ppb").innerHTML = UI.icon(C.playing ? "pause" : "play");
    };
  }

  /* ---------- بازی «تاپ‌تاپ» ---------- */
  let gameCtx = null;
  function gameModal(item) {
    const cfg = Data.gameNames[item.gkey] || Data.gameNames.tap;
    const p = Art.palette(item.seed);
    const m = UI.openModal({
      title: item.title, className: "m-media",
      onClose: () => { if (gameCtx) { cancelAnimationFrame(gameCtx.raf); gameCtx = null; } },
      body: `
        <div class="ghud">
          <div class="gh"><span>${UI.esc(t("lbl_score"))}</span><b id="g-score">${UI.faNum(0)}</b></div>
          <div class="gh"><span>${UI.esc(t("lbl_time"))}</span><b id="g-time">${UI.faNum(cfg.dur)}</b></div>
          <div class="gh hi"><span>${UI.esc(t("lbl_best"))}</span><b id="g-best">${UI.faNum(st.best[item.id] || 0)}</b></div>
        </div>
        <div class="gwrap"><canvas id="g-canvas" aria-label="بازی"></canvas>
          <div class="gover" id="g-over">
            <div class="gt">${UI.esc(item.title)}</div>
            <div class="gs">${UI.faNum(cfg.dur)} ثانیه وقت داری؛ روی دایره‌ها بزن و امتیاز بگیر!</div>
            <button type="button" class="btn btn-primary" data-action="game-start">${UI.icon("play")}<span>${UI.esc(t("act_start"))}</span></button>
          </div>
        </div>`
    });
    const cv = m.body.querySelector("#g-canvas");
    const ctx = cv.getContext("2d");
    const C = gameCtx = {
      raf: 0, running: false, score: 0, tLeft: cfg.dur,
      targets: [], pops: [], last: 0, spawnAcc: 0, cfg, item, p, cv, ctx
    };
    const size = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = cv.clientWidth * dpr;
      cv.height = cv.clientHeight * dpr;
    };
    C.size = size;
    size();
    cv.addEventListener("pointerdown", e => {
      if (!C.running) return;
      const rect = cv.getBoundingClientRect();
      const x = (e.clientX - rect.left) * (cv.width / rect.width);
      const y = (e.clientY - rect.top) * (cv.height / rect.height);
      for (let i = C.targets.length - 1; i >= 0; i--) {
        const tg = C.targets[i];
        const d = Math.hypot(x - tg.x, y - tg.y);
        if (d < tg.r + 14) {
          C.targets.splice(i, 1);
          C.score++;
          C.pops.push({ x: tg.x, y: tg.y - tg.r, age: 0 });
          const sc = m.body.querySelector("#g-score");
          if (sc) sc.textContent = UI.faNum(C.score);
          return;
        }
      }
    });
    const endGame = () => {
      C.running = false;
      const prevBest = st.best[C.item.id] || 0;
      if (C.score > prevBest) { st.best[C.item.id] = C.score; save(); }
      const best = st.best[C.item.id];
      const bb = m.body.querySelector("#g-best");
      if (bb) bb.textContent = UI.faNum(best);
      const over = m.body.querySelector("#g-over");
      over.innerHTML = `
        <div class="gt">${UI.esc(t("game_over"))}</div>
        <div class="gs">${UI.esc(t("lbl_your_score"))}: <b>${UI.faNum(C.score)}</b> · ${UI.esc(t("lbl_best"))}: <b>${UI.faNum(best)}</b><br>${UI.esc(C.score > prevBest ? t("toast_record") : t("quiz_again"))}</div>
        <button type="button" class="btn btn-primary" data-action="game-start">${UI.icon("refresh")}<span>${UI.esc(t("act_restart"))}</span></button>`;
      over.style.display = "";
      if (C.score > prevBest && C.score > 0) UI.toast(t("toast_record"), "sparkle");
    };
    C.start = () => {
      C.running = true; C.score = 0; C.tLeft = C.cfg.dur;
      C.targets = []; C.pops = []; C.spawnAcc = 999;
      const sc = m.body.querySelector("#g-score");
      if (sc) sc.textContent = UI.faNum(0);
      const over = m.body.querySelector("#g-over");
      if (over) over.style.display = "none";
      size();
    };
    const draw = ts => {
      const w = cv.width, h = cv.height;
      if (!w) return;
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, C.p.c1); g.addColorStop(1, C.p.c2);
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "rgba(8,8,16,.30)"; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "rgba(255,255,255,.10)";
      for (let gx = 12; gx < w; gx += 44) for (let gy = 12; gy < h; gy += 44) { ctx.beginPath(); ctx.arc(gx, gy, 1.6, 0, Math.PI * 2); ctx.fill(); }
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      for (const tg of C.targets) {
        const pulse = 1 + Math.sin((ts - tg.born) / 110) * 0.08;
        const r = tg.r * dpr * pulse;
        const rg = ctx.createRadialGradient(tg.x, tg.y - r * 0.25, r * 0.15, tg.x, tg.y, r);
        rg.addColorStop(0, "rgba(255,255,255,.95)");
        rg.addColorStop(1, "rgba(255,255,255,.55)");
        ctx.fillStyle = rg;
        ctx.beginPath(); ctx.arc(tg.x, tg.y, r, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "rgba(255,255,255,.85)";
        ctx.lineWidth = 3 * dpr;
        ctx.beginPath(); ctx.arc(tg.x, tg.y, r + 7 * dpr * (0.6 + 0.4 * Math.sin((ts - tg.born) / 160)), 0, Math.PI * 2); ctx.stroke();
      }
      for (const po of C.pops) po.age += 16;
      C.pops = C.pops.filter(po => po.age < 900);
      ctx.font = "700 " + Math.round(16 * dpr) + "px Vazirmatn, Tahoma, sans-serif";
      ctx.textAlign = "center";
      for (const po of C.pops) {
        const a = 1 - po.age / 900;
        ctx.fillStyle = "rgba(255,255,255," + a.toFixed(2) + ")";
        ctx.fillText("+۱", po.x, po.y - (po.age / 900) * 34 * dpr);
      }
    };
    const loop = ts => {
      const dt = C.last ? ts - C.last : 16;
      C.last = ts;
      if (C.running) {
        C.tLeft -= dt / 1000;
        C.spawnAcc += dt;
        if (C.spawnAcc >= C.cfg.spawn) {
          C.spawnAcc = 0;
          const dpr = Math.min(2, window.devicePixelRatio || 1);
          const r = C.cfg.r * dpr;
          C.targets.push({
            x: r + 10 + Math.random() * (cv.width - 2 * r - 20),
            y: r + 10 + Math.random() * (cv.height - 2 * r - 20),
            r: C.cfg.r, born: ts, age: 0
          });
        }
        C.targets = C.targets.filter(tg => ts - tg.born < 1600);
        const tm = m.body.querySelector("#g-time");
        if (tm) tm.textContent = UI.faNum(Math.max(0, Math.ceil(C.tLeft)));
        if (C.tLeft <= 0) endGame();
      }
      draw(ts);
      C.raf = requestAnimationFrame(loop);
    };
    C.raf = requestAnimationFrame(loop);
  }

  /* ---------- کوییز ---------- */
  let quizCtx = null;
  function quizModal(item) {
    const quiz = Data.quizzes[item.qid];
    const m = UI.openModal({ title: quiz.title, className: "m-media" });
    const C = quizCtx = { m, quiz, qi: 0, score: 0, answered: false };
    paintQuestion();
  }
  function paintQuestion() {
    const C = quizCtx;
    const q = C.quiz.items[C.qi];
    const total = C.quiz.items.length;
    C.m.body.innerHTML = `
      <div class="qprog">
        <span class="sub" style="flex:0 0 auto">${UI.faNum(C.qi + 1)} ${UI.esc(t("lbl_of"))} ${UI.faNum(total)}</span>
        <div class="qpbar"><span class="qpfill" style="width:${(C.qi / total * 100).toFixed(0)}%"></span></div>
      </div>
      <div class="qq">${UI.esc(q.q)}</div>
      ${q.opts.map((o, i) => `<button type="button" class="qopt" data-action="quiz-opt" data-i="${i}"><span class="key">${UI.faNum(i + 1)}</span>${UI.esc(o)}</button>`).join("")}
      <div id="q-fb"></div>`;
  }
  function quizAnswer(i) {
    const C = quizCtx;
    if (!C || C.answered) return;
    C.answered = true;
    const q = C.quiz.items[C.qi];
    const opts = C.m.body.querySelectorAll(".qopt");
    opts.forEach(b => b.disabled = true);
    const ok = i === q.a;
    if (ok) C.score++;
    opts[q.a].classList.add("ok");
    if (!ok) opts[i].classList.add("no");
    const fb = C.m.body.querySelector("#q-fb");
    fb.innerHTML = `
      <div class="qfb ${ok ? "good" : "badf"}">${UI.icon(ok ? "check" : "x")}<b>${UI.esc(ok ? t("lbl_correct") : t("lbl_wrong"))}</b> — ${UI.esc(q.why)}</div>
      <button type="button" class="btn btn-primary btn-block" data-action="quiz-next">${UI.esc(C.qi === C.quiz.items.length - 1 ? t("act_finish") : t("act_next"))}</button>`;
    const fill = C.m.body.querySelector(".qpfill");
    if (fill) fill.style.width = ((C.qi + 1) / C.quiz.items.length * 100).toFixed(0) + "%";
  }
  function quizNext() {
    const C = quizCtx;
    if (!C) return;
    C.qi++;
    C.answered = false;
    if (C.qi >= C.quiz.items.length) {
      const total = C.quiz.items.length;
      const msg = C.score === total ? "بی‌نقص بود! تو فوق‌العاده‌ای 🏆"
        : C.score >= Math.ceil(total / 2) ? "خیلی خوب بود؛ کمی تمرین دیگر و بی‌رقیب می‌شوی."
        : "اشکالی ندارد؛ این‌بار با آرامش دوباره امتحان کن.";
      C.m.body.innerHTML = `
        <div class="qresult">
          ${Art.scoreRing(C.score, total)}
          <div class="qs">${UI.esc(t("lbl_your_score"))}: ${UI.faNum(C.score)} ${UI.esc(t("lbl_of"))} ${UI.faNum(total)}</div>
          <div class="qm">${UI.esc(t("quiz_done"))} ${UI.esc(msg)}</div>
          <div class="pbtns">
            <button type="button" class="btn btn-primary btn-sm" data-action="quiz-restart">${UI.icon("refresh")}<span>${UI.esc(t("act_restart"))}</span></button>
            <button type="button" class="btn btn-ghost btn-sm" data-action="close-modal">${UI.icon("x")}<span>${UI.esc(t("act_close"))}</span></button>
          </div>
        </div>`;
    } else paintQuestion();
  }
  function quizRestart() {
    const C = quizCtx;
    if (!C) return;
    C.qi = 0; C.score = 0; C.answered = false;
    paintQuestion();
  }

  /* ---------- اتاق زنده ---------- */
  let liveCtx = null;
  function liveModal(item) {
    const m = UI.openModal({
      title: item.title, className: "m-media",
      onClose: () => { if (liveCtx) { clearInterval(liveCtx.msgTimer); clearInterval(liveCtx.viewTimer); cancelAnimationFrame(liveCtx.raf); liveCtx = null; } },
      body: `
        <div class="live-stage">
          <canvas id="lv-canvas" aria-hidden="true"></canvas>
          <div class="live-top">
            <span class="live-pill"><i class="dotpulse"></i>زنده</span>
            <span class="viewers-pill">${UI.icon("eye")}<span id="lv-count"></span> ${UI.esc(t("lbl_viewers"))}</span>
          </div>
          <button type="button" class="reactbtn" data-action="react" aria-label="واکنش قلب">${UI.icon("heart")}</button>
        </div>
        <div class="lmsgs" id="lmsgs" aria-live="polite"></div>
        <form class="live-foot msgform" id="lv-form">
          <div class="searchbar"><input id="lv-input" type="text" placeholder="${UI.esc(t("ph_message"))}" autocomplete="off"></div>
          <button type="submit" class="btn btn-primary" aria-label="${UI.esc(t("act_send"))}">${UI.icon("send")}</button>
        </form>`
    });
    const cv = m.body.querySelector("#lv-canvas");
    const ctx = cv.getContext("2d");
    const C = liveCtx = { raf: 0, viewers: { e4: 1240, e9: 860, e14: 410 }[item.id] || 500, item };
    const p = Art.palette(item.seed);
    const size = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = cv.clientWidth * dpr;
      cv.height = cv.clientHeight * dpr;
    };
    C.size = size; size();
    const addMsg = (name, text, mine) => {
      const box = m.body.querySelector("#lmsgs");
      if (!box) return;
      const div = document.createElement("div");
      div.className = "lmsg" + (mine ? " mine" : "");
      div.innerHTML = "<b>" + UI.esc(name) + ":</b> " + UI.esc(text);
      box.appendChild(div);
      while (box.children.length > 24) box.firstChild.remove();
      box.scrollTop = box.scrollHeight;
    };
    const updCount = () => {
      const elc = m.body.querySelector("#lv-count");
      if (!elc) return;
      elc.textContent = C.viewers >= 1000
        ? UI.faNum((C.viewers / 1000).toFixed(1)) + " هزار"
        : UI.faNum(C.viewers);
    };
    updCount();
    C.msgTimer = setInterval(() => {
      addMsg(Data.liveNames[Math.floor(Math.random() * Data.liveNames.length)],
        Data.liveMsgs[Math.floor(Math.random() * Data.liveMsgs.length)], false);
    }, 1600);
    C.viewTimer = setInterval(() => {
      C.viewers = Math.max(50, C.viewers + Math.floor(Math.random() * 21) - 8);
      updCount();
    }, 2200);
    C.addOwn = txt => {
      addMsg(st.user.name, txt, true);
      setTimeout(() => {
        if (liveCtx !== C) return;
        addMsg(Data.liveNames[Math.floor(Math.random() * Data.liveNames.length)],
          Data.liveMsgs[Math.floor(Math.random() * Data.liveMsgs.length)], false);
      }, 2400);
    };
    C.react = () => {
      const stage = m.body.querySelector(".live-stage");
      const h = document.createElement("span");
      h.className = "heart-fly";
      h.innerHTML = UI.icon("heartf");
      stage.appendChild(h);
      setTimeout(() => h.remove(), 1500);
    };
    const loop = ts => {
      const w = cv.width, h = cv.height;
      if (w) {
        const g = ctx.createLinearGradient(0, 0, w, h);
        g.addColorStop(0, p.c1); g.addColorStop(1, p.c2);
        ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = "rgba(8,8,16,.38)"; ctx.fillRect(0, 0, w, h);
        for (let i = 0; i < 2; i++) {
          const cx = w * 0.5 + Math.sin(ts / 2100 + i * 2.6) * w * 0.33;
          const cy = h * 0.5 + Math.cos(ts / 2600 + i * 1.9) * h * 0.3;
          const rad = Math.min(w, h) * (0.34 + i * 0.1);
          const rg = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
          rg.addColorStop(0, "rgba(255,255,255," + (i ? 0.10 : 0.16) + ")");
          rg.addColorStop(1, "rgba(255,255,255,0)");
          ctx.fillStyle = rg;
          ctx.beginPath(); ctx.arc(cx, cy, rad, 0, Math.PI * 2); ctx.fill();
        }
      }
      C.raf = requestAnimationFrame(loop);
    };
    C.raf = requestAnimationFrame(loop);
    m.body.querySelector("#lv-form").addEventListener("submit", e => {
      e.preventDefault();
      const inp = m.body.querySelector("#lv-input");
      const txt = (inp.value || "").trim();
      if (!txt) return;
      inp.value = "";
      C.addOwn(txt);
    });
    /* چند پیام آغازین */
    addMsg(Data.liveNames[0], Data.liveMsgs[0], false);
    addMsg(Data.liveNames[1], Data.liveMsgs[1], false);
  }

  /* ============================================================
     نصب، کش و بازنشانی
     ============================================================ */
  let deferredPrompt = null;
  function isStandalone() {
    return mqStandalone.matches || window.navigator.standalone === true;
  }
  function updateInstallStatus() {
    const elst = document.getElementById("install-status");
    if (elst) {
      elst.textContent = isStandalone() ? "✓ نصب شده است"
        : deferredPrompt ? t("install_hint_status")
        : (location.protocol === "file:" ? t("file_note") : t("install_hint"));
    }
  }
  function onInstallClick() {
    if (isStandalone()) { UI.toast("شب‌تاب همین حالا نصب است ✓", "check"); return; }
    if (!deferredPrompt) {
      UI.toast(t("install_hint"), "info");
      return;
    }
    deferredPrompt.prompt();
    deferredPrompt.userChoice.then(() => { deferredPrompt = null; updateChrome(routeName()); });
  }
  async function clearCache() {
    try {
      if (!("caches" in window)) {
        UI.toast(location.protocol === "file:" ? t("file_note") : "کشی برای پاک‌کردن وجود ندارد", "info");
        return;
      }
      const ks = await caches.keys();
      await Promise.all(ks.map(k => caches.delete(k)));
      UI.toast(t("toast_cache"), "check");
    } catch (e) {
      UI.toast(t("file_note"), "info");
    }
  }
  function resetData() {
    try { localStorage.removeItem(KEY); } catch (e) { /* noop */ }
    location.hash = "#/";
    location.reload();
  }

  /* ---------- رویدادهای کلیک (تفویض) ---------- */
  function routeName() {
    const seg = location.hash.replace(/^#/, "").split("/").filter(Boolean);
    return seg[0] || "feed";
  }
  function onClick(e) {
    const btn = e.target.closest("[data-action]");
    if (!btn) return;
    const a = btn.dataset.action;
    switch (a) {
      case "close-modal":
        if (btn.classList.contains("mback")) {
          if (e.target === btn) UI.closeModal(); /* فقط کلیک روی پس‌زمینه می‌بندد */
        } else UI.closeModal();
        break;
      case "toggle-theme": {
        st.theme = st.theme === "light" ? "dark" : st.theme === "dark" ? "auto" : "light";
        save(); applyTheme(); updateThemeIcon();
        UI.toast((st.theme === "light" ? t("lbl_light") : st.theme === "dark" ? t("lbl_dark") : t("lbl_auto")), st.theme === "light" ? "sun" : "moon");
        break;
      }
      case "set-theme":
        st.theme = btn.dataset.v; save(); applyTheme(); updateThemeIcon(); updateInstallStatus();
        break;
      case "set-accent":
        st.accent = btn.dataset.v; save(); applyAccent();
        document.querySelectorAll(".swatch").forEach(sw => sw.classList.toggle("on", sw.dataset.v === st.accent));
        UI.toast("رنگ تأکیدی تغییر کرد", "sparkle");
        break;
      case "set-lang":
        st.lang = btn.dataset.v; save(); applyLang();
        buildChrome();
        render();
        break;
      case "like": {
        const id = btn.dataset.id;
        const liked = !st.likes[id];
        if (liked) st.likes[id] = 1; else delete st.likes[id];
        save();
        btn.classList.toggle("on", liked);
        btn.setAttribute("aria-pressed", liked);
        btn.classList.remove("heart-anim");
        void btn.offsetWidth;
        if (liked) btn.classList.add("heart-anim");
        btn.querySelector("span").textContent = UI.faNum(likeCount(id));
        UI.toast(liked ? t("toast_liked") : t("toast_unliked"), liked ? "heartf" : "heart");
        break;
      }
      case "save": {
        const id = btn.dataset.id;
        const sv = !st.saves[id];
        if (sv) st.saves[id] = 1; else delete st.saves[id];
        save();
        btn.classList.toggle("on", sv);
        btn.setAttribute("aria-pressed", sv);
        btn.innerHTML = UI.icon(sv ? "bookmarkf" : "bookmark");
        UI.toast(sv ? t("toast_saved") : t("toast_unsaved"), sv ? "bookmarkf" : "bookmark");
        break;
      }
      case "comments": commentsModal(btn.dataset.id); break;
      case "share": {
        const url = location.href;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(url).then(
            () => UI.toast(t("toast_copied"), "check"),
            () => UI.toast(t("toast_shared"), "share")
          );
        } else UI.toast(t("toast_shared"), "share");
        break;
      }
      case "open-item": {
        const item = Data.explore.find(x => x.id === btn.dataset.id);
        if (!item) break;
        if (item.type === "game") gameModal(item);
        else if (item.type === "quiz") quizModal(item);
        else if (item.type === "live") liveModal(item);
        else playerModal(item);
        break;
      }
      case "open-post": postModal(btn.dataset.id); break;
      case "open-profile": go(btn.dataset.uid === "me" ? "/profile" : "/profile/" + btn.dataset.uid); break;
      case "open-chat": go("/chat/" + btn.dataset.cid); break;
      case "back": go("/chat"); break;
      case "go-feed": go("/"); break;
      case "follow": {
        const uid = btn.dataset.uid;
        const f = !st.follows[uid];
        if (f) st.follows[uid] = 1; else delete st.follows[uid];
        save();
        UI.toast(f ? t("toast_followed") : t("toast_unfollowed"), f ? "check" : "info");
        if (routeName() === "profile") render();
        else {
          document.querySelectorAll('[data-action="follow"][data-uid="' + uid + '"]').forEach(b => {
            b.classList.toggle("on", f);
            b.textContent = f ? t("act_unfollow") : t("act_follow");
            b.setAttribute("aria-pressed", f);
          });
        }
        break;
      }
      case "msg-user": {
        const uid = btn.dataset.uid;
        let c = chatById("x" + uid) || allChats().find(x => x.uid === uid);
        if (!c) {
          c = { id: "x" + uid, uid, unread: 0, msgs: [{ from: "them", ts: 5, text: "سلام! خوشحالم که ارتباط برقرار شد 😊" }] };
          st.extraChats.push(c);
          save();
        }
        go("/chat/" + c.id);
        break;
      }
      case "new-post": composerModal(); break;
      case "publish": publishPost(); break;
      case "trend": pendingQ = btn.dataset.q; go("/explore"); break;
      case "cat": {
        exploreCat = btn.dataset.cat;
        document.querySelectorAll("#explore-cats .chip").forEach(ch => ch.classList.toggle("on", ch.dataset.cat === exploreCat));
        const grid = document.getElementById("egrid");
        const inp = document.getElementById("explore-q");
        if (grid) grid.innerHTML = exploreGrid(exploreCat, inp ? inp.value : "");
        break;
      }
      case "notif-read": {
        const id = btn.dataset.id;
        st.notifRead[id] = 1; save();
        btn.classList.add("read");
        const dot = btn.querySelector(".undot");
        if (dot) dot.remove();
        updateBadges();
        break;
      }
      case "mark-all":
        Data.notifs.forEach(n => { st.notifRead[n.id] = 1; });
        save(); render();
        UI.toast(t("toast_marked"), "check");
        break;
      case "clear-notifs":
        st.notifsCleared = true; save(); render();
        UI.toast(t("toast_cleared"), "trash");
        break;
      case "tab":
        profileTab = btn.dataset.v;
        render();
        break;
      case "edit-profile": {
        const m = UI.openModal({
          title: t("act_edit_profile"), className: "m-compact",
          body: `
            <div class="field"><label>${UI.esc(t("ph_name"))}</label><input id="ep-name" maxlength="28" value="${UI.esc(st.user.name)}"></div>
            <div class="field"><label>${UI.esc(t("ph_bio"))}</label><textarea id="ep-bio" maxlength="140">${UI.esc(st.user.bio || "")}</textarea></div>
            <button type="button" class="btn btn-primary btn-block" data-action="ep-save">${UI.icon("check")}<span>${UI.esc(t("act_save"))}</span></button>`
        });
        m.body.querySelector("#ep-name").focus({ preventScroll: true });
        break;
      }
      case "ep-save": {
        const nm = document.getElementById("ep-name").value.trim();
        const bio = document.getElementById("ep-bio").value.trim();
        if (nm) st.user.name = nm;
        st.user.bio = bio;
        save();
        UI.closeModal();
        UI.toast(t("toast_profile_saved"), "check");
        render();
        break;
      }
      case "share-profile": {
        const url = location.href;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(url).then(() => UI.toast(t("toast_copied"), "check"), () => UI.toast(t("toast_shared"), "share"));
        } else UI.toast(t("toast_shared"), "share");
        break;
      }
      case "install": onInstallClick(); break;
      case "clear-cache": clearCache(); break;
      case "reset-data":
        UI.confirm({ title: t("confirm_reset_t"), desc: t("confirm_reset_d"), ok: t("confirm_ok"), danger: true, onOk: resetData });
        break;
      case "slide-next":
        if (slideIdx < Data.slides.length - 1) { slideIdx++; paintSlide(); }
        else { st.onboarded = true; save(); viewLogin(); }
        break;
      case "slide-skip":
        st.onboarded = true; save(); viewLogin();
        break;
      case "login-guest": doLogin("مهمان شب‌تاب"); break;
      case "pp": if (playerCtx) playerCtx.toggle(); break;
      case "game-start": if (gameCtx) gameCtx.start(); break;
      case "quiz-opt": quizAnswer(parseInt(btn.dataset.i, 10)); break;
      case "quiz-next": quizNext(); break;
      case "quiz-restart": quizRestart(); break;
      case "react": if (liveCtx) liveCtx.react(); break;
      default: break;
    }
  }

  /* ---------- راه‌اندازی ---------- */
  function init() {
    applyLang(); applyAccent(); applyTheme();
    buildChrome();

    document.addEventListener("click", onClick);
    window.addEventListener("hashchange", render);
    window.addEventListener("beforeinstallprompt", e => {
      e.preventDefault();
      deferredPrompt = e;
      document.getElementById("tb-install").classList.remove("hidden");
      updateInstallStatus();
    });
    window.addEventListener("appinstalled", () => {
      deferredPrompt = null;
      UI.toast(t("toast_installed"), "download");
      updateInstallStatus();
    });
    if (mqLight.addEventListener) mqLight.addEventListener("change", () => { if (st.theme === "auto") applyTheme(); });

    if (!location.hash) history.replaceState(null, "", "#/");
    render();

    if (st.user && !st.demoToasted) {
      st.demoToasted = true; save();
      setTimeout(() => UI.toast(t("demo_note"), "info"), 1200);
    }
  }

  /* راه‌اندازی پس از تکمیل مقداردهی App (اجتناب از TDZ هنگام بارگذاری مستقیم روی مسیرها) */
  setTimeout(init, 0);

  return { st, t, save, userById, chatMessages, go, render };
})();
