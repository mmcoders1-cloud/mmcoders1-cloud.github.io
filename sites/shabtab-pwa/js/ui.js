/* ============================================================
   شب‌تاب — ابزارهای رندر، کامپوننت‌ها و آیکن‌های داخلی
   ============================================================ */
"use strict";

const UI = (() => {

  /* ---------- کمکی‌های متن ---------- */
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[c]));

  const FA_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
  const faNum = x => String(x).replace(/\d/g, d => FA_DIGITS[+d]);

  function faTime(min) {
    min = Math.max(0, Math.floor(min));
    if (min < 1) return "الان";
    if (min < 60) return faNum(min) + " دقیقه پیش";
    const h = Math.floor(min / 60);
    if (h < 24) return faNum(h) + " ساعت پیش";
    const d = Math.floor(h / 24);
    if (d === 1) return "دیروز";
    if (d < 7) return faNum(d) + " روز پیش";
    const w = Math.floor(d / 7);
    if (w < 5) return faNum(w) + " هفته پیش";
    return faNum(Math.floor(d / 30)) + " ماه پیش";
  }

  const el = h => { const t = document.createElement("template"); t.innerHTML = String(h).trim(); return t.content.firstElementChild; };

  /* ---------- آیکن‌ها (مسیرهای SVG داخلی) ---------- */
  const ICONS = {
    home: `<path d="M3.5 10.5 12 3l8.5 7.5"/><path d="M5.5 9.3V20h13V9.3"/><path d="M10 20v-5.5h4V20"/>`,
    compass: `<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-1.8 5.2-5.2 1.8 1.8-5.2z"/>`,
    chat: `<path d="M21 12a8.4 8.4 0 0 1-8.5 8.3 8.9 8.9 0 0 1-3.7-.8L3.5 21l1.5-4.6A8.1 8.1 0 0 1 4 12a8.4 8.4 0 0 1 8.5-8.3A8.4 8.4 0 0 1 21 12z"/>`,
    bell: `<path d="M18 9a6 6 0 0 0-12 0c0 6-2.5 7.5-2.5 7.5h17S18 15 18 9"/><path d="M13.8 20a2 2 0 0 1-3.6 0"/>`,
    user: `<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c.6-3.8 3.7-5.5 7.5-5.5s6.9 1.7 7.5 5.5"/>`,
    sliders: `<line x1="5" y1="21" x2="5" y2="14"/><line x1="5" y1="10" x2="5" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="19" y1="21" x2="19" y2="16"/><line x1="19" y1="12" x2="19" y2="3"/><line x1="2.8" y1="14" x2="7.2" y2="14"/><line x1="9.8" y1="8" x2="14.2" y2="8"/><line x1="16.8" y1="16" x2="21.2" y2="16"/>`,
    heart: `<path class="heart-p" d="M20.6 4.9a5.4 5.4 0 0 0-7.7 0L12 5.8l-.9-.9a5.4 5.4 0 1 0-7.7 7.7l.9.9L12 21l7.7-7.5.9-.9a5.4 5.4 0 0 0 0-7.7z"/>`,
    heartf: `<path d="M20.6 4.9a5.4 5.4 0 0 0-7.7 0L12 5.8l-.9-.9a5.4 5.4 0 1 0-7.7 7.7l.9.9L12 21l7.7-7.5.9-.9a5.4 5.4 0 0 0 0-7.7z" style="fill:currentColor;stroke:none"/>`,
    comment: `<path d="M21 14.5a2.5 2.5 0 0 1-2.5 2.5H8l-4.5 4V5.5A2.5 2.5 0 0 1 6 3h12.5A2.5 2.5 0 0 1 21 5.5z"/>`,
    share: `<circle cx="18" cy="5.5" r="2.7"/><circle cx="6" cy="12" r="2.7"/><circle cx="18" cy="18.5" r="2.7"/><path d="M8.4 10.7l7.3-4M8.4 13.3l7.3 4"/>`,
    bookmark: `<path class="book-p" d="M18.5 21l-6.5-4-6.5 4V5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2z"/>`,
    bookmarkf: `<path d="M18.5 21l-6.5-4-6.5 4V5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2z" style="fill:currentColor;stroke:none"/>`,
    search: `<circle cx="11" cy="11" r="7"/><line x1="16.3" y1="16.3" x2="21" y2="21"/>`,
    sun: `<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.3 4.3l1.4 1.4M18.3 18.3l1.4 1.4M2.5 12h2M19.5 12h2M4.3 19.7l1.4-1.4M18.3 5.7l1.4-1.4"/>`,
    moon: `<path d="M20.8 13.2A8.5 8.5 0 1 1 10.8 3.2a7 7 0 0 0 10 10z"/>`,
    download: `<path d="M21 15.5v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-3"/><path d="M7.5 10.5 12 15l4.5-4.5"/><path d="M12 15V3.5"/>`,
    trash: `<path d="M3.5 6.5h17"/><path d="M8 6.5V4.8A1.8 1.8 0 0 1 9.8 3h4.4A1.8 1.8 0 0 1 16 4.8v1.7"/><path d="M18.8 6.5l-.9 13a2 2 0 0 1-2 1.9H8.1a2 2 0 0 1-2-1.9l-.9-13"/><line x1="10" y1="10.5" x2="10" y2="17"/><line x1="14" y1="10.5" x2="14" y2="17"/>`,
    x: `<line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/>`,
    send: `<path d="M21.5 2.5 11 13"/><path d="M21.5 2.5 14.8 21.7l-3.8-8.7-8.5-3.8z"/>`,
    plus: `<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>`,
    play: `<path d="M8 5.5v13l10.5-6.5z" style="fill:currentColor;stroke:none"/>`,
    pause: `<line x1="9" y1="5.5" x2="9" y2="18.5"/><line x1="15" y1="5.5" x2="15" y2="18.5"/>`,
    check: `<path d="M20 6.5 9.5 17.5l-5-5"/>`,
    globe: `<circle cx="12" cy="12" r="9"/><line x1="3" y1="12" x2="21" y2="12"/><path d="M12 3a14.5 14.5 0 0 1 4 9 14.5 14.5 0 0 1-4 9 14.5 14.5 0 0 1-4-9 14.5 14.5 0 0 1 4-9z"/>`,
    edit: `<path d="M16.8 3.5a2.6 2.6 0 0 1 3.7 3.7L7.5 20.2 2.5 21.5l1.3-5z"/>`,
    info: `<circle cx="12" cy="12" r="9"/><line x1="12" y1="11" x2="12" y2="16.5"/><circle cx="12" cy="7.8" r="1.1" style="fill:currentColor;stroke:none"/>`,
    sparkle: `<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M18.5 15.5l.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9z"/>`,
    gamepad: `<rect x="2.5" y="7.5" width="19" height="9.5" rx="4.75"/><path d="M8.5 10.5v3.5M6.75 12.25h3.5"/><circle cx="15.5" cy="11" r="1" style="fill:currentColor;stroke:none"/><circle cx="18" cy="13.5" r="1" style="fill:currentColor;stroke:none"/>`,
    video: `<rect x="2.5" y="5" width="13.5" height="14" rx="3"/><path d="M16 10.5l5.5-3v9l-5.5-3z"/>`,
    quiz: `<circle cx="12" cy="12" r="9"/><path d="M9.2 9.3a2.9 2.9 0 0 1 5.6.9c0 1.9-2.8 2.4-2.8 3.8"/><circle cx="12" cy="16.8" r="1.1" style="fill:currentColor;stroke:none"/>`,
    mic: `<path d="M12 2.5a3 3 0 0 1 3 3v7a3 3 0 0 1-6 0v-7a3 3 0 0 1 3-3z"/><path d="M19 10.5v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19.5" x2="12" y2="22"/><line x1="8.5" y1="22" x2="15.5" y2="22"/>`,
    music: `<path d="M9.5 18.2V5.8l11-2v12.4"/><circle cx="6.5" cy="18.3" r="3"/><circle cx="17.5" cy="16.3" r="3"/>`,
    podcast: `<circle cx="12" cy="10" r="3.2"/><path d="M12 13.5v7"/><path d="M7.5 4.6a8.2 8.2 0 0 0 0 10.8M16.5 4.6a8.2 8.2 0 0 1 0 10.8"/>`,
    eye: `<path d="M2.5 12S6 5.8 12 5.8 21.5 12 21.5 12 18 18.2 12 18.2 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>`,
    trending: `<path d="M22 7.5l-8.8 8.8-4.4-4.4L2 18.6"/><path d="M16.5 7.5H22v5.5"/>`,
    clock: `<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2"/>`,
    back: `<path d="M9.5 5.5 16 12l-6.5 6.5"/>`,
    chev: `<path d="M14.5 5.5 8 12l6.5 6.5"/>`,
    refresh: `<path d="M22.5 4.5v5.5h-5.5"/><path d="M1.5 19.5V14H7"/><path d="M4 10a8.5 8.5 0 0 1 14.2-3.4l3.8 3.4"/><path d="M20 14a8.5 8.5 0 0 1-14.2 3.4L2 14"/>`,
    image: `<rect x="3" y="3.5" width="18" height="17" rx="3"/><circle cx="8.7" cy="9" r="1.7"/><path d="M21 15.5l-5-5L5.5 21"/>`,
    users: `<circle cx="9" cy="8.5" r="3.5"/><path d="M2.5 20c.5-3.5 3.2-5 6.5-5s6 1.5 6.5 5"/><path d="M16.5 5.4a3.5 3.5 0 0 1 0 6.2M18 15.3c2.1.6 3.3 2 3.6 4.7"/>`,
    star: `<path d="M12 3.5l2.6 5.3 5.9.9-4.2 4.1 1 5.8-5.3-2.8-5.3 2.8 1-5.8L3.5 9.7l5.9-.9z"/>`,
    wifi: `<path d="M2.5 9a14 14 0 0 1 19 0"/><path d="M6 12.5a9 9 0 0 1 12 0"/><path d="M9.5 16a4.5 4.5 0 0 1 5 0"/><circle cx="12" cy="19.3" r="1.2" style="fill:currentColor;stroke:none"/>`
  };

  const icon = (n, cls = "") => `<svg class="ic${cls ? " " + cls : ""}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${ICONS[n] || ICONS.sparkle}</svg>`;

  /* ---------- توست ---------- */
  function toast(msg, ic = "sparkle") {
    const host = document.getElementById("toasts");
    const t = el(`<div class="toast">${icon(ic)}<span>${esc(msg)}</span></div>`);
    host.appendChild(t);
    requestAnimationFrame(() => requestAnimationFrame(() => t.classList.add("show")));
    setTimeout(() => {
      t.classList.remove("show");
      setTimeout(() => t.remove(), 320);
    }, 2600);
  }

  /* ---------- مودال ---------- */
  let modalState = null;
  function openModal({ title = "", body = "", className = "", label = "", onClose = null }) {
    closeModal();
    const root = document.getElementById("modal-root");
    const backdrop = el(`<div class="mback" data-action="close-modal"></div>`);
    const box = el(`<div class="modal ${className}" role="dialog" aria-modal="true" aria-label="${esc(label || title)}">`
      + `<header class="modal-head"><h3>${esc(title)}</h3>`
      + `<button type="button" class="iconbtn" data-action="close-modal" aria-label="بستن">${icon("x")}</button></header>`
      + `<div class="modal-body"></div></div>`);
    const bodyEl = box.querySelector(".modal-body");
    if (typeof body === "string") bodyEl.innerHTML = body; else bodyEl.appendChild(body);
    backdrop.appendChild(box);
    root.appendChild(backdrop);
    document.body.classList.add("modal-open");
    const onKey = e => { if (e.key === "Escape") closeModal(); };
    document.addEventListener("keydown", onKey);
    modalState = { backdrop, onClose, onKey, prevFocus: document.activeElement };
    requestAnimationFrame(() => backdrop.classList.add("open"));
    const f = bodyEl.querySelector("input, textarea, button");
    if (f) setTimeout(() => f.focus({ preventScroll: true }), 80);
    return { close: closeModal, box, body: bodyEl };
  }

  function closeModal() {
    if (!modalState) return;
    const { backdrop, onClose, onKey, prevFocus } = modalState;
    modalState = null;
    document.removeEventListener("keydown", onKey);
    document.body.classList.remove("modal-open");
    if (typeof onClose === "function") { try { onClose(); } catch (e) { /* noop */ } }
    backdrop.classList.remove("open");
    setTimeout(() => backdrop.remove(), 230);
    if (prevFocus && typeof prevFocus.focus === "function") prevFocus.focus({ preventScroll: true });
  }

  function confirm({ title, desc, ok = "تأیید", danger = false, onOk = () => {} }) {
    const m = openModal({ title, className: "m-compact", body: `
      <p class="sub" style="font-size:14px; line-height:1.9">${esc(desc)}</p>
      <div style="display:flex; gap:9px; justify-content:flex-end; margin-top:16px">
        <button type="button" class="btn btn-ghost btn-sm" data-c="0">${esc(t0("act_cancel"))}</button>
        <button type="button" class="btn ${danger ? "btn-danger" : "btn-primary"} btn-sm" data-c="1">${esc(ok)}</button>
      </div>` });
    m.body.querySelector("[data-c='0']").addEventListener("click", closeModal);
    m.body.querySelector("[data-c='1']").addEventListener("click", () => { closeModal(); onOk(); });
  }
  /* دیکشنری در data.js تعریف می‌شود؛ اینجا فقط خواندن امن */
  function t0(k) { try { return App.t(k); } catch (e) { return k; } }

  /* ---------- اسکلت بارگذاری ---------- */
  function skeleton(kind) {
    const line = w => `<div class="sk sk-ln" style="width:${w}"></div>`;
    if (kind === "feed") {
      let s = "";
      for (let i = 0; i < 3; i++) {
        s += `<div class="card sk-post"><div class="sk-row"><div class="sk sk-av"></div>`
          + `<div style="flex:1; display:flex; flex-direction:column; gap:7px">${line("40%")}${line("26%")}</div></div>`
          + `${line("94%")}${line("84%")}${line("58%")}<div class="sk sk-art"></div></div>`;
      }
      return s;
    }
    if (kind === "explore") {
      let s = "";
      for (let i = 0; i < 6; i++) s += `<div class="sk sk-th"></div>`;
      return `<div class="egrid">${s}</div>`;
    }
    if (kind === "chat") {
      let s = "";
      for (let i = 0; i < 5; i++) s += `<div class="card sk-card"><div class="sk-row"><div class="sk sk-av"></div><div style="flex:1;display:flex;flex-direction:column;gap:7px">${line("46%")}${line("72%")}</div></div></div>`;
      return `<div class="chatlist">${s}</div>`;
    }
    let s = "";
    for (let i = 0; i < 4; i++) s += `<div class="card sk-card"><div class="sk-row"><div class="sk sk-av" style="border-radius:12px"></div><div style="flex:1;display:flex;flex-direction:column;gap:7px">${line("70%")}${line("40%")}</div></div></div>`;
    return s;
  }

  /* ---------- حالت خالی ---------- */
  function emptyState({ kind = "save", title, desc, actionHtml = "" }) {
    return `<div class="empty">${Art.empty(kind)}<div class="et">${esc(title)}</div><div class="ed">${esc(desc)}</div>${actionHtml}</div>`;
  }

  /* ---------- کامپوننت‌ها ---------- */
  function avatarHTML(seed, name, cls = "av-44", ring = false) {
    const inner = `<span class="avatar ${cls}">${Art.avatar(seed, name)}</span>`;
    return ring ? `<span class="av-ring">${inner}</span>` : inner;
  }

  function postCard(post, author) {
    const st = App.st;
    const liked = !!st.likes[post.id];
    const saved = !!st.saves[post.id];
    const likes = post.likes + (liked ? 1 : 0);
    const base = (Data.comments[post.id] || []).length;
    const added = (st.commentsAdded[post.id] || []).length;
    const cCount = base + added;
    const tags = (post.tags || []).map(x => `<span class="chip">#${esc(x)}</span>`).join("");
    const art = post.art ? `<figure class="post-art">${Art.postArt(post.art)}</figure>` : "";
    return `<article class="post card" data-post="${esc(post.id)}">
      <header class="post-head">
        <a href="#/profile/${esc(author.id === "me" ? "me" : author.id)}" class="avatar-link" aria-label="نمایش پروفایل ${esc(author.name)}">${avatarHTML(author.seed, author.name, "av-44")}</a>
        <div class="post-meta">
          <span class="name"><a href="#/profile/${esc(author.id === "me" ? "me" : author.id)}">${esc(author.name)}</a>${author.verified ? Art.vbadge() : ""}</span>
          <span class="sub">@${esc(author.handle)} · ${faTime(post.ts)}</span>
        </div>
      </header>
      <p class="post-text">${esc(post.text)}</p>
      ${art}
      ${tags ? `<div class="post-tags">${tags}</div>` : ""}
      <footer class="post-actions">
        <button type="button" class="act likebtn${liked ? " on" : ""}" data-action="like" data-id="${esc(post.id)}" aria-pressed="${liked}" aria-label="پسندیدن">${icon("heart")}<span>${faNum(likes)}</span></button>
        <button type="button" class="act" data-action="comments" data-id="${esc(post.id)}" aria-label="دیدگاه‌ها">${icon("comment")}<span>${faNum(cCount)}</span></button>
        <button type="button" class="act" data-action="share" data-id="${esc(post.id)}" aria-label="اشتراک‌گذاری">${icon("share")}</button>
        <button type="button" class="act savebtn${saved ? " on" : ""}" data-action="save" data-id="${esc(post.id)}" aria-pressed="${saved}" aria-label="ذخیره">${icon(saved ? "bookmarkf" : "bookmark")}</button>
      </footer>
    </article>`;
  }

  function exploreCard(item, typeLabel, typeIcon) {
    const author = App.userById(item.uid);
    const isLive = item.type === "live";
    return `<a class="ecard" data-action="open-item" data-id="${esc(item.id)}" href="javascript:void(0)" role="button" aria-label="${esc(item.title)}">
      <div class="ethumb">${Art.thumb(item.seed, item.type)}
        <span class="etag${isLive ? " live" : ""}">${isLive ? `<i class="dotpulse"></i>` : icon(typeIcon)}${esc(typeLabel)}</span>
      </div>
      <div class="einfo"><b>${esc(item.title)}</b><span class="sub">${esc(item.meta)} · ${esc(author.name)}</span></div>
    </a>`;
  }

  function chatRow(chat, user) {
    const last = App.chatMessages(chat).slice(-1)[0];
    const unread = chat.unread && !App.st.chatsRead[chat.id];
    return `<a class="crow card${unread ? " unread" : ""}" data-action="open-chat" data-cid="${esc(chat.id)}" href="javascript:void(0)" role="button">
      ${avatarHTML(user.seed, user.name, "av-44")}
      <span class="cmeta">
        <span class="cline"><span class="nm">${esc(user.name)}</span><span class="tm">${faTime(last ? last.ts : 0)}</span></span>
        <span class="prev">${last ? esc(last.text) : ""}</span>
      </span>
      ${unread ? `<span class="cbadge">${faNum(chat.unread)}</span>` : ""}
    </a>`;
  }

  function notifRow(n) {
    const icons = { like: "heart", comment: "comment", follow: "user", live: "mic", system: "info" };
    const readCls = (n.read || App.st.notifRead[n.id]) ? "read" : "";
    const unread = !n.read && !App.st.notifRead[n.id] && !App.st.notifsCleared;
    return `<div class="nrow card ${readCls}" data-action="notif-read" data-id="${esc(n.id)}" role="button" tabindex="0">
      <span class="nico t-${esc(n.type)}">${icon(icons[n.type] || "info")}</span>
      <span class="ntext">${esc(n.text)}<br><span class="ntime">${faTime(n.ts)}</span></span>
      ${unread ? `<span class="undot" aria-hidden="true"></span>` : ""}
    </div>`;
  }

  function userRow(u, followed, compact = false) {
    return `<div class="ucard">
      <a href="#/profile/${esc(u.id)}" aria-label="نمایش پروفایل ${esc(u.name)}">${avatarHTML(u.seed, u.name, "av-56")}</a>
      <span class="nm">${esc(u.name)}</span>
      <span class="hd">@${esc(u.handle)}</span>
      <button type="button" class="btn btn-sm ${followed ? "btn-ghost on" : "btn-primary"}" data-action="follow" data-uid="${esc(u.id)}" aria-pressed="${followed}">${followed ? esc(App.t("act_unfollow")) : esc(App.t("act_follow"))}</button>
    </div>`;
  }

  return { esc, faNum, faTime, el, icon, toast, openModal, closeModal, confirm, skeleton, emptyState, avatarHTML, postCard, exploreCard, chatRow, notifRow, userRow };
})();
