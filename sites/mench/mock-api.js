"use strict";

(() => {
  const LS = "mench.store.v1";
  const COLORS = ["red", "green", "yellow", "blue"];
  const STARTS = { red: 0, green: 13, yellow: 26, blue: 39 };
  const SAFE = [0, 8, 13, 21, 26, 34, 39, 47];
  const QUICK = ["سلام!", "آفرین!", "چه شانسی!", "نوبت توئه", "بازی خوبی بود", "موفق باشی", "شش بیار!"];
  const DIE = ["", "یک", "دو", "سه", "چهار", "پنج", "شش"];

  function now() {
    const d = new Date();
    const p = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
  }

  function mondayRange() {
    const d = new Date();
    const day = d.getDay() || 7;
    const start = new Date(d);
    start.setDate(d.getDate() - day + 1);
    start.setHours(0, 0, 0, 0);
    const end = new Date(start);
    end.setDate(start.getDate() + 7);
    end.setSeconds(-1);
    return { start: nowFrom(start), end: nowFrom(end) };
  }

  function nowFrom(d) {
    const p = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
  }

  function seed() {
    const week = mondayRange();
    const users = [
      { id: 1, username: "ava_78", displayName: "آوا", password: "", avatar: "magenta", coins: 500, rating: 1328, weeklyPoints: 480, xp: 200, wins: 18, losses: 7, beginnerGames: 5, equippedToken: "token-classic", equippedDice: "dice-ivory", isBot: false },
      { id: 2, username: "arman_m", displayName: "آرمان", password: "", avatar: "turquoise", coins: 500, rating: 1285, weeklyPoints: 430, xp: 180, wins: 15, losses: 6, beginnerGames: 5, equippedToken: "token-classic", equippedDice: "dice-ivory", isBot: false },
      { id: 3, username: "sara_sh", displayName: "سارا", password: "", avatar: "gold", coins: 500, rating: 1210, weeklyPoints: 350, xp: 140, wins: 11, losses: 5, beginnerGames: 4, equippedToken: "token-classic", equippedDice: "dice-ivory", isBot: false },
      { id: 4, username: "parsa_x", displayName: "پارسا", password: "", avatar: "blue", coins: 500, rating: 1170, weeklyPoints: 310, xp: 120, wins: 9, losses: 7, beginnerGames: 3, equippedToken: "token-classic", equippedDice: "dice-ivory", isBot: false },
      { id: 5, username: "nilo_game", displayName: "نیلوفر", password: "", avatar: "violet", coins: 500, rating: 1115, weeklyPoints: 260, xp: 100, wins: 8, losses: 4, beginnerGames: 3, equippedToken: "token-classic", equippedDice: "dice-ivory", isBot: false },
      { id: 101, username: "bot_shir", displayName: "شیر پارسی", password: "", avatar: "gold", coins: 0, rating: 980, weeklyPoints: 0, xp: 0, wins: 0, losses: 0, beginnerGames: 9, equippedToken: "token-classic", equippedDice: "dice-ivory", isBot: true },
      { id: 102, username: "bot_simin", displayName: "سیمین", password: "", avatar: "turquoise", coins: 0, rating: 980, weeklyPoints: 0, xp: 0, wins: 0, losses: 0, beginnerGames: 9, equippedToken: "token-classic", equippedDice: "dice-ivory", isBot: true },
      { id: 103, username: "bot_azar", displayName: "آذر", password: "", avatar: "magenta", coins: 0, rating: 980, weeklyPoints: 0, xp: 0, wins: 0, losses: 0, beginnerGames: 9, equippedToken: "token-classic", equippedDice: "dice-ivory", isBot: true },
      { id: 104, username: "bot_arya", displayName: "آریا", password: "", avatar: "blue", coins: 0, rating: 980, weeklyPoints: 0, xp: 0, wins: 0, losses: 0, beginnerGames: 9, equippedToken: "token-classic", equippedDice: "dice-ivory", isBot: true },
    ];
    return {
      nextId: 200,
      sessionUserId: null,
      users,
      tables: [
        { slug: "beginner", title: "میز مبتدی", subtitle: "شروع رایگان و رقابت سریع دونفره", mode: "public", entryFee: 0, minBeginnerGames: 0, maxPlayers: 2, freeChat: false, accent: "turquoise" },
        { slug: "pro", title: "میز حرفه‌ای", subtitle: "رقابت چهارنفره برای منچرزهای باتجربه", mode: "public", entryFee: 120, minBeginnerGames: 3, maxPlayers: 4, freeChat: false, accent: "magenta" },
        { slug: "luxury", title: "میز لوکس", subtitle: "جایزه بزرگ، ظاهر ویژه و چت آزاد", mode: "public", entryFee: 250, minBeginnerGames: 3, maxPlayers: 4, freeChat: true, accent: "gold" },
        { slug: "friendly", title: "بازی دوستانه", subtitle: "دعوت مستقیم از دوستان با چت آزاد", mode: "private", entryFee: 0, minBeginnerGames: 0, maxPlayers: 2, freeChat: true, accent: "blue" },
        { slug: "event-luxury", title: "رویداد تیمی لوکس", subtitle: "رقابت گروهی هفتگی با چت آزاد", mode: "event", entryFee: 80, minBeginnerGames: 3, maxPlayers: 4, freeChat: true, accent: "violet" },
      ],
      items: [
        { item_key: "token-classic", title: "مهره کلاسیک", type: "token", price: 0, rarity: "معمولی", preview: "#18b8ad" },
        { item_key: "token-khatam", title: "مهره خاتم", type: "token", price: 280, rarity: "کمیاب", preview: "#d9aa3f" },
        { item_key: "token-neon", title: "مهره فیروزه‌ای", type: "token", price: 420, rarity: "حماسی", preview: "#22e0d0" },
        { item_key: "dice-ivory", title: "تاس عاجی", type: "dice", price: 0, rarity: "معمولی", preview: "#fffaf0" },
        { item_key: "dice-lapis", title: "تاس لاجورد", type: "dice", price: 320, rarity: "کمیاب", preview: "#153f8a" },
        { item_key: "dice-royal", title: "تاس شاهانه", type: "dice", price: 550, rarity: "افسانه‌ای", preview: "#a92364" },
      ],
      userItems: {},
      events: [
        { id: 1, slug: "weekly-crown", title: "جام هفتگی فیروزه", description: "با هر برد امتیاز بگیر و تا پایان هفته صدرنشین شو.", kind: "weekly", reward: "۱۲۰۰ سکه + تاس لاجورد", starts_at: week.start, ends_at: week.end, accent: "turquoise", joined: [], scores: {} },
        { id: 2, slug: "team-luxury", title: "نبرد گروهی لوکس", description: "همراه اعضای گروه، برای نشان زرین رقابت کنید.", kind: "team", reward: "نشان زرین گروهی", starts_at: week.start, ends_at: week.end, accent: "magenta", joined: [], scores: {} },
      ],
      groups: [
        { id: 1, name: "لاجوردی‌ها", tag: "LAJ", ownerId: 1, score: 2450, wins: 21, members: [{ userId: 1, role: "owner" }] },
        { id: 2, name: "شیرهای پارس", tag: "PRS", ownerId: 2, score: 2260, wins: 18, members: [{ userId: 2, role: "owner" }] },
      ],
      invites: [],
      games: [],
      messages: [],
    };
  }

  function load() {
    try {
      const raw = localStorage.getItem(LS);
      if (raw) return JSON.parse(raw);
    } catch (_) { /* ignore */ }
    const data = seed();
    save(data);
    return data;
  }

  function save(db) {
    localStorage.setItem(LS, JSON.stringify(db));
  }

  function fail(message, status = 400, code = null) {
    const err = new Error(message);
    err.status = status;
    err.code = code;
    throw err;
  }

  function publicUser(u) {
    return {
      id: u.id, username: u.username, displayName: u.displayName, avatar: u.avatar,
      coins: u.coins, rating: u.rating, weeklyPoints: u.weeklyPoints, xp: u.xp,
      wins: u.wins, losses: u.losses, beginnerGames: u.beginnerGames,
      equippedToken: u.equippedToken, equippedDice: u.equippedDice,
    };
  }

  function userById(db, id) { return db.users.find((u) => u.id === Number(id)); }

  function currentUser(db, required = true) {
    const u = userById(db, db.sessionUserId);
    if (!u || u.isBot) {
      if (required) fail("برای ادامه وارد حساب شوید.", 401, "auth");
      return null;
    }
    return u;
  }

  function colorsFor(count) {
    if (count === 2) return ["red", "yellow"];
    if (count === 3) return ["red", "green", "yellow"];
    return COLORS;
  }

  function grantStarter(db, userId) {
    db.userItems[userId] = db.userItems[userId] || [];
    ["token-classic", "dice-ivory"].forEach((k) => {
      if (!db.userItems[userId].includes(k)) db.userItems[userId].push(k);
    });
  }

  function hubData(db, user) {
    const tables = db.tables.map((t) => ({
      ...t,
      locked: user.beginnerGames < t.minBeginnerGames,
    }));
    const events = db.events.map((e) => ({
      ...e,
      joined: e.joined.includes(user.id),
      participants: e.joined.length,
    }));
    const humans = db.users.filter((u) => !u.isBot);
    const global = [...humans].sort((a, b) => b.rating - a.rating || b.wins - a.wins).slice(0, 20)
      .map((u) => ({ id: u.id, display_name: u.displayName, username: u.username, avatar: u.avatar, rating: u.rating, wins: u.wins }));
    const weekly = [...humans].sort((a, b) => b.weeklyPoints - a.weeklyPoints || b.rating - a.rating).slice(0, 20)
      .map((u) => ({ id: u.id, display_name: u.displayName, username: u.username, avatar: u.avatar, weekly_points: u.weeklyPoints, rating: u.rating }));
    const owned = db.userItems[user.id] || [];
    const items = db.items.map((i) => ({
      ...i,
      owned: owned.includes(i.item_key) || i.price === 0,
      equipped: i.item_key === user.equippedToken || i.item_key === user.equippedDice,
    }));
    const groups = db.groups.map((g) => ({ ...g, members: g.members.length, score: g.score }));
    const mine = db.groups.find((g) => g.members.some((m) => m.userId === user.id));
    const myGroup = mine ? { ...mine, role: mine.members.find((m) => m.userId === user.id).role, members: mine.members.length } : null;
    const invites = db.invites.filter((i) => i.toUserId === user.id && i.status === "pending").map((i) => {
      const from = userById(db, i.fromUserId);
      return { id: i.id, table_slug: i.tableSlug, created_at: i.createdAt, display_name: from?.displayName, username: from?.username };
    });
    const activeGames = db.games.filter((g) => g.players.some((p) => p.userId === user.id) && ["waiting", "playing"].includes(g.status))
      .map((g) => ({ id: g.id, status: g.status, table_slug: g.tableSlug, title: db.tables.find((t) => t.slug === g.tableSlug)?.title, updated_at: g.updatedAt }));
    return {
      user: publicUser(user), tables, events,
      leaderboards: { global, weekly },
      items, groups, myGroup, invites, activeGames,
    };
  }

  function createState(players) {
    return {
      version: 1, currentIndex: 0, phase: "roll", die: null, sixStreak: 0,
      winnerUserId: null, turnNumber: 1, eventSeq: 1,
      history: [{ seq: 1, icon: "✦", text: "بازی آغاز شد." }],
      players: players.map((p) => ({
        userId: p.userId, name: p.displayName, color: p.color, isBot: p.isBot, tokens: [-1, -1, -1, -1],
      })),
    };
  }

  function addHistory(state, icon, text) {
    state.eventSeq += 1;
    state.history.unshift({ seq: state.eventSeq, icon, text });
    state.history = state.history.slice(0, 12);
  }

  function globalCell(color, progress) {
    if (progress < 0 || progress > 51) return null;
    return (STARTS[color] + progress) % 52;
  }

  function legalIndexes(player, die) {
    const legal = [];
    player.tokens.forEach((progress, index) => {
      if (progress === -1 && die === 6) legal.push(index);
      else if (progress >= 0 && progress < 57 && progress + die <= 57) legal.push(index);
    });
    return legal;
  }

  function advance(state) {
    state.currentIndex = (state.currentIndex + 1) % state.players.length;
    state.phase = "roll";
    state.die = null;
    state.sixStreak = 0;
    state.turnNumber += 1;
  }

  function rollState(state, userId) {
    const player = state.players[state.currentIndex];
    if (Number(player.userId) !== Number(userId)) fail("اکنون نوبت شما نیست.", 409, "turn");
    if (state.phase !== "roll") fail("ابتدا مهره‌ی قابل حرکت را انتخاب کنید.", 409, "phase");
    const die = 1 + Math.floor(Math.random() * 6);
    state.die = die;
    state.sixStreak = die === 6 ? state.sixStreak + 1 : 0;
    addHistory(state, "◇", `${player.name} عدد ${DIE[die]} آورد.`);
    if (state.sixStreak >= 3) {
      addHistory(state, "!", `سه شش پیاپی؛ نوبت ${player.name} سوخت.`);
      advance(state);
      return die;
    }
    const legal = legalIndexes(player, die);
    if (legal.length) {
      state.phase = "move";
      state.legalTokens = legal;
    } else if (die === 6) {
      state.phase = "roll";
      state.legalTokens = [];
      addHistory(state, "↻", "حرکتی ممکن نبود؛ جایزه‌ی شش باقی ماند.");
    } else {
      addHistory(state, "—", `${player.name} حرکت ممکنی نداشت.`);
      advance(state);
    }
    return die;
  }

  function moveState(state, userId, tokenIndex) {
    const playerIndex = state.currentIndex;
    const player = state.players[playerIndex];
    if (Number(player.userId) !== Number(userId)) fail("اکنون نوبت شما نیست.", 409, "turn");
    if (state.phase !== "move") fail("اکنون باید تاس بیندازید.", 409, "phase");
    const die = Number(state.die);
    const legal = legalIndexes(player, die);
    if (!legal.includes(tokenIndex)) fail("این مهره با عدد تاس قابل حرکت نیست.", 422, "move");
    const old = player.tokens[tokenIndex];
    player.tokens[tokenIndex] = old === -1 ? 0 : old + die;
    const newProgress = player.tokens[tokenIndex];
    const cell = globalCell(player.color, newProgress);
    let captured = 0;
    if (cell !== null && !SAFE.includes(cell)) {
      state.players.forEach((opp, oi) => {
        if (oi === playerIndex) return;
        opp.tokens.forEach((prog, ti) => {
          if (globalCell(opp.color, prog) === cell) {
            opp.tokens[ti] = -1;
            captured += 1;
          }
        });
      });
    }
    if (captured) addHistory(state, "×", `${player.name} مهره‌ی حریف را زد و تاس جایزه گرفت.`);
    if (newProgress === 57) addHistory(state, "◆", `یک مهره‌ی ${player.name} به پایان رسید.`);
    const won = player.tokens.every((v) => v === 57);
    if (won) {
      state.winnerUserId = player.userId;
      state.phase = "won";
      addHistory(state, "✦", `${player.name} برنده‌ی بازی شد!`);
    } else if (die === 6 || captured > 0) {
      state.phase = "roll";
      state.die = null;
      delete state.legalTokens;
    } else {
      advance(state);
    }
    return { old, new: newProgress, captured, finished: newProgress === 57 };
  }

  function chooseBot(state) {
    const player = state.players[state.currentIndex];
    const legal = legalIndexes(player, Number(state.die));
    let best = legal[0], bestScore = -999;
    legal.forEach((index) => {
      const old = player.tokens[index];
      const target = old === -1 ? 0 : old + Number(state.die);
      let score = target;
      if (target === 57) score += 1000;
      if (old === -1) score += 80;
      const cell = globalCell(player.color, target);
      if (cell !== null && !SAFE.includes(cell)) {
        state.players.forEach((opp) => {
          if (opp.userId === player.userId) return;
          opp.tokens.forEach((p) => { if (globalCell(opp.color, p) === cell) score += 600; });
        });
      }
      if (score > bestScore) { bestScore = score; best = index; }
    });
    return best;
  }

  function runBots(state) {
    let guard = 0;
    while (!state.winnerUserId && state.players[state.currentIndex]?.isBot && guard++ < 45) {
      const bot = state.players[state.currentIndex];
      if (state.phase === "roll") rollState(state, bot.userId);
      if (state.phase === "move" && Number(state.players[state.currentIndex].userId) === Number(bot.userId)) {
        moveState(state, bot.userId, chooseBot(state));
      }
    }
  }

  function finalize(db, game) {
    if (game.status === "finished" || !game.state?.winnerUserId) return;
    game.status = "finished";
    game.finishedAt = now();
    const winnerId = Number(game.state.winnerUserId);
    game.players.forEach((p) => {
      if (p.isBot) return;
      const u = userById(db, p.userId);
      if (!u) return;
      const win = u.id === winnerId;
      if (win) { u.wins += 1; u.rating += 24; u.weeklyPoints += 30; u.xp += 60; u.coins += 180; }
      else { u.losses += 1; u.rating = Math.max(800, u.rating - 12); u.weeklyPoints += 8; u.xp += 20; u.coins += 35; }
      if (game.tableSlug === "beginner") u.beginnerGames += 1;
      db.events.forEach((e) => {
        if (e.joined.includes(u.id)) e.scores[u.id] = (e.scores[u.id] || 0) + (win ? 30 : 8);
      });
      const g = db.groups.find((gr) => gr.members.some((m) => m.userId === u.id));
      if (g) { g.score += win ? 30 : 5; if (win) g.wins += 1; }
    });
  }

  function gameSummary(db, game, viewerId) {
    if (!game.players.some((p) => p.userId === viewerId)) fail("شما عضو این بازی نیستید.", 403);
    const table = db.tables.find((t) => t.slug === game.tableSlug);
    return {
      id: game.id, status: game.status, tableSlug: game.tableSlug, title: table?.title,
      maxPlayers: game.maxPlayers, freeChat: Boolean(table?.freeChat), accent: table?.accent,
      players: game.players.map((p) => ({
        userId: p.userId, color: p.color, seat: p.seat, isBot: p.isBot,
        display_name: p.displayName, avatar: p.avatar,
        equipped_token: p.equippedToken, equipped_dice: p.equippedDice,
      })),
      state: game.state, updatedAt: game.updatedAt, createdBy: game.createdBy,
    };
  }

  function messagesFor(db, gameId) {
    return db.messages.filter((m) => m.gameId === gameId).slice(-40);
  }

  function persistScores(db, user) {
    try {
      const scores = JSON.parse(localStorage.getItem("mench.scores") || "[]");
      const row = scores.find((s) => s.username === user.username);
      if (row) { row.wins = user.wins; row.losses = user.losses; row.rating = user.rating; }
      else scores.push({ username: user.username, displayName: user.displayName, wins: user.wins, losses: user.losses, rating: user.rating });
      localStorage.setItem("mench.scores", JSON.stringify(scores));
    } catch (_) { /* ignore */ }
  }

  function handle(action, data) {
    const db = load();
    switch (action) {
      case "bootstrap": {
        const user = currentUser(db, false);
        return { ok: true, csrf: "local", authenticated: Boolean(user), hub: user ? hubData(db, user) : null };
      }
      case "guest_login": {
        const suffix = Math.random().toString(16).slice(2, 8);
        const name = (data.displayName || "مهمان").slice(0, 24);
        const id = db.nextId++;
        const user = {
          id, username: "guest_" + suffix, displayName: name + " " + (10 + Math.floor(Math.random() * 90)),
          password: "", avatar: ["turquoise", "magenta", "blue", "gold"][Math.floor(Math.random() * 4)],
          coins: 500, rating: 1000, weeklyPoints: 0, xp: 0, wins: 0, losses: 0, beginnerGames: 0,
          equippedToken: "token-classic", equippedDice: "dice-ivory", isBot: false,
        };
        db.users.push(user); grantStarter(db, id); db.sessionUserId = id; save(db);
        return { ok: true, csrf: "local", hub: hubData(db, user) };
      }
      case "register": {
        const username = String(data.username || "").trim().toLowerCase();
        const displayName = String(data.displayName || "").trim();
        const password = String(data.password || "");
        if (!/^[a-zA-Z0-9_]{3,20}$/.test(username)) fail("نام کاربری باید ۳ تا ۲۰ حرف انگلیسی، عدد یا زیرخط باشد.");
        if (displayName.length < 2 || displayName.length > 24) fail("نام نمایشی باید بین ۲ تا ۲۴ نویسه باشد.");
        if (password.length < 6) fail("رمز عبور باید حداقل ۶ نویسه باشد.");
        if (db.users.some((u) => u.username === username)) fail("این نام کاربری قبلاً ثبت شده است.", 409);
        const id = db.nextId++;
        const user = {
          id, username, displayName, password, avatar: "turquoise",
          coins: 500, rating: 1000, weeklyPoints: 0, xp: 0, wins: 0, losses: 0, beginnerGames: 0,
          equippedToken: "token-classic", equippedDice: "dice-ivory", isBot: false,
        };
        db.users.push(user); grantStarter(db, id); db.sessionUserId = id; save(db);
        return { ok: true, csrf: "local", hub: hubData(db, user) };
      }
      case "login": {
        const username = String(data.username || "").trim().toLowerCase();
        const password = String(data.password || "");
        const user = db.users.find((u) => u.username === username && !u.isBot);
        if (!user || !user.password || user.password !== password) fail("نام کاربری یا رمز عبور درست نیست.", 401);
        db.sessionUserId = user.id; save(db);
        return { ok: true, csrf: "local", hub: hubData(db, user) };
      }
      case "logout": {
        db.sessionUserId = null; save(db);
        return { ok: true };
      }
      case "hub": {
        const user = currentUser(db);
        return { ok: true, csrf: "local", hub: hubData(db, user) };
      }
      case "join_table": {
        const user = currentUser(db);
        const slug = data.table || "beginner";
        const table = db.tables.find((t) => t.slug === slug);
        if (!table) fail("این میز وجود ندارد.", 404);
        if (user.beginnerGames < table.minBeginnerGames) fail("برای ورود به این میز باید سه بار در میز مبتدی بازی کنید.", 403, "locked");
        if (user.coins < table.entryFee) fail("سکه‌ی کافی برای ورود به این میز ندارید.", 403, "coins");
        let game = db.games.find((g) => g.tableSlug === slug && g.status === "waiting" && !g.players.some((p) => p.userId === user.id) && g.players.length < g.maxPlayers);
        if (!game) {
          game = {
            id: db.nextId++, tableSlug: slug, status: "waiting", maxPlayers: table.maxPlayers,
            createdBy: user.id, players: [], state: null, updatedAt: now(),
          };
          db.games.push(game);
        }
        const colors = colorsFor(table.maxPlayers);
        const seat = game.players.length;
        game.players.push({
          userId: user.id, color: colors[seat], seat, isBot: false,
          displayName: user.displayName, avatar: user.avatar,
          equippedToken: user.equippedToken, equippedDice: user.equippedDice,
        });
        if (table.entryFee > 0) user.coins -= table.entryFee;
        if (game.players.length >= game.maxPlayers) {
          game.status = "playing";
          game.state = createState(game.players);
          runBots(game.state);
        }
        game.updatedAt = now();
        save(db);
        return { ok: true, game: gameSummary(db, game, user.id) };
      }
      case "fill_bots": {
        const user = currentUser(db);
        const game = db.games.find((g) => g.id === Number(data.gameId));
        if (!game || game.status !== "waiting") fail("این مسابقه دیگر در انتظار بازیکن نیست.", 409);
        if (game.createdBy !== user.id) fail("فقط سازنده‌ی میز می‌تواند رقیب آزمایشی اضافه کند.", 403);
        const colors = colorsFor(game.maxPlayers);
        const bots = db.users.filter((u) => u.isBot);
        while (game.players.length < game.maxPlayers) {
          const bot = bots[game.players.length % bots.length];
          game.players.push({
            userId: bot.id, color: colors[game.players.length], seat: game.players.length, isBot: true,
            displayName: bot.displayName, avatar: bot.avatar,
            equippedToken: bot.equippedToken, equippedDice: bot.equippedDice,
          });
        }
        game.status = "playing";
        game.state = createState(game.players);
        runBots(game.state);
        game.updatedAt = now();
        save(db);
        return { ok: true, game: gameSummary(db, game, user.id) };
      }
      case "game_state": {
        const user = currentUser(db);
        const game = db.games.find((g) => g.id === Number(data.gameId));
        if (!game) fail("بازی پیدا نشد.", 404);
        const summary = gameSummary(db, game, user.id);
        summary.messages = messagesFor(db, game.id);
        return { ok: true, game: summary };
      }
      case "game_action": {
        const user = currentUser(db);
        const game = db.games.find((g) => g.id === Number(data.gameId));
        if (!game || game.status !== "playing") fail("این بازی فعال نیست.", 409);
        if (!game.players.some((p) => p.userId === user.id)) fail("شما عضو این بازی نیستید.", 403);
        let result = null;
        if (data.move === "roll") result = { die: rollState(game.state, user.id) };
        else if (data.move === "token") result = moveState(game.state, user.id, Number(data.tokenIndex));
        else fail("عملیات بازی نامعتبر است.");
        runBots(game.state);
        finalize(db, game);
        persistScores(db, user);
        game.updatedAt = now();
        save(db);
        const summary = gameSummary(db, game, user.id);
        summary.messages = messagesFor(db, game.id);
        return { ok: true, result, game: summary };
      }
      case "send_chat": {
        const user = currentUser(db);
        const game = db.games.find((g) => g.id === Number(data.gameId));
        if (!game) fail("بازی پیدا نشد.", 404);
        const table = db.tables.find((t) => t.slug === game.tableSlug);
        const text = String(data.text || "").trim();
        if (!text || text.length > 180) fail("پیام باید بین ۱ تا ۱۸۰ نویسه باشد.");
        if (!table?.freeChat && !QUICK.includes(text)) fail("در این میز فقط پیام‌های آماده قابل ارسال است.", 403);
        db.messages.push({
          id: db.nextId++, gameId: game.id, user_id: user.id, text,
          kind: "chat", created_at: now(), display_name: user.displayName, avatar: user.avatar,
        });
        save(db);
        return { ok: true, messages: messagesFor(db, game.id) };
      }
      case "leave_game": {
        const user = currentUser(db);
        const game = db.games.find((g) => g.id === Number(data.gameId));
        if (!game) return { ok: true };
        if (game.status === "waiting") {
          game.players = game.players.filter((p) => p.userId !== user.id);
          if (!game.players.length) db.games = db.games.filter((g) => g.id !== game.id);
        } else if (game.status === "playing" && game.state) {
          const other = game.state.players.find((p) => !p.isBot && p.userId !== user.id) || game.state.players.find((p) => p.userId !== user.id);
          game.state.winnerUserId = other?.userId || null;
          game.state.phase = "won";
          addHistory(game.state, "!", `${user.displayName} از بازی خارج شد.`);
          finalize(db, game);
        }
        save(db);
        return { ok: true };
      }
      case "join_event": {
        const user = currentUser(db);
        const event = db.events.find((e) => e.id === Number(data.eventId));
        if (!event) fail("این رویداد به پایان رسیده است.", 404);
        if (!event.joined.includes(user.id)) event.joined.push(user.id);
        save(db);
        return { ok: true, hub: hubData(db, user) };
      }
      case "purchase_item": {
        const user = currentUser(db);
        const item = db.items.find((i) => i.item_key === data.itemKey);
        if (!item) fail("آیتم پیدا نشد.", 404);
        const owned = db.userItems[user.id] || [];
        if (owned.includes(item.item_key)) fail("این آیتم را از قبل دارید.", 409);
        if (user.coins < item.price) fail("سکه‌ی کافی ندارید.", 403, "coins");
        user.coins -= item.price;
        db.userItems[user.id] = [...owned, item.item_key];
        save(db);
        return { ok: true, hub: hubData(db, user) };
      }
      case "equip_item": {
        const user = currentUser(db);
        const item = db.items.find((i) => i.item_key === data.itemKey);
        if (!item) fail("ابتدا این آیتم را تهیه کنید.", 403);
        if (item.type === "dice") user.equippedDice = item.item_key;
        else user.equippedToken = item.item_key;
        save(db);
        return { ok: true, hub: hubData(db, user) };
      }
      case "search_users": {
        const user = currentUser(db);
        const q = String(data.q || data.query || "").trim();
        if (q.length < 2) return { ok: true, users: [] };
        const users = db.users.filter((u) => !u.isBot && u.id !== user.id && (u.username.includes(q.toLowerCase()) || u.displayName.includes(q)))
          .sort((a, b) => b.rating - a.rating).slice(0, 12)
          .map((u) => ({ id: u.id, username: u.username, display_name: u.displayName, avatar: u.avatar, rating: u.rating }));
        return { ok: true, users };
      }
      case "send_invite": {
        const user = currentUser(db);
        const targetId = Number(data.userId);
        if (targetId === user.id) fail("نمی‌توانید خودتان را دعوت کنید.");
        const target = userById(db, targetId);
        if (!target || target.isBot) fail("بازیکن پیدا نشد.", 404);
        db.invites.push({
          id: db.nextId++, fromUserId: user.id, toUserId: targetId,
          tableSlug: ["friendly", "luxury"].includes(data.table) ? data.table : "friendly",
          status: "pending", createdAt: now(),
        });
        save(db);
        return { ok: true, message: "دعوت بازی ارسال شد." };
      }
      case "accept_invite": {
        const user = currentUser(db);
        const invite = db.invites.find((i) => i.id === Number(data.inviteId) && i.toUserId === user.id && i.status === "pending");
        if (!invite) fail("دعوت معتبر نیست.", 404);
        const from = userById(db, invite.fromUserId);
        const game = {
          id: db.nextId++, tableSlug: invite.tableSlug, status: "playing", maxPlayers: 2,
          createdBy: from.id, updatedAt: now(),
          players: [
            { userId: from.id, color: "red", seat: 0, isBot: false, displayName: from.displayName, avatar: from.avatar, equippedToken: from.equippedToken, equippedDice: from.equippedDice },
            { userId: user.id, color: "yellow", seat: 1, isBot: false, displayName: user.displayName, avatar: user.avatar, equippedToken: user.equippedToken, equippedDice: user.equippedDice },
          ],
        };
        game.state = createState(game.players);
        invite.status = "accepted";
        db.games.push(game);
        save(db);
        return { ok: true, game: gameSummary(db, game, user.id) };
      }
      case "create_group": {
        const user = currentUser(db);
        const name = String(data.name || "").trim();
        const tag = String(data.tag || "").trim().toUpperCase();
        if (name.length < 3 || name.length > 24) fail("نام گروه باید بین ۳ تا ۲۴ نویسه باشد.");
        if (!/^[A-Z0-9]{2,5}$/.test(tag)) fail("نشان گروه باید ۲ تا ۵ حرف انگلیسی یا عدد باشد.");
        if (db.groups.some((g) => g.members.some((m) => m.userId === user.id))) fail("شما همین حالا عضو یک گروه هستید.", 409);
        if (db.groups.some((g) => g.name === name || g.tag === tag)) fail("نام یا نشان گروه قبلاً استفاده شده است.", 409);
        db.groups.push({ id: db.nextId++, name, tag, ownerId: user.id, score: 0, wins: 0, members: [{ userId: user.id, role: "owner" }] });
        save(db);
        return { ok: true, hub: hubData(db, user) };
      }
      case "join_group": {
        const user = currentUser(db);
        if (db.groups.some((g) => g.members.some((m) => m.userId === user.id))) fail("امکان عضویت در این گروه وجود ندارد؛ شاید از قبل عضو گروهی هستید.", 409);
        const group = db.groups.find((g) => g.id === Number(data.groupId));
        if (!group) fail("گروه پیدا نشد.", 404);
        group.members.push({ userId: user.id, role: "member" });
        save(db);
        return { ok: true, hub: hubData(db, user) };
      }
      case "challenge_group": {
        const user = currentUser(db);
        const mine = db.groups.find((g) => g.members.some((m) => m.userId === user.id));
        if (!mine) fail("ابتدا عضو یک گروه شوید.", 403);
        if (mine.id === Number(data.groupId)) fail("گروه خودتان را نمی‌توانید به چالش بکشید.");
        return { ok: true, message: "درخواست رقابت گروهی ارسال شد." };
      }
      default:
        fail("درخواست ناشناخته است.", 404);
    }
  }

  window.MenchAPI = {
    async bootstrap() {
      return handle("bootstrap", {});
    },
    async call(action, payload = {}) {
      return handle(action, payload);
    },
  };
})();
