"use strict";

/* =========================================================
   Online client for the PHP + SQLite backend
   Polling is deliberately dependency-free and works on basic shared hosting.
   ========================================================= */

(() => {
  const Ludo = window.LudoIrani;
  const $ = selector => document.querySelector(selector);
  const $$ = selector => [...document.querySelectorAll(selector)];
  const QUICK_CHATS = ["سلام!", "آفرین!", "چه شانسی!", "نوبت توئه", "بازی خوبی بود", "موفق باشی", "شش بیار!"];
  const ACCENTS = {
    turquoise: "#18b8ad", magenta: "#c43878", gold: "#e4b84e", blue: "#3a94df", violet: "#8a62d3"
  };
  const AVATARS = {
    turquoise: "#159f96", magenta: "#b62b6d", gold: "#c18a22", blue: "#287fce", violet: "#7957bc"
  };
  const COLOR_NAMES = { red: "قرمز", green: "سبز", yellow: "زرد", blue: "آبی" };

  const dom = {
    authScreen: $("#authScreen"), hubScreen: $("#hubScreen"), hubScroll: $("#hubScroll"), startScreen: $("#startScreen"), gameScreen: $("#gameScreen"),
    authError: $("#authError"), loginForm: $("#loginForm"), registerForm: $("#registerForm"), guestLogin: $("#guestLoginButton"),
    hubUserName: $("#hubUserName"), hubAvatar: $("#hubAvatar"), hubCoins: $("#hubCoins"), inviteBadge: $("#inviteBadge"),
    homeTables: $("#homeTables"), playTables: $("#playTables"), proProgress: $("#proProgress"), eventsList: $("#eventsList"),
    rankingPodium: $("#rankingPodium"), rankingList: $("#rankingList"), groupsList: $("#groupsList"), myGroupCard: $("#myGroupCard"),
    profileModal: $("#profileModal"), profileSummary: $("#profileSummary"), itemsList: $("#itemsList"),
    inviteModal: $("#inviteModal"), incomingInvites: $("#incomingInvites"), userSearchResults: $("#userSearchResults"),
    inboxModal: $("#inboxModal"), inboxList: $("#inboxList"), groupModal: $("#groupModal"),
    matchModal: $("#matchModal"), matchTitle: $("#matchTitle"), matchSubtitle: $("#matchSubtitle"), matchPlayers: $("#matchPlayers"),
    fillBots: $("#fillBotsButton"), chatDrawer: $("#chatDrawer"), chatMessages: $("#chatMessages"), quickChats: $("#quickChats"),
    chatForm: $("#chatForm"), chatInput: $("#chatInput"), chatRestriction: $("#chatRestriction"), chatButton: $("#chatButton"),
    chatBadge: $("#chatBadge"), onlineBadge: $("#onlineGameBadge"), localBack: $("#localBackButton")
  };

  function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>'"]/g, character => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;"
    })[character]);
  }

  function initials(name) {
    const parts = String(name || "م").trim().split(/\s+/);
    return parts.slice(0, 2).map(part => part[0]).join("");
  }

  function setButtonLoading(button, loading, label = "کمی صبر…") {
    if (!button) return;
    if (loading) {
      button.dataset.oldText = button.textContent;
      button.textContent = label;
      button.disabled = true;
    } else {
      button.textContent = button.dataset.oldText || button.textContent;
      button.disabled = false;
    }
  }

  function showLoader(text = "در حال اتصال به سرور…") {
    let loader = $("#onlineLoader");
    if (!loader) {
      loader = document.createElement("div");
      loader.id = "onlineLoader";
      loader.className = "online-loader";
      loader.innerHTML = `<div><i></i><span></span></div>`;
      $("#app").appendChild(loader);
    }
    if (text === "در حال اتصال به سرور…") text = "در حال آماده‌سازی خانه منچرز…";
    loader.querySelector("span").textContent = text;
    loader.classList.remove("hidden");
  }

  function hideLoader() {
    $("#onlineLoader")?.classList.add("hidden");
  }

  class ApiClient {
    constructor() { this.csrf = "local"; }

    async bootstrap() {
      if (!window.MenchAPI) throw new Error("موتور بازی آفلاین بارگذاری نشد.");
      const payload = await window.MenchAPI.bootstrap();
      this.csrf = payload.csrf || "local";
      return payload;
    }

    async call(action, payload = {}, _method = "POST") {
      if (!window.MenchAPI) throw new Error("موتور بازی آفلاین بارگذاری نشد.");
      try {
        const result = await window.MenchAPI.call(action, payload);
        if (result.csrf) this.csrf = result.csrf;
        return result;
      } catch (error) {
        error.status = error.status || 400;
        throw error;
      }
    }
  }

  const api = new ApiClient();

  const app = {
    hub: null,
    user: null,
    page: "home",
    ranking: "weekly",
    itemType: "token",
    matchGameId: null,
    matchTimer: null,
    hubTimer: null,
    serverAvailable: true,

    async boot() {
      showLoader();
      try {
        const result = await api.bootstrap();
        this.serverAvailable = true;
        if (result.authenticated) {
          this.consumeHub(result.hub);
          this.showHub();
          this.resumeActiveGame();
        } else {
          this.showAuth();
        }
      } catch (error) {
        this.serverAvailable = false;
        this.showAuth(error.message || "امکان ورود به خانه منچرز نیست. می‌توانید بازی آفلاین را شروع کنید.");
      } finally { hideLoader(); }
    },

    showAuth(error = "") {
      clearInterval(this.hubTimer);
      dom.authScreen.classList.remove("hidden");
      dom.hubScreen.classList.add("hidden");
      dom.startScreen.classList.add("hidden");
      dom.gameScreen.classList.add("hidden");
      dom.authError.textContent = error;
    },

    consumeHub(hub) {
      this.hub = hub;
      this.user = hub.user;
      this.renderHub();
    },

    async refreshHub(silent = false) {
      if (!silent) showLoader("در حال به‌روزرسانی…");
      try {
        const result = await api.call("hub", {}, "GET");
        this.consumeHub(result.hub);
      } catch (error) { Ludo.showToast(error.message); }
      finally { if (!silent) hideLoader(); }
    },

    showHub(page = this.page) {
      dom.authScreen.classList.add("hidden");
      dom.startScreen.classList.add("hidden");
      dom.gameScreen.classList.add("hidden");
      dom.hubScreen.classList.remove("hidden");
      dom.localBack.classList.add("hidden");
      this.goPage(page);
      this.startHubPolling();
    },

    startHubPolling() {
      clearInterval(this.hubTimer);
      this.hubTimer = setInterval(async () => {
        if (dom.hubScreen.classList.contains("hidden") || OnlineGame.active) return;
        try {
          const result = await api.call("hub", {}, "GET");
          const previousInvites = this.hub?.invites?.length || 0;
          this.consumeHub(result.hub);
          if ((result.hub.invites?.length || 0) > previousInvites) Ludo.showToast("یک دعوت بازی جدید داری! ✉");
          this.resumeActiveGame();
        } catch (_) { /* polling resumes on the next interval */ }
      }, 6000);
    },

    async resumeActiveGame() {
      if (OnlineGame.active || !this.hub?.activeGames?.length) return false;
      const active = this.hub.activeGames.find(game => game.status === "playing") || this.hub.activeGames[0];
      try {
        const result = await api.call("game_state", { gameId: active.id }, "GET");
        if (result.game.status === "playing") OnlineGame.begin(result.game);
        else this.openMatch(result.game);
        return true;
      } catch (_) { return false; }
    },

    showLocal() {
      clearInterval(this.hubTimer);
      OnlineGame.deactivate(true);
      dom.hubScreen.classList.add("hidden");
      dom.authScreen.classList.add("hidden");
      dom.gameScreen.classList.add("hidden");
      dom.startScreen.classList.remove("hidden");
      dom.localBack.classList.toggle("hidden", !this.user);
    },

    goPage(page) {
      this.page = page;
      $$(".hub-page").forEach(section => section.classList.toggle("active", section.dataset.hubPage === page));
      $$(".bottom-nav [data-nav]").forEach(button => button.classList.toggle("active", button.dataset.nav === page));
      dom.hubScroll.scrollTop = 0;
      if (page === "ranking") this.renderRanking();
      if (page === "groups") this.renderGroups();
    },

    renderHub() {
      if (!this.hub) return;
      const user = this.user;
      dom.hubUserName.textContent = user.displayName;
      dom.hubAvatar.textContent = initials(user.displayName);
      dom.hubAvatar.style.setProperty("--avatar-color", AVATARS[user.avatar] || AVATARS.turquoise);
      dom.hubCoins.textContent = Ludo.faNum(user.coins);
      dom.inviteBadge.textContent = Ludo.faNum(this.hub.invites.length);
      dom.inviteBadge.classList.toggle("hidden", !this.hub.invites.length);

      const played = Math.min(3, user.beginnerGames);
      const unlocked = played >= 3;
      dom.proProgress.innerHTML = `
        <div class="progress-card ${unlocked ? "unlocked" : ""}">
          <div class="progress-head"><strong>${unlocked ? "منچرز حرفه‌ای شدی!" : "مسیر منچرز حرفه‌ای"}</strong><span>${unlocked ? "باز شده ✦" : `${Ludo.faNum(played)} از ۳ بازی`}</span></div>
          <div class="progress-track"><i style="--progress:${(played / 3) * 100}%"></i></div>
          <p>${unlocked ? "میزهای حرفه‌ای و لوکس برایت فعال هستند." : "سه بار در میز مبتدی بازی کن تا میز حرفه‌ای باز شود."}</p>
        </div>`;

      dom.homeTables.innerHTML = this.hub.tables.filter(table => ["beginner", "pro", "luxury"].includes(table.slug)).map(table => this.tableCard(table)).join("");
      dom.playTables.innerHTML = this.hub.tables.map(table => this.tableCard(table, true)).join("");
      this.renderEvents();
      this.renderRanking();
      this.renderGroups();
      this.renderProfile();
      this.renderInvites();
      this.bindDynamicActions();
    },

    tableCard(table, full = false) {
      const accent = ACCENTS[table.accent] || ACCENTS.turquoise;
      const icon = table.slug === "beginner" ? "◇" : table.slug === "pro" ? "♛" : table.slug === "luxury" ? "✦" : table.slug === "friendly" ? "＋" : "♣";
      const action = table.slug === "friendly" ? "دعوت دوست" : "ورود به میز";
      const fee = table.entryFee ? `${Ludo.faNum(table.entryFee)} سکه` : "رایگان";
      return `<article class="game-table-card ${full ? "full" : ""}" style="--accent:${accent}">
        <div class="table-top"><span class="table-icon">${icon}</span><span class="table-copy"><strong>${escapeHTML(table.title)}</strong><small>${escapeHTML(table.subtitle)}</small></span>${table.freeChat ? '<span class="table-chat">چت آزاد</span>' : ''}</div>
        <div class="table-bottom"><span class="table-meta"><b>${Ludo.faNum(table.maxPlayers)}</b> نفره • ${fee}</span><button class="table-play-button" data-join-table="${table.slug}" ${table.locked ? "disabled" : ""}>${table.locked ? "قفل" : action}</button></div>
        ${table.locked ? '<div class="locked-reason">♙ سه بازی مبتدی لازم است</div>' : ''}
      </article>`;
    },

    renderEvents() {
      dom.eventsList.innerHTML = this.hub.events.map(event => {
        const accent = ACCENTS[event.accent] || ACCENTS.magenta;
        const end = new Date(event.ends_at.replace(" ", "T") + "Z");
        const hours = Math.max(0, Math.ceil((end - Date.now()) / 3600000));
        return `<article class="event-card" style="--accent:${accent}">
          <div class="event-label"><b>${event.kind === "team" ? "رویداد گروهی" : "جام هفتگی"}</b><span>${Ludo.faNum(hours)} ساعت باقی مانده</span></div>
          <h3>${escapeHTML(event.title)}</h3><p>${escapeHTML(event.description)}</p>
          <div class="event-reward"><span>جایزه: ${escapeHTML(event.reward)}</span><button data-join-event="${event.id}" ${event.joined ? "disabled" : ""}>${event.joined ? "شرکت کردی ✓" : "شرکت در رویداد"}</button></div>
        </article>`;
      }).join("") || '<p class="empty-state">در حال حاضر رویداد فعالی نیست.</p>';
    },

    renderRanking() {
      if (!this.hub) return;
      const list = this.hub.leaderboards[this.ranking] || [];
      const scoreKey = this.ranking === "weekly" ? "weekly_points" : "rating";
      const medals = ["#f0cb59", "#bfc6c8", "#c88b4a"];
      const top = list.slice(0, 3);
      const podiumOrder = [top[1], top[0], top[2]];
      dom.rankingPodium.innerHTML = podiumOrder.map((person, position) => {
        if (!person) return '<div></div>';
        const actualRank = position === 1 ? 1 : position === 0 ? 2 : 3;
        return `<div class="podium-person ${actualRank === 1 ? "first" : ""}" style="--medal:${medals[actualRank - 1]}">
          <div class="podium-avatar" style="--avatar-color:${AVATARS[person.avatar] || AVATARS.blue}">${initials(person.display_name)}</div>
          <strong>${escapeHTML(person.display_name)}</strong><small>${Ludo.faNum(person[scoreKey] || 0)} امتیاز</small>
          <div class="podium-step" style="--step:${actualRank === 1 ? 55 : actualRank === 2 ? 40 : 32}px">${Ludo.faNum(actualRank)}</div>
        </div>`;
      }).join("");
      dom.rankingList.innerHTML = list.slice(3).map((person, index) => `<div class="rank-row">
        <span class="rank-number">${Ludo.faNum(index + 4)}</span><span class="rank-avatar" style="--avatar-color:${AVATARS[person.avatar] || AVATARS.turquoise}">${initials(person.display_name)}</span>
        <span class="rank-name"><strong>${escapeHTML(person.display_name)}</strong><small>@${escapeHTML(person.username)}</small></span><b class="rank-score">${Ludo.faNum(person[scoreKey] || 0)}</b>
      </div>`).join("");
    },

    renderGroups() {
      if (!this.hub) return;
      const mine = this.hub.myGroup;
      dom.myGroupCard.innerHTML = mine ? `<div class="my-group"><span>گروه من • ${escapeHTML(mine.tag)}</span><h3>${escapeHTML(mine.name)}</h3><p>${Ludo.faNum(mine.members)} عضو • ${Ludo.faNum(mine.score)} امتیاز گروهی</p></div>` : `<div class="progress-card"><div class="progress-head"><strong>هنوز عضو گروهی نیستی</strong><span>با هم قوی‌تریم</span></div><p>به یک گروه بپیوند یا گروه خودت را بساز.</p></div>`;
      dom.groupsList.innerHTML = this.hub.groups.map((group, index) => `<div class="group-row">
        <span class="group-emblem">${escapeHTML(group.tag)}</span><span class="group-info"><strong>${escapeHTML(group.name)}</strong><small>${Ludo.faNum(group.members)} عضو • ${Ludo.faNum(group.wins)} برد</small></span>
        <span class="group-actions"><b>#${Ludo.faNum(index + 1)} • ${Ludo.faNum(group.score)}</b>${mine ? (Number(mine.id) !== Number(group.id) ? `<button data-challenge-group="${group.id}">درخواست رقابت</button>` : "") : `<button data-join-group="${group.id}">عضویت</button>`}</span>
      </div>`).join("");
    },

    renderProfile() {
      if (!this.hub) return;
      const user = this.user;
      dom.profileSummary.innerHTML = `<div class="big-profile-avatar" style="--avatar-color:${AVATARS[user.avatar] || AVATARS.turquoise}">${initials(user.displayName)}</div><h2>${escapeHTML(user.displayName)}</h2><p>@${escapeHTML(user.username)} • امتیاز ${Ludo.faNum(user.rating)}</p><div class="profile-stats"><span><b>${Ludo.faNum(user.wins)}</b>برد</span><span><b>${Ludo.faNum(user.losses)}</b>باخت</span><span><b>${Ludo.faNum(user.coins)}</b>سکه</span></div>`;
      this.renderItems();
    },

    renderItems() {
      if (!this.hub) return;
      const items = this.hub.items.filter(item => item.type === this.itemType);
      dom.itemsList.innerHTML = items.map(item => `<div class="item-card"><div class="item-preview" style="--preview:${item.preview}"></div><strong>${escapeHTML(item.title)}</strong><small>${escapeHTML(item.rarity)}</small>${item.equipped ? '<button class="equipped" disabled>انتخاب شده</button>' : item.owned ? `<button data-equip-item="${item.item_key}">انتخاب</button>` : `<button data-buy-item="${item.item_key}">${Ludo.faNum(item.price)} سکه</button>`}</div>`).join("");
    },

    renderInvites() {
      if (!this.hub) return;
      const html = this.hub.invites.length ? this.hub.invites.map(invite => `<div class="invite-row"><span class="invite-user-avatar">${initials(invite.display_name)}</span><span class="invite-copy"><strong>${escapeHTML(invite.display_name)}</strong><small>دعوت به ${invite.table_slug === "luxury" ? "میز لوکس" : "بازی دوستانه"}</small></span><button data-accept-invite="${invite.id}">قبول</button></div>`).join("") : "<p>دعوت جدیدی نداری.</p>";
      dom.incomingInvites.innerHTML = html;
      dom.inboxList.innerHTML = html;
      $$('[data-accept-invite]').forEach(button => button.onclick = () => this.acceptInvite(Number(button.dataset.acceptInvite), button));
    },

    bindDynamicActions() {
      $$('[data-join-table]').forEach(button => button.onclick = () => this.joinTable(button.dataset.joinTable, button));
      $$('[data-join-event]').forEach(button => button.onclick = () => this.joinEvent(Number(button.dataset.joinEvent), button));
      $$('[data-accept-invite]').forEach(button => button.onclick = () => this.acceptInvite(Number(button.dataset.acceptInvite), button));
      $$('[data-join-group]').forEach(button => button.onclick = () => this.joinGroup(Number(button.dataset.joinGroup), button));
      $$('[data-challenge-group]').forEach(button => button.onclick = () => this.challengeGroup(Number(button.dataset.challengeGroup), button));
      $$('[data-buy-item]').forEach(button => button.onclick = () => this.itemAction("purchase_item", button.dataset.buyItem, button));
      $$('[data-equip-item]').forEach(button => button.onclick = () => this.itemAction("equip_item", button.dataset.equipItem, button));
    },

    async joinTable(slug, button = null) {
      if (slug === "friendly") { this.openInvite(); return; }
      setButtonLoading(button, true);
      try {
        const result = await api.call("join_table", { table: slug });
        if (result.game.status === "playing") OnlineGame.begin(result.game);
        else this.openMatch(result.game);
      } catch (error) { Ludo.showToast(error.message, 2200); }
      finally { setButtonLoading(button, false); }
    },

    openMatch(game) {
      this.matchGameId = game.id;
      dom.matchModal.classList.remove("hidden");
      this.renderMatch(game);
      clearInterval(this.matchTimer);
      this.matchTimer = setInterval(async () => {
        try {
          const result = await api.call("game_state", { gameId: this.matchGameId }, "GET");
          if (result.game.status === "playing") {
            clearInterval(this.matchTimer);
            dom.matchModal.classList.add("hidden");
            OnlineGame.begin(result.game);
          } else this.renderMatch(result.game);
        } catch (_) { /* transient polling error */ }
      }, 1800);
    },

    renderMatch(game) {
      dom.matchTitle.textContent = `${game.title}؛ منتظر رقیب…`;
      dom.matchSubtitle.textContent = `${Ludo.faNum(game.players.length)} از ${Ludo.faNum(game.maxPlayers)} بازیکن آماده‌اند`;
      const slots = [];
      for (let index = 0; index < game.maxPlayers; index += 1) {
        const player = game.players[index];
        slots.push(player ? `<span class="match-player"><i style="--player-color:${Ludo.rules.colors[player.color].color}">${initials(player.display_name)}</i><span>${escapeHTML(player.display_name)}</span></span>` : `<span class="match-player waiting"><i>…</i><span>در انتظار</span></span>`);
      }
      dom.matchPlayers.innerHTML = slots.join("");
      dom.fillBots.classList.toggle("hidden", Number(game.createdBy) !== Number(this.user.id));
    },

    async cancelMatch() {
      clearInterval(this.matchTimer);
      dom.matchModal.classList.add("hidden");
      if (this.matchGameId) {
        try { await api.call("leave_game", { gameId: this.matchGameId }); } catch (_) { /* no-op */ }
      }
      this.matchGameId = null;
      this.refreshHub(true);
    },

    async fillBots() {
      const button = dom.fillBots;
      setButtonLoading(button, true, "آماده‌سازی بازی…");
      try {
        const result = await api.call("fill_bots", { gameId: this.matchGameId });
        clearInterval(this.matchTimer);
        dom.matchModal.classList.add("hidden");
        OnlineGame.begin(result.game);
      } catch (error) { Ludo.showToast(error.message); }
      finally { setButtonLoading(button, false); }
    },

    async joinEvent(eventId, button) {
      setButtonLoading(button, true);
      try { const result = await api.call("join_event", { eventId }); this.consumeHub(result.hub); Ludo.showToast("در رویداد ثبت‌نام شدی! ✦"); }
      catch (error) { Ludo.showToast(error.message); }
      finally { setButtonLoading(button, false); }
    },

    async itemAction(action, key, button) {
      setButtonLoading(button, true);
      try { const result = await api.call(action, { itemKey: key }); this.consumeHub(result.hub); Ludo.showToast(action === "equip_item" ? "ظاهر جدید انتخاب شد." : "آیتم به مجموعه‌ات اضافه شد!"); }
      catch (error) { Ludo.showToast(error.message); }
      finally { setButtonLoading(button, false); }
    },

    openInvite() {
      this.renderInvites();
      dom.inviteModal.classList.remove("hidden");
      $("#userSearchInput").focus();
    },

    async searchUsers(query) {
      dom.userSearchResults.innerHTML = "<p>در حال جستجو…</p>";
      try {
        const result = await api.call("search_users", { q: query }, "GET");
        dom.userSearchResults.innerHTML = result.users.length ? result.users.map(user => `<div class="search-user-row"><span class="invite-user-avatar" style="background:${AVATARS[user.avatar] || AVATARS.blue}">${initials(user.display_name)}</span><span class="invite-copy"><strong>${escapeHTML(user.display_name)}</strong><small>@${escapeHTML(user.username)} • ${Ludo.faNum(user.rating)}</small></span><button data-send-invite="${user.id}">دعوت</button></div>`).join("") : "<p>بازیکنی پیدا نشد.</p>";
        $$('[data-send-invite]').forEach(button => button.onclick = () => this.sendInvite(Number(button.dataset.sendInvite), button));
      } catch (error) { dom.userSearchResults.innerHTML = `<p>${escapeHTML(error.message)}</p>`; }
    },

    async sendInvite(userId, button) {
      setButtonLoading(button, true);
      try { await api.call("send_invite", { userId, table: "friendly" }); button.textContent = "ارسال شد ✓"; Ludo.showToast("دعوت بازی ارسال شد."); }
      catch (error) { Ludo.showToast(error.message); setButtonLoading(button, false); }
    },

    async acceptInvite(inviteId, button) {
      setButtonLoading(button, true);
      try {
        const result = await api.call("accept_invite", { inviteId });
        dom.inviteModal.classList.add("hidden"); dom.inboxModal.classList.add("hidden");
        OnlineGame.begin(result.game);
      } catch (error) { Ludo.showToast(error.message); setButtonLoading(button, false); }
    },

    async joinGroup(groupId, button) {
      setButtonLoading(button, true);
      try { const result = await api.call("join_group", { groupId }); this.consumeHub(result.hub); Ludo.showToast("به گروه پیوستی! ♣"); }
      catch (error) { Ludo.showToast(error.message); }
      finally { setButtonLoading(button, false); }
    },

    async challengeGroup(groupId, button) {
      setButtonLoading(button, true);
      try { const result = await api.call("challenge_group", { groupId }); Ludo.showToast(result.message); }
      catch (error) { Ludo.showToast(error.message); }
      finally { setButtonLoading(button, false); }
    }
  };

  /* =======================================================
     Existing board + authoritative online state adapter
     ======================================================= */
  const OnlineGame = {
    active: false,
    game: null,
    pollTimer: null,
    lastEventSeq: 0,
    lastMessageId: 0,
    chatOpen: false,
    winnerShown: false,

    canAct() {
      if (!this.active || !this.game?.state || !app.user) return false;
      const state = this.game.state;
      const current = state.players[state.currentIndex];
      return current && Number(current.userId) === Number(app.user.id);
    },

    hydrate(state) {
      const engine = new Ludo.LudoEngine(state.players.map(player => player.color));
      engine.players.forEach((player, index) => {
        const remote = state.players[index];
        player.displayName = remote.name;
        player.userId = Number(remote.userId);
        player.isMe = Number(remote.userId) === Number(app.user.id);
        player.isBot = Boolean(remote.isBot);
        player.tokens.forEach((token, tokenIndex) => { token.progress = Number(remote.tokens[tokenIndex]); });
      });
      engine.currentIndex = Number(state.currentIndex);
      engine.phase = state.phase;
      engine.lastRoll = state.die ? Number(state.die) : null;
      engine.sixStreak = Number(state.sixStreak || 0);
      const winner = state.players.find(player => Number(player.userId) === Number(state.winnerUserId));
      engine.winner = winner?.color || null;
      return engine;
    },

    begin(game) {
      this.active = true;
      this.game = game;
      this.lastEventSeq = 0;
      this.lastMessageId = 0;
      this.winnerShown = false;
      clearInterval(app.matchTimer);
      clearInterval(app.hubTimer);
      dom.matchModal.classList.add("hidden");
      dom.hubScreen.classList.add("hidden");
      dom.authScreen.classList.add("hidden");
      dom.startScreen.classList.add("hidden");
      dom.chatButton.classList.remove("hidden");
      dom.onlineBadge.classList.remove("hidden");
      dom.gameScreen.classList.remove("hidden");
      this.applyCosmetics();
      const engine = this.hydrate(game.state);
      Ludo.mountExternalGame(engine);
      this.sync(game, true);
      this.startPolling();
    },

    applyCosmetics() {
      dom.gameScreen.classList.remove("dice-ivory", "dice-lapis", "dice-royal", "token-classic", "token-khatam", "token-neon");
      dom.gameScreen.classList.add(app.user.equippedDice || "dice-ivory", app.user.equippedToken || "token-classic");
    },

    sync(game, initial = false) {
      if (!game?.state) return;
      this.game = game;
      const engine = this.hydrate(game.state);
      if (initial) Ludo.syncExternalGame(engine);
      else Ludo.syncExternalGame(engine);
      this.syncHistory(game.state.history || []);
      this.renderMessages(game.messages || []);
      this.updateStatus();
      if (game.state.winnerUserId && !this.winnerShown) {
        this.winnerShown = true;
        clearInterval(this.pollTimer);
        const winner = game.state.players.find(player => Number(player.userId) === Number(game.state.winnerUserId));
        setTimeout(() => Ludo.showWinner(winner.color), 450);
      }
    },

    syncHistory(history) {
      const unseen = history.filter(item => Number(item.seq) > this.lastEventSeq).sort((a, b) => Number(a.seq) - Number(b.seq));
      unseen.forEach(item => Ludo.addEvent(item.icon, item.text));
      if (history.length) this.lastEventSeq = Math.max(this.lastEventSeq, ...history.map(item => Number(item.seq)));
    },

    updateStatus() {
      const state = this.game.state;
      if (state.winnerUserId) { Ludo.setStatus("بازی به پایان رسید!", "نتیجه در رتبه‌بندی ثبت شد"); Ludo.renderAll(); return; }
      const current = state.players[state.currentIndex];
      if (this.canAct()) {
        if (state.phase === "roll") Ludo.setStatus("نوبت شماست؛ تاس را بینداز!", "حرکت‌ها روی سرور ثبت می‌شوند");
        else Ludo.setStatus(`عدد ${["","یک","دو","سه","چهار","پنج","شش"][state.die]}؛ مهره را انتخاب کن.`, "مهره‌های مجاز حلقه‌ی طلایی دارند");
      } else {
        Ludo.setStatus(`منتظر حرکت ${current.name}…`, current.isBot ? "رقیب آزمایشی در حال تصمیم‌گیری است" : "بازی به‌صورت زنده همگام می‌شود");
      }
      Ludo.renderAll();
    },

    startPolling() {
      clearInterval(this.pollTimer);
      this.pollTimer = setInterval(async () => {
        if (!this.active || Ludo.busy) return;
        try {
          const result = await api.call("game_state", { gameId: this.game.id }, "GET");
          this.sync(result.game);
        } catch (error) {
          if (error.status === 401) this.exitToHub(false);
        }
      }, 1800);
    },

    async animateDie(value) {
      const dice = Ludo.ui.diceButton;
      dice.classList.remove("rolling"); void dice.offsetWidth; dice.classList.add("rolling");
      Ludo.sound.roll();
      let face = 1;
      const ticker = setInterval(() => { face = face % 6 + 1; Ludo.setDiceFace(face); }, 75);
      await Ludo.wait(650);
      clearInterval(ticker); dice.classList.remove("rolling"); Ludo.setDiceFace(value);
    },

    async handleRoll() {
      if (!this.active || Ludo.busy || !this.canAct() || this.game.state.phase !== "roll") return;
      Ludo.setExternalBusy(true);
      Ludo.setStatus("در حال دریافت تاس امن از سرور…", "");
      try {
        const result = await api.call("game_action", { gameId: this.game.id, move: "roll" });
        await this.animateDie(Number(result.result.die));
        this.sync(result.game);
      } catch (error) { Ludo.showToast(error.message); }
      finally { Ludo.setExternalBusy(false); this.updateStatus(); }
    },

    async handleToken(tokenId) {
      if (!this.active || Ludo.busy || !this.canAct() || this.game.state.phase !== "move") return;
      const tokenIndex = Number(tokenId.split("-").pop());
      const oldEngine = Ludo.engine;
      const oldToken = oldEngine.findToken(tokenId);
      if (!oldToken || !oldEngine.isLegalMove(oldToken)) return;
      const oldProgress = oldToken.progress;
      Ludo.setExternalBusy(true);
      Ludo.setStatus("حرکت در حال ثبت روی سرور است…", "");
      try {
        const response = await api.call("game_action", { gameId: this.game.id, move: "token", tokenIndex });
        const target = Number(response.result.new);
        oldEngine.phase = "animating";
        const steps = oldProgress === -1 ? [0] : Array.from({ length: Math.max(0, target - oldProgress) }, (_, index) => oldProgress + index + 1);
        for (let index = 0; index < steps.length; index += 1) {
          oldToken.progress = steps[index]; Ludo.renderTokens(); Ludo.sound.step(index); await Ludo.wait(145);
        }
        this.sync(response.game);
        const newToken = Ludo.engine.findToken(tokenId);
        if (newToken) {
          const coordinate = Ludo.tokenCoordinate(newToken);
          if (response.result.captured) { Ludo.sound.capture(); Ludo.spawnBurst(coordinate, "capture"); Ludo.showToast("حریف را زدی؛ تاس جایزه داری!"); }
          else if (response.result.finished) { Ludo.sound.home(); Ludo.spawnBurst(coordinate, "home"); Ludo.showToast("مهره به خانه رسید!"); }
        }
      } catch (error) { Ludo.showToast(error.message); }
      finally { Ludo.setExternalBusy(false); this.updateStatus(); }
    },

    requestExit() {
      $("#confirmTitle").textContent = "از بازی آنلاین خارج می‌شوی؟";
      $("#confirmModal .confirm-card p").textContent = "خروج در میانه‌ی مسابقه به‌عنوان باخت ثبت می‌شود.";
      $("#confirmRestart").textContent = "بله، خروج";
      $("#confirmModal").classList.remove("hidden");
    },

    async exitToHub(forfeit = true) {
      const gameId = this.game?.id;
      const wasActive = this.active;
      this.deactivate(false);
      $("#confirmModal").classList.add("hidden");
      $("#winnerModal").classList.add("hidden");
      if (wasActive && gameId && forfeit) {
        try { await api.call("leave_game", { gameId }); } catch (_) { /* already finished */ }
      }
      await app.refreshHub(true);
      app.showHub("home");
    },

    async playAgain() {
      const slug = this.game?.tableSlug || "beginner";
      this.deactivate(false);
      $("#winnerModal").classList.add("hidden");
      app.showHub("play");
      await app.refreshHub(true);
      app.joinTable(slug);
    },

    deactivate(localSwitch = false) {
      clearInterval(this.pollTimer);
      this.pollTimer = null;
      this.active = false;
      this.game = null;
      this.chatOpen = false;
      dom.chatDrawer.classList.add("hidden");
      dom.chatButton.classList.add("hidden");
      dom.onlineBadge.classList.add("hidden");
      dom.gameScreen.classList.remove("dice-ivory", "dice-lapis", "dice-royal", "token-classic", "token-khatam", "token-neon");
      $("#confirmTitle").textContent = "بازی از نو شروع شود؟";
      $("#confirmModal .confirm-card p").textContent = "پیشرفت این دور پاک می‌شود و به منوی انتخاب بازیکن برمی‌گردی.";
      $("#confirmRestart").textContent = "بله، از نو";
      if (!localSwitch) dom.gameScreen.classList.add("hidden");
    },

    openChat() {
      if (!this.active) return;
      this.chatOpen = true;
      dom.chatDrawer.classList.remove("hidden");
      dom.chatBadge.classList.add("hidden");
      this.renderMessages(this.game.messages || []);
      if (this.game.freeChat) dom.chatInput.focus();
    },

    closeChat() { this.chatOpen = false; dom.chatDrawer.classList.add("hidden"); },

    renderMessages(messages) {
      const newest = messages.length ? Number(messages[messages.length - 1].id) : 0;
      if (!this.chatOpen && newest > this.lastMessageId && this.lastMessageId > 0) {
        dom.chatBadge.textContent = "!"; dom.chatBadge.classList.remove("hidden");
      }
      this.lastMessageId = Math.max(this.lastMessageId, newest);
      this.game.messages = messages;
      dom.chatMessages.innerHTML = messages.length ? messages.map(message => {
        const mine = Number(message.user_id) === Number(app.user.id);
        return `<div class="chat-message ${mine ? "mine" : ""}"><b>${mine ? "شما" : escapeHTML(message.display_name)}</b><span>${escapeHTML(message.text)}</span><time>${escapeHTML(message.created_at.slice(11,16))}</time></div>`;
      }).join("") : '<div class="chat-empty">هنوز پیامی نیست؛ شما شروع کنید!</div>';
      if (this.chatOpen) dom.chatMessages.scrollTop = dom.chatMessages.scrollHeight;
    },

    async sendChat(text) {
      if (!this.active || !text.trim()) return;
      try {
        const result = await api.call("send_chat", { gameId: this.game.id, text: text.trim() });
        dom.chatInput.value = ""; this.renderMessages(result.messages);
      } catch (error) { Ludo.showToast(error.message); }
    }
  };

  window.OnlineGame = OnlineGame;

  /* =======================================================
     Static interaction bindings
     ======================================================= */
  $$(".auth-tab").forEach(button => button.addEventListener("click", () => {
    $$(".auth-tab").forEach(tab => tab.classList.toggle("active", tab === button));
    dom.loginForm.classList.toggle("hidden", button.dataset.authTab !== "login");
    dom.registerForm.classList.toggle("hidden", button.dataset.authTab !== "register");
    dom.authError.textContent = "";
  }));

  dom.loginForm.addEventListener("submit", async event => {
    event.preventDefault();
    const button = event.submitter; setButtonLoading(button, true);
    const form = new FormData(event.currentTarget);
    try { const result = await api.call("login", Object.fromEntries(form)); app.consumeHub(result.hub); app.showHub(); }
    catch (error) { dom.authError.textContent = error.message; }
    finally { setButtonLoading(button, false); }
  });

  dom.registerForm.addEventListener("submit", async event => {
    event.preventDefault();
    const button = event.submitter; setButtonLoading(button, true);
    const form = new FormData(event.currentTarget);
    try { const result = await api.call("register", Object.fromEntries(form)); app.consumeHub(result.hub); app.showHub(); }
    catch (error) { dom.authError.textContent = error.message; }
    finally { setButtonLoading(button, false); }
  });

  dom.guestLogin.addEventListener("click", async () => {
    if (!app.serverAvailable) { app.showLocal(); return; }
    setButtonLoading(dom.guestLogin, true, "ساخت پروفایل مهمان…");
    try { const result = await api.call("guest_login", { displayName: "مهمان" }); app.consumeHub(result.hub); app.showHub(); }
    catch (error) { dom.authError.textContent = error.message; }
    finally { setButtonLoading(dom.guestLogin, false); }
  });

  $("#offlineFallbackButton").addEventListener("click", () => app.showLocal());
  $("#localModeButton").addEventListener("click", () => app.showLocal());
  dom.localBack.addEventListener("click", () => app.showHub("home"));

  $$(".bottom-nav [data-nav], [data-go-page]").forEach(button => button.addEventListener("click", () => app.goPage(button.dataset.nav || button.dataset.goPage)));
  $$('[data-quick-play]').forEach(button => button.addEventListener("click", () => app.joinTable("beginner", button)));
  $$("[data-ranking]").forEach(button => button.addEventListener("click", () => {
    app.ranking = button.dataset.ranking;
    $$("[data-ranking]").forEach(tab => tab.classList.toggle("active", tab === button));
    app.renderRanking();
  }));

  $("#openProfileButton").addEventListener("click", () => { app.renderProfile(); dom.profileModal.classList.remove("hidden"); });
  $$("[data-item-type]").forEach(button => button.addEventListener("click", () => {
    app.itemType = button.dataset.itemType;
    $$("[data-item-type]").forEach(tab => tab.classList.toggle("active", tab === button));
    app.renderItems(); app.bindDynamicActions();
  }));
  $("#logoutButton").addEventListener("click", async () => {
    try { await api.call("logout"); } catch (_) { /* no-op */ }
    app.hub = null; app.user = null; dom.profileModal.classList.add("hidden"); app.showAuth();
    const boot = await api.bootstrap(); api.csrf = boot.csrf;
  });

  $("#openInviteButton").addEventListener("click", () => app.openInvite());
  $("#hubInboxButton").addEventListener("click", () => { app.renderInvites(); dom.inboxModal.classList.remove("hidden"); });
  $("#userSearchForm").addEventListener("submit", event => { event.preventDefault(); app.searchUsers($("#userSearchInput").value.trim()); });
  $("#createGroupButton").addEventListener("click", () => dom.groupModal.classList.remove("hidden"));
  $("#createGroupForm").addEventListener("submit", async event => {
    event.preventDefault(); const button = event.submitter; setButtonLoading(button, true); const form = new FormData(event.currentTarget);
    try { const result = await api.call("create_group", Object.fromEntries(form)); app.consumeHub(result.hub); dom.groupModal.classList.add("hidden"); Ludo.showToast("گروه جدید ساخته شد! ♣"); }
    catch (error) { Ludo.showToast(error.message); }
    finally { setButtonLoading(button, false); }
  });

  $$('[data-online-close]').forEach(button => button.addEventListener("click", () => button.closest(".modal-backdrop").classList.add("hidden")));
  [dom.profileModal, dom.inviteModal, dom.groupModal, dom.inboxModal].forEach(modal => modal.addEventListener("click", event => { if (event.target === modal) modal.classList.add("hidden"); }));

  $("#cancelMatchButton").addEventListener("click", () => app.cancelMatch());
  dom.fillBots.addEventListener("click", () => app.fillBots());
  dom.chatButton.addEventListener("click", () => OnlineGame.openChat());
  $("#closeChatButton").addEventListener("click", () => OnlineGame.closeChat());
  dom.chatDrawer.addEventListener("click", event => { if (event.target === dom.chatDrawer) OnlineGame.closeChat(); });
  dom.chatForm.addEventListener("submit", event => { event.preventDefault(); OnlineGame.sendChat(dom.chatInput.value); });
  dom.quickChats.innerHTML = QUICK_CHATS.map(message => `<button type="button">${message}</button>`).join("");
  dom.quickChats.querySelectorAll("button").forEach(button => button.addEventListener("click", () => OnlineGame.sendChat(button.textContent)));

  // Free chat is enabled only on designated tables; quick replies remain available everywhere.
  const originalOpenChat = OnlineGame.openChat.bind(OnlineGame);
  OnlineGame.openChat = function openChatWithPolicy() {
    originalOpenChat();
    const free = Boolean(this.game?.freeChat);
    dom.chatForm.classList.toggle("hidden", !free);
    dom.chatRestriction.textContent = free ? "چت آزاد این میز فعال است." : "در این میز فقط پیام‌های آماده قابل ارسال هستند.";
  };

  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !dom.chatDrawer.classList.contains("hidden")) OnlineGame.closeChat();
  });

  // PWA installation: the button appears only when the browser supports installation.
  let installPrompt = null;
  const installButton = $("#installAppButton");
  window.addEventListener("beforeinstallprompt", event => {
    event.preventDefault();
    installPrompt = event;
    installButton.classList.remove("hidden");
  });
  installButton.addEventListener("click", async () => {
    if (!installPrompt) return;
    installPrompt.prompt();
    await installPrompt.userChoice;
    installPrompt = null;
    installButton.classList.add("hidden");
  });
  window.addEventListener("appinstalled", () => {
    installPrompt = null;
    installButton.classList.add("hidden");
    Ludo.showToast("منچرز روی دستگاه نصب شد! ✦");
  });
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
  }

  app.boot();
})();
