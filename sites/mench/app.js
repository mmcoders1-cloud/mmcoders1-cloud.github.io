"use strict";

/* =========================================================
   ثابت‌های تخته و داده‌های بازیکنان
   منطق بازی از لایه‌ی نمایش جدا نگه داشته شده است تا انتقال
   آن به نسخه‌های آینده (آنلاین یا Unity) ساده باشد.
   ========================================================= */

const MAIN_PATH = [
  [6, 1], [6, 2], [6, 3], [6, 4], [6, 5], [5, 6], [4, 6], [3, 6], [2, 6], [1, 6], [0, 6], [0, 7], [0, 8],
  [1, 8], [2, 8], [3, 8], [4, 8], [5, 8], [6, 9], [6, 10], [6, 11], [6, 12], [6, 13], [6, 14], [7, 14], [8, 14],
  [8, 13], [8, 12], [8, 11], [8, 10], [8, 9], [9, 8], [10, 8], [11, 8], [12, 8], [13, 8], [14, 8], [14, 7], [14, 6],
  [13, 6], [12, 6], [11, 6], [10, 6], [9, 6], [8, 5], [8, 4], [8, 3], [8, 2], [8, 1], [8, 0], [7, 0], [6, 0]
];

const SAFE_CELLS = new Set([0, 8, 13, 21, 26, 34, 39, 47]);
const START_TO_COLOR = { 0: "red", 13: "green", 26: "yellow", 39: "blue" };

const COLOR_DATA = {
  red: {
    id: "red", name: "قرمز", start: 0, color: "#d53c4d", dark: "#9f2030",
    lane: [[7, 1], [7, 2], [7, 3], [7, 4], [7, 5], [7, 6]],
    yard: [[1.75, 1.75], [4.25, 1.75], [1.75, 4.25], [4.25, 4.25]]
  },
  green: {
    id: "green", name: "سبز", start: 13, color: "#15966c", dark: "#0b6c4c",
    lane: [[1, 7], [2, 7], [3, 7], [4, 7], [5, 7], [6, 7]],
    yard: [[10.75, 1.75], [13.25, 1.75], [10.75, 4.25], [13.25, 4.25]]
  },
  yellow: {
    id: "yellow", name: "زرد", start: 26, color: "#f2b82d", dark: "#bf7914",
    lane: [[7, 13], [7, 12], [7, 11], [7, 10], [7, 9], [7, 8]],
    yard: [[10.75, 10.75], [13.25, 10.75], [10.75, 13.25], [13.25, 13.25]]
  },
  blue: {
    id: "blue", name: "آبی", start: 39, color: "#287fce", dark: "#145795",
    lane: [[13, 7], [12, 7], [11, 7], [10, 7], [9, 7], [8, 7]],
    yard: [[1.75, 10.75], [4.25, 10.75], [1.75, 13.25], [4.25, 13.25]]
  }
};

const PLAYER_SETS = {
  2: ["red", "yellow"],
  3: ["red", "green", "yellow"],
  4: ["red", "green", "yellow", "blue"]
};

const DIE_NAMES = ["", "یک", "دو", "سه", "چهار", "پنج", "شش"];
const FA_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
const faNum = value => String(value).replace(/\d/g, digit => FA_DIGITS[digit]);
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

function secureDie() {
  if (window.crypto && window.crypto.getRandomValues) {
    const buffer = new Uint32Array(1);
    window.crypto.getRandomValues(buffer);
    return (buffer[0] % 6) + 1;
  }
  return Math.floor(Math.random() * 6) + 1;
}

/* =========================================================
   موتور مستقل قوانین بازی
   progress:
     -1       داخل خانه‌ی اولیه
      0..51   مسیر عمومی (نسبت به نقطه شروع هر رنگ)
      52..57  شش خانه‌ی مسیر پایانی؛ 57 پایان است
   ========================================================= */

class LudoToken {
  constructor(color, index) {
    this.id = `${color}-${index}`;
    this.color = color;
    this.index = index;
    this.progress = -1;
  }
}

class LudoPlayer {
  constructor(color) {
    this.color = color;
    this.tokens = Array.from({ length: 4 }, (_, index) => new LudoToken(color, index));
  }

  get finishedCount() {
    return this.tokens.filter(token => token.progress === 57).length;
  }
}

class LudoEngine {
  constructor(colorIds) {
    this.players = colorIds.map(color => new LudoPlayer(color));
    this.currentIndex = 0;
    this.phase = "roll";
    this.lastRoll = null;
    this.sixStreak = 0;
    this.winner = null;
  }

  get currentPlayer() {
    return this.players[this.currentIndex];
  }

  findToken(tokenId) {
    for (const player of this.players) {
      const token = player.tokens.find(item => item.id === tokenId);
      if (token) return token;
    }
    return null;
  }

  globalCell(token) {
    if (!token || token.progress < 0 || token.progress > 51) return null;
    return (COLOR_DATA[token.color].start + token.progress) % 52;
  }

  isLegalMove(token, die = this.lastRoll) {
    if (!token || token.color !== this.currentPlayer.color || !die) return false;
    if (token.progress === -1) return die === 6;
    if (token.progress === 57) return false;
    return token.progress + die <= 57;
  }

  legalTokens(die = this.lastRoll) {
    return this.currentPlayer.tokens.filter(token => this.isLegalMove(token, die));
  }

  roll(value = secureDie()) {
    if (this.phase !== "roll") throw new Error("اکنون زمان پرتاب تاس نیست.");

    this.lastRoll = value;
    this.sixStreak = value === 6 ? this.sixStreak + 1 : 0;

    // شش سوم فقط خود نوبت جاری را می‌سوزاند؛ حرکت‌های قبلی باقی می‌مانند.
    if (this.sixStreak >= 3) {
      this.phase = "locked";
      return { value, threeSixes: true, movable: [], extraRoll: false };
    }

    const movable = this.legalTokens(value);
    if (movable.length) {
      this.phase = "move";
    } else if (value === 6) {
      // حتی اگر با شش حرکت ممکن نباشد، جایزه‌ی پرتاب دوباره برقرار است.
      this.phase = "roll";
    } else {
      this.phase = "locked";
    }

    return {
      value,
      threeSixes: false,
      movable: movable.map(token => token.id),
      extraRoll: value === 6 && movable.length === 0
    };
  }

  planMove(tokenId) {
    const token = this.findToken(tokenId);
    if (this.phase !== "move" || !this.isLegalMove(token)) return null;

    if (token.progress === -1) return { token, steps: [0] };
    const steps = [];
    for (let step = 1; step <= this.lastRoll; step += 1) {
      steps.push(token.progress + step);
    }
    return { token, steps };
  }

  resolveLanding(tokenId) {
    const token = this.findToken(tokenId);
    if (!token) throw new Error("مهره پیدا نشد.");

    const cell = this.globalCell(token);
    const safe = cell !== null && SAFE_CELLS.has(cell);
    const captured = [];

    if (cell !== null && !safe) {
      for (const player of this.players) {
        if (player.color === token.color) continue;
        for (const opponent of player.tokens) {
          if (this.globalCell(opponent) === cell) {
            opponent.progress = -1;
            captured.push(opponent);
          }
        }
      }
    }

    const finished = token.progress === 57;
    const player = this.players.find(item => item.color === token.color);
    const won = player.tokens.every(item => item.progress === 57);
    const extraRoll = this.lastRoll === 6 || captured.length > 0;

    if (won) {
      this.winner = player.color;
      this.phase = "won";
    } else {
      this.phase = extraRoll ? "roll" : "locked";
    }

    return { token, cell, safe, captured, finished, won, extraRoll };
  }

  nextTurn() {
    if (this.winner) return;
    this.currentIndex = (this.currentIndex + 1) % this.players.length;
    this.phase = "roll";
    this.lastRoll = null;
    this.sixStreak = 0;
  }
}

/* =========================================================
   صدای کاملاً محلی با Web Audio (بدون فایل یا وابستگی بیرونی)
   ========================================================= */

class LocalSound {
  constructor() {
    let saved = null;
    try { saved = localStorage.getItem("ludo-irani-sound"); } catch (_) { /* file:// privacy mode */ }
    this.enabled = saved !== "off";
    this.context = null;
  }

  setEnabled(enabled) {
    this.enabled = enabled;
    try { localStorage.setItem("ludo-irani-sound", enabled ? "on" : "off"); } catch (_) { /* no-op */ }
    if (enabled) this.tone(520, .08, "sine", .025);
  }

  ensureContext() {
    if (!this.enabled) return null;
    if (!this.context) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return null;
      this.context = new AudioContext();
    }
    if (this.context.state === "suspended") this.context.resume();
    return this.context;
  }

  tone(frequency, duration = .08, type = "sine", volume = .035, delay = 0) {
    const context = this.ensureContext();
    if (!context) return;
    const start = context.currentTime + delay;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, start);
    gain.gain.setValueAtTime(.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + .012);
    gain.gain.exponentialRampToValueAtTime(.0001, start + duration);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start(start);
    oscillator.stop(start + duration + .03);
  }

  roll() {
    [210, 280, 190, 340, 250, 410].forEach((frequency, index) => this.tone(frequency, .06, "triangle", .025, index * .075));
  }
  step(index = 0) { this.tone(330 + (index % 3) * 45, .045, "sine", .018); }
  safe() { this.tone(620, .12, "sine", .035); this.tone(830, .16, "sine", .028, .07); }
  home() { [520, 660, 790].forEach((frequency, index) => this.tone(frequency, .15, "triangle", .035, index * .08)); }
  capture() { this.tone(190, .15, "sawtooth", .04); this.tone(110, .22, "triangle", .035, .1); }
  penalty() { this.tone(260, .16, "square", .025); this.tone(170, .22, "square", .02, .14); }
  win() {
    [392, 523, 659, 784, 1047].forEach((frequency, index) => this.tone(frequency, .35, "triangle", .045, index * .13));
  }
}

/* =========================================================
   کنترل رابط کاربری
   ========================================================= */

const ui = {
  startScreen: document.getElementById("startScreen"),
  gameScreen: document.getElementById("gameScreen"),
  startButton: document.getElementById("startButton"),
  colorPreview: document.getElementById("colorPreview"),
  board: document.getElementById("board"),
  cellLayer: document.getElementById("cellLayer"),
  tokenLayer: document.getElementById("tokenLayer"),
  effectLayer: document.getElementById("effectLayer"),
  turnTitle: document.getElementById("turnTitle"),
  turnBadge: document.getElementById("turnBadge"),
  statusMessage: document.getElementById("statusMessage"),
  actionHint: document.getElementById("actionHint"),
  rollButton: document.getElementById("rollButton"),
  diceButton: document.getElementById("diceButton"),
  playerList: document.getElementById("playerList"),
  playerCountLabel: document.getElementById("playerCountLabel"),
  eventLog: document.getElementById("eventLog"),
  soundButton: document.getElementById("soundButton"),
  restartButton: document.getElementById("restartButton"),
  rulesModal: document.getElementById("rulesModal"),
  confirmModal: document.getElementById("confirmModal"),
  confirmRestart: document.getElementById("confirmRestart"),
  winnerModal: document.getElementById("winnerModal"),
  winnerTitle: document.getElementById("winnerTitle"),
  winnerText: document.getElementById("winnerText"),
  playAgainButton: document.getElementById("playAgainButton"),
  winnerMenuButton: document.getElementById("winnerMenuButton"),
  toast: document.getElementById("toast"),
  celebration: document.getElementById("celebration")
};

const sound = new LocalSound();
let selectedCount = 2;
let engine = null;
let busy = false;
let sessionId = 0;
let statusText = "تاس را بینداز!";
let hintText = "برای آغاز نوبت، تاس را لمس کن";
let eventItems = [];
let toastTimer = null;

function onlineControlAllowed() {
  return !window.OnlineGame?.active || window.OnlineGame.canAct();
}

function safeStarSvg() {
  return `<svg class="safe-mark" viewBox="0 0 100 100" aria-hidden="true"><path d="M50 5 61 31 86 14 69 39 95 50 69 61 86 86 61 69 50 95 39 69 14 86 31 61 5 50 31 39 14 14 39 31Z"/></svg>`;
}

function placeCell(row, col, classes, content = "") {
  const cell = document.createElement("div");
  cell.className = `board-cell ${classes}`;
  cell.style.left = `${(col / 15) * 100}%`;
  cell.style.top = `${(row / 15) * 100}%`;
  cell.innerHTML = content;
  ui.cellLayer.appendChild(cell);
  return cell;
}

function buildBoard() {
  ui.cellLayer.innerHTML = "";

  MAIN_PATH.forEach(([row, col], index) => {
    const isSafe = SAFE_CELLS.has(index);
    const startColor = START_TO_COLOR[index];
    const classes = ["track-cell"];
    if (isSafe) classes.push("safe-cell");
    if (startColor) classes.push(`start-${startColor}`);
    const cell = placeCell(row, col, classes.join(" "), isSafe ? safeStarSvg() : "");
    cell.dataset.cell = String(index);
  });

  Object.values(COLOR_DATA).forEach(color => {
    color.lane.forEach(([row, col], index) => {
      const cell = placeCell(row, col, `home-${color.id}`);
      cell.dataset.home = `${color.id}-${index}`;
    });
  });
}

function tokenCoordinate(token) {
  const color = COLOR_DATA[token.color];
  if (token.progress === -1) {
    const [col, row] = color.yard[token.index];
    return { col, row, key: `yard-${token.id}` };
  }
  if (token.progress <= 51) {
    const global = (color.start + token.progress) % 52;
    const [row, col] = MAIN_PATH[global];
    return { col: col + .5, row: row + .5, key: `main-${global}` };
  }
  const laneIndex = token.progress - 52;
  const [row, col] = color.lane[laneIndex];
  return { col: col + .5, row: row + .5, key: `home-${token.color}-${laneIndex}` };
}

function buildTokens() {
  ui.tokenLayer.innerHTML = "";
  for (const player of engine.players) {
    for (const token of player.tokens) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = `game-token ${token.color}`;
      button.dataset.tokenId = token.id;
      button.setAttribute("aria-label", `مهره ${faNum(token.index + 1)} بازیکن ${COLOR_DATA[token.color].name}`);
      button.addEventListener("click", () => handleTokenClick(token.id));
      ui.tokenLayer.appendChild(button);
    }
  }
}

function stackOffset(index, count) {
  const layouts = {
    1: [[0, 0]],
    2: [[-7, 0], [7, 0]],
    3: [[0, -7], [-7, 6], [7, 6]],
    4: [[-7, -7], [7, -7], [-7, 7], [7, 7]]
  };
  if (count <= 4) return layouts[count][index];
  const angle = (Math.PI * 2 * index) / count;
  return [Math.cos(angle) * 8, Math.sin(angle) * 8];
}

function renderTokens() {
  if (!engine) return;
  const groups = new Map();

  for (const player of engine.players) {
    for (const token of player.tokens) {
      const coordinate = tokenCoordinate(token);
      if (!groups.has(coordinate.key)) groups.set(coordinate.key, []);
      groups.get(coordinate.key).push({ token, coordinate });
    }
  }

  const legalIds = new Set(
    engine.phase === "move" && !busy && onlineControlAllowed() ? engine.legalTokens().map(token => token.id) : []
  );

  groups.forEach(group => {
    group.forEach(({ token, coordinate }, index) => {
      const element = ui.tokenLayer.querySelector(`[data-token-id="${token.id}"]`);
      if (!element) return;
      const [dx, dy] = stackOffset(index, group.length);
      const stacked = group.length > 1;
      element.style.left = `${(coordinate.col / 15) * 100}%`;
      element.style.top = `${(coordinate.row / 15) * 100}%`;
      element.style.setProperty("--dx", `${dx}px`);
      element.style.setProperty("--dy", `${dy}px`);
      element.style.setProperty("--token-scale", stacked ? ".76" : "1");
      element.style.setProperty("--token-z", String(5 + index));
      element.classList.toggle("movable", legalIds.has(token.id));
      element.disabled = !legalIds.has(token.id);
      element.setAttribute("aria-disabled", legalIds.has(token.id) ? "false" : "true");
    });
  });
}

function setDiceFace(face) {
  const faceMap = {
    1: [5],
    2: [1, 9],
    3: [1, 5, 9],
    4: [1, 3, 7, 9],
    5: [1, 3, 5, 7, 9],
    6: [1, 3, 4, 6, 7, 9]
  };
  const shown = new Set(faceMap[face] || faceMap[1]);
  ui.diceButton.querySelectorAll(".pip").forEach((pip, index) => pip.classList.toggle("show", shown.has(index + 1)));
  ui.diceButton.setAttribute("aria-label", engine && engine.phase === "roll" ? `پرتاب تاس؛ عدد فعلی ${DIE_NAMES[face]}` : `تاس: ${DIE_NAMES[face]}`);
}

function setStatus(message, hint = "") {
  statusText = message;
  hintText = hint;
  ui.statusMessage.textContent = message;
  ui.actionHint.textContent = hint;
}

function renderPlayers() {
  if (!engine) return;
  ui.playerList.innerHTML = "";
  ui.playerList.style.setProperty("--player-count", String(engine.players.length));

  engine.players.forEach((player, index) => {
    const data = COLOR_DATA[player.color];
    const row = document.createElement("div");
    row.className = `player-row${index === engine.currentIndex && !engine.winner ? " current" : ""}`;
    row.style.setProperty("--player-color", data.color);

    const dots = player.tokens.map(token => `<i class="${token.progress === 57 ? "finished" : ""}"></i>`).join("");
    row.innerHTML = `
      <span class="player-avatar">${faNum(index + 1)}</span>
      <span class="player-meta"><strong>${player.displayName || `بازیکن ${data.name}`}${player.isMe ? " (شما)" : ""}</strong><span>${player.finishedCount === 4 ? "همه در خانه" : `${faNum(player.finishedCount)} مهره در پایان`}</span></span>
      <span class="player-progress">${dots}<b>${faNum(player.finishedCount)}/۴</b></span>
    `;
    ui.playerList.appendChild(row);
  });
}

function renderTurnPanel() {
  if (!engine) return;
  const player = engine.currentPlayer;
  const data = COLOR_DATA[player.color];
  const card = ui.turnTitle.closest(".turn-card");
  card.style.setProperty("--turn-color", data.color);
  document.documentElement.style.setProperty("--turn-color", data.color);
  ui.turnTitle.textContent = `نوبت ${player.displayName || data.name}`;
  ui.turnBadge.textContent = player.isMe ? "شما" : data.name;
  ui.turnBadge.className = `turn-badge ${data.id}`;
  ui.statusMessage.textContent = statusText;
  ui.actionHint.textContent = hintText;

  const canRoll = engine.phase === "roll" && !busy && !engine.winner && onlineControlAllowed();
  ui.rollButton.disabled = !canRoll;
  ui.diceButton.disabled = !canRoll;
  ui.rollButton.querySelector("span").textContent = engine.sixStreak > 0 ? "تاسِ جایزه" : "پرتاب تاس";

  document.querySelectorAll(".six-streak i").forEach((dot, index) => {
    dot.classList.toggle("active", index < engine.sixStreak);
  });
}

function renderAll() {
  if (!engine) return;
  renderTokens();
  renderPlayers();
  renderTurnPanel();
}

function addEvent(icon, text) {
  eventItems.unshift({ icon, text });
  eventItems = eventItems.slice(0, 4);
  ui.eventLog.innerHTML = "";
  eventItems.forEach(item => {
    const row = document.createElement("div");
    row.className = "log-item";
    const iconElement = document.createElement("span");
    iconElement.className = "log-icon";
    iconElement.textContent = item.icon;
    const copy = document.createElement("span");
    copy.textContent = item.text;
    row.append(iconElement, copy);
    ui.eventLog.appendChild(row);
  });
}

function showToast(message, duration = 1600) {
  clearTimeout(toastTimer);
  ui.toast.textContent = message;
  ui.toast.classList.add("show");
  toastTimer = setTimeout(() => ui.toast.classList.remove("show"), duration);
}

function spawnBurst(coordinate, type = "capture") {
  const burst = document.createElement("div");
  burst.className = "board-burst";
  burst.style.left = `${(coordinate.col / 15) * 100}%`;
  burst.style.top = `${(coordinate.row / 15) * 100}%`;
  const palette = type === "capture"
    ? ["#f3d77d", "#a92364", "#18b8ad", "#ffffff", "#d53c4d"]
    : ["#f3d77d", "#18b8ad", "#ffffff"];
  for (let index = 0; index < 18; index += 1) {
    const particle = document.createElement("i");
    particle.className = "burst-particle";
    particle.style.setProperty("--angle", `${(360 / 18) * index + Math.random() * 9}deg`);
    particle.style.setProperty("--distance", `${32 + Math.random() * 32}px`);
    particle.style.setProperty("--particle", palette[index % palette.length]);
    burst.appendChild(particle);
  }
  ui.effectLayer.appendChild(burst);
  setTimeout(() => burst.remove(), 800);
}

function spawnSafeAura(coordinate) {
  const aura = document.createElement("div");
  aura.className = "safe-aura";
  aura.style.left = `${(coordinate.col / 15) * 100}%`;
  aura.style.top = `${(coordinate.row / 15) * 100}%`;
  ui.effectLayer.appendChild(aura);
  setTimeout(() => aura.remove(), 900);
}

function createCelebration(color) {
  ui.celebration.innerHTML = "";
  const palette = [COLOR_DATA[color].color, "#f3d77d", "#18b8ad", "#a92364", "#ffffff", "#287fce"];

  for (let index = 0; index < 90; index += 1) {
    const piece = document.createElement("i");
    piece.className = "confetti";
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.setProperty("--confetti-color", palette[index % palette.length]);
    piece.style.setProperty("--fall-time", `${2.5 + Math.random() * 2.2}s`);
    piece.style.setProperty("--delay", `${Math.random() * .7}s`);
    piece.style.setProperty("--drift", `${-80 + Math.random() * 160}px`);
    ui.celebration.appendChild(piece);
  }

  for (let index = 0; index < 6; index += 1) {
    const firework = document.createElement("i");
    firework.className = "firework";
    firework.style.left = `${12 + Math.random() * 76}%`;
    firework.style.top = `${13 + Math.random() * 55}%`;
    firework.style.animationDelay = `${.15 + Math.random() * .8}s`;
    ui.celebration.appendChild(firework);
  }
  setTimeout(() => { if (!ui.winnerModal.classList.contains("hidden")) return; ui.celebration.innerHTML = ""; }, 5600);
}

/* =========================================================
   گردش نوبت و تعامل بازی
   ========================================================= */

async function animateDice(finalValue, activeSession) {
  ui.diceButton.classList.remove("rolling");
  void ui.diceButton.offsetWidth;
  ui.diceButton.classList.add("rolling");
  sound.roll();

  let preview = 1;
  const spinner = setInterval(() => {
    preview = (preview % 6) + 1;
    setDiceFace(preview);
  }, 78);

  await wait(680);
  clearInterval(spinner);
  if (activeSession !== sessionId) return false;
  ui.diceButton.classList.remove("rolling");
  setDiceFace(finalValue);
  return true;
}

async function handleRoll() {
  if (window.OnlineGame?.active) {
    window.OnlineGame.handleRoll();
    return;
  }
  if (!engine || busy || engine.phase !== "roll" || engine.winner) return;
  const activeSession = sessionId;
  const playerData = COLOR_DATA[engine.currentPlayer.color];
  const value = secureDie();

  busy = true;
  setStatus("تاس دارد می‌چرخد…", "");
  renderAll();
  if (!await animateDice(value, activeSession)) return;

  const result = engine.roll(value);
  addEvent("◇", `${playerData.name} عدد ${DIE_NAMES[value]} آورد.`);

  if (result.threeSixes) {
    sound.penalty();
    setStatus("سه شش پشت‌سرهم! نوبت سوخت.", "حرکت سوم انجام نمی‌شود");
    addEvent("!", `سه شش پیاپی؛ نوبت ${playerData.name} از دست رفت.`);
    showToast("سه تا شش! این نوبت سوخت.", 1800);
    renderAll();
    await wait(1500);
    if (activeSession === sessionId) endTurn();
    return;
  }

  if (result.movable.length) {
    busy = false;
    const message = value === 6 ? "شش آوردی! یک مهره را انتخاب کن." : `عدد ${DIE_NAMES[value]}؛ مهره را انتخاب کن.`;
    const hint = result.movable.length === 1 ? "تنها حرکت ممکن با حلقه‌ی طلایی مشخص شده" : "مهره‌های قابل حرکت با حلقه‌ی طلایی مشخص‌اند";
    setStatus(message, hint);
    renderAll();
    return;
  }

  if (result.extraRoll) {
    busy = false;
    setStatus("شش آمد، اما حرکتی ممکن نیست؛ دوباره تاس بینداز!", "جایزه‌ی شش همچنان برقرار است");
    addEvent("↻", `${playerData.name} یک پرتاب جایزه دارد.`);
    renderAll();
    return;
  }

  setStatus("با این عدد حرکتی نداری.", "نوبت به بازیکن بعدی می‌رسد");
  renderAll();
  await wait(900);
  if (activeSession === sessionId) endTurn();
}

async function handleTokenClick(tokenId) {
  if (window.OnlineGame?.active) {
    window.OnlineGame.handleToken(tokenId);
    return;
  }
  if (!engine || busy || engine.phase !== "move" || engine.winner) return;
  const plan = engine.planMove(tokenId);
  if (!plan) return;

  const activeSession = sessionId;
  const movingPlayer = engine.currentPlayer;
  const movingData = COLOR_DATA[movingPlayer.color];
  const rolledSix = engine.lastRoll === 6;

  busy = true;
  engine.phase = "animating";
  setStatus("مهره در حال حرکت است…", "");
  renderAll();

  for (let index = 0; index < plan.steps.length; index += 1) {
    plan.token.progress = plan.steps[index];
    renderTokens();
    sound.step(index);
    await wait(plan.steps.length === 1 && plan.steps[0] === 0 ? 330 : 175);
    if (activeSession !== sessionId) return;
  }

  const result = engine.resolveLanding(tokenId);
  const landing = tokenCoordinate(result.token);
  renderTokens();

  if (result.captured.length) {
    sound.capture();
    spawnBurst(landing, "capture");
    showToast(result.captured.length > 1 ? `${faNum(result.captured.length)} مهره را زدی! دوباره تاس بینداز.` : "زدی! یک تاس جایزه داری.");
    addEvent("×", `${movingData.name} ${faNum(result.captured.length)} مهره‌ی حریف را به خانه فرستاد.`);
  } else if (result.safe) {
    sound.safe();
    spawnSafeAura(landing);
    showToast("این خانه امن است ✦", 1100);
    addEvent("✦", `مهره‌ی ${movingData.name} روی خانه‌ی امن نشست.`);
  }

  if (result.finished) {
    sound.home();
    spawnBurst(landing, "home");
    const element = ui.tokenLayer.querySelector(`[data-token-id="${tokenId}"]`);
    if (element) {
      element.classList.add("just-finished");
      setTimeout(() => element.classList.remove("just-finished"), 850);
    }
    addEvent("◆", `یک مهره‌ی ${movingData.name} به خانه‌ی پایانی رسید.`);
    showToast("رسیدی خانه!", 1200);
  }

  if (result.won) {
    setStatus("هر چهار مهره به خانه رسیدند!", "");
    renderAll();
    await wait(520);
    if (activeSession === sessionId) showWinner(result.token.color);
    return;
  }

  if (result.extraRoll) {
    busy = false;
    let message = "یک پرتاب جایزه داری!";
    if (rolledSix && result.captured.length) message = "هم شش، هم زدن حریف؛ دوباره تاس بینداز!";
    else if (rolledSix) message = "شش آوردی؛ دوباره تاس بینداز!";
    else if (result.captured.length) message = "حریف را زدی؛ دوباره تاس بینداز!";
    setStatus(message, "پرتاب جایزه را انجام بده");
    renderAll();
    return;
  }

  setStatus("حرکت انجام شد.", "نوبت بازیکن بعدی");
  renderAll();
  await wait(680);
  if (activeSession === sessionId) endTurn();
}

function endTurn() {
  if (!engine || engine.winner) return;
  engine.nextTurn();
  busy = false;
  const data = COLOR_DATA[engine.currentPlayer.color];
  setDiceFace(1);
  setStatus(`نوبت ${data.name}؛ تاس را بینداز!`, "برای آغاز نوبت، تاس را لمس کن");
  addEvent("←", `نوبت به بازیکن ${data.name} رسید.`);
  renderAll();
  showToast(`نوبت ${data.name}`, 900);
}

function showWinner(color) {
  busy = true;
  const data = COLOR_DATA[color];
  sound.win();
  createCelebration(color);
  ui.winnerModal.style.setProperty("--winner-color", data.color);
  ui.winnerTitle.textContent = `${data.name} برنده شد!`;
  ui.winnerText.textContent = "هر چهار مهره با شمارش دقیق به خانه‌ی پایانی رسیدند.";
  ui.winnerModal.classList.remove("hidden");
  ui.playAgainButton.focus();
}

/* =========================================================
   منو، مودال‌ها و راه‌اندازی
   ========================================================= */

function updateColorPreview() {
  const names = PLAYER_SETS[selectedCount].map(color => COLOR_DATA[color].name);
  const dots = PLAYER_SETS[selectedCount].map(color => `<i class="preview-dot ${color}"></i>`).join("");
  ui.colorPreview.innerHTML = `${dots}<span>${names.join("، ")}</span>`;
}

function startGame(count = selectedCount) {
  if (window.OnlineGame?.active) window.OnlineGame.deactivate(true);
  selectedCount = Number(count);
  sessionId += 1;
  busy = false;
  eventItems = [];
  engine = new LudoEngine(PLAYER_SETS[selectedCount]);
  setStatus(`نوبت ${COLOR_DATA[engine.currentPlayer.color].name}؛ تاس را بینداز!`, "برای آغاز نوبت، تاس را لمس کن");

  ui.startScreen.classList.add("hidden");
  ui.gameScreen.classList.remove("hidden");
  ui.winnerModal.classList.add("hidden");
  ui.confirmModal.classList.add("hidden");
  ui.celebration.innerHTML = "";
  ui.effectLayer.innerHTML = "";
  ui.playerCountLabel.textContent = `${faNum(selectedCount)} نفره`;

  buildTokens();
  setDiceFace(1);
  addEvent("✦", `بازی ${faNum(selectedCount)} نفره آغاز شد؛ قرمز شروع می‌کند.`);
  renderAll();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function mountExternalGame(externalEngine) {
  sessionId += 1;
  busy = false;
  eventItems = [];
  engine = externalEngine;
  ui.startScreen.classList.add("hidden");
  ui.gameScreen.classList.remove("hidden");
  ui.winnerModal.classList.add("hidden");
  ui.confirmModal.classList.add("hidden");
  ui.celebration.innerHTML = "";
  ui.effectLayer.innerHTML = "";
  ui.playerCountLabel.textContent = `${faNum(engine.players.length)} نفره`;
  buildTokens();
  setDiceFace(engine.lastRoll || 1);
  renderAll();
}

function syncExternalGame(externalEngine) {
  engine = externalEngine;
  setDiceFace(engine.lastRoll || 1);
  renderAll();
}

function setExternalBusy(value) {
  busy = Boolean(value);
  renderAll();
}

function returnToMenu() {
  if (window.OnlineGame?.active) {
    window.OnlineGame.exitToHub();
    return;
  }
  sessionId += 1;
  busy = false;
  engine = null;
  eventItems = [];
  ui.confirmModal.classList.add("hidden");
  ui.winnerModal.classList.add("hidden");
  ui.rulesModal.classList.add("hidden");
  ui.gameScreen.classList.add("hidden");
  ui.startScreen.classList.remove("hidden");
  ui.tokenLayer.innerHTML = "";
  ui.effectLayer.innerHTML = "";
  ui.celebration.innerHTML = "";
  ui.toast.classList.remove("show");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function openModal(modal) {
  modal.classList.remove("hidden");
  const focusTarget = modal.querySelector("[data-close-modal], button");
  if (focusTarget) focusTarget.focus();
}

function closeModal(modal) {
  modal.classList.add("hidden");
}

function initializeInteractions() {
  document.querySelectorAll(".count-option").forEach(button => {
    button.addEventListener("click", () => {
      selectedCount = Number(button.dataset.count);
      document.querySelectorAll(".count-option").forEach(option => {
        const selected = option === button;
        option.classList.toggle("selected", selected);
        option.setAttribute("aria-checked", selected ? "true" : "false");
      });
      updateColorPreview();
      sound.tone(460 + selectedCount * 45, .07, "sine", .02);
    });
  });

  ui.startButton.addEventListener("click", () => startGame(selectedCount));
  ui.rollButton.addEventListener("click", handleRoll);
  ui.diceButton.addEventListener("click", handleRoll);

  document.querySelectorAll(".open-rules").forEach(button => button.addEventListener("click", () => openModal(ui.rulesModal)));
  document.querySelectorAll("[data-close-modal]").forEach(button => {
    button.addEventListener("click", () => closeModal(button.closest(".modal-backdrop")));
  });

  [ui.rulesModal, ui.confirmModal].forEach(modal => {
    modal.addEventListener("click", event => {
      if (event.target === modal) closeModal(modal);
    });
  });

  ui.restartButton.addEventListener("click", () => {
    if (window.OnlineGame?.active) window.OnlineGame.requestExit();
    else openModal(ui.confirmModal);
  });
  ui.confirmRestart.addEventListener("click", returnToMenu);
  ui.playAgainButton.addEventListener("click", () => {
    if (window.OnlineGame?.active) window.OnlineGame.playAgain();
    else startGame(selectedCount);
  });
  ui.winnerMenuButton.addEventListener("click", () => {
    if (window.OnlineGame?.active) window.OnlineGame.exitToHub(false);
    else returnToMenu();
  });

  ui.soundButton.classList.toggle("muted", !sound.enabled);
  ui.soundButton.setAttribute("aria-label", sound.enabled ? "قطع صدا" : "روشن کردن صدا");
  ui.soundButton.addEventListener("click", () => {
    sound.setEnabled(!sound.enabled);
    ui.soundButton.classList.toggle("muted", !sound.enabled);
    ui.soundButton.setAttribute("aria-label", sound.enabled ? "قطع صدا" : "روشن کردن صدا");
    showToast(sound.enabled ? "صدا روشن شد" : "صدا خاموش شد", 900);
  });

  document.addEventListener("keydown", event => {
    if (event.key !== "Escape") return;
    if (!ui.rulesModal.classList.contains("hidden")) closeModal(ui.rulesModal);
    else if (!ui.confirmModal.classList.contains("hidden")) closeModal(ui.confirmModal);
  });
}

buildBoard();
initializeInteractions();
updateColorPreview();
setDiceFace(1);

// ابزار کوچک برای تست دستی توسعه‌دهنده؛ در اجرای عادی هیچ نقشی ندارد.
window.LudoIrani = {
  LudoEngine,
  get engine() { return engine; },
  get busy() { return busy; },
  get sessionId() { return sessionId; },
  ui,
  sound,
  startGame,
  mountExternalGame,
  syncExternalGame,
  setExternalBusy,
  renderAll,
  renderTokens,
  renderPlayers,
  setStatus,
  setDiceFace,
  addEvent,
  showToast,
  showWinner,
  tokenCoordinate,
  spawnBurst,
  spawnSafeAura,
  faNum,
  wait,
  get rules() { return { mainPath: MAIN_PATH, safeCells: [...SAFE_CELLS], colors: COLOR_DATA }; }
};
