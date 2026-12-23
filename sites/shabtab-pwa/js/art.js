/* ============================================================
   شب‌تاب — تولید تصویرهای محلی (SVG/Canvas)
   همهٔ تصویرها با RNG زاویه‌دار تولید می‌شوند؛ هیچ فایل تصویری
   یا درخواست شبکه‌ای وجود ندارد.
   ============================================================ */
"use strict";

const Art = (() => {

  /* ---------- تولیدکنندهٔ تصادفی زاویه‌دار (mulberry32) ---------- */
  function rng(seed) {
    let t = seed >>> 0;
    return function () {
      t += 0x6D2B79F5;
      let r = Math.imul(t ^ (t >>> 15), 1 | t);
      r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
      return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
    };
  }

  function esc(s) {
    return String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" }[c]));
  }

  /* ---------- پالت رنگی بر اساس بذر ---------- */
  function palette(seed) {
    const r = rng(seed);
    const h1 = Math.floor(r() * 360);
    const h2 = (h1 + 35 + Math.floor(r() * 90)) % 360;
    return {
      c1: `hsl(${h1},68%,58%)`,
      c2: `hsl(${h2},72%,60%)`,
      deep: `hsl(${h1},55%,24%)`,
      glow: `hsl(${h2},70%,72%)`
    };
  }

  const NS = "xmlns='http://www.w3.org/2000/svg'";

  /* ---------- آواتار: گرادیان + لکه‌ها + حرف اول نام ---------- */
  function avatar(seed, name) {
    const p = palette(seed);
    const r = rng(seed + 7);
    let deco = "";
    const n = 3 + Math.floor(r() * 3);
    for (let i = 0; i < n; i++) {
      const cx = (r() * 100).toFixed(1);
      const cy = (r() * 100).toFixed(1);
      const rad = (7 + r() * 20).toFixed(1);
      const col = r() > .5 ? "rgba(255,255,255,.20)" : p.deep.replace("hsl(", "hsla(").replace(")", ",.45)");
      deco += `<circle cx='${cx}' cy='${cy}' r='${rad}' fill='${col}'/>`;
    }
    const ch = esc((name || "؟").trim().charAt(0).toUpperCase() || "؟");
    return `<svg ${NS} viewBox='0 0 96 96' role='img' aria-hidden='true'>`
      + `<defs><linearGradient id='ag${seed}' x1='0' y1='0' x2='1' y2='1'>`
      + `<stop offset='0' stop-color='${p.c1}'/><stop offset='1' stop-color='${p.c2}'/></linearGradient></defs>`
      + `<rect width='96' height='96' fill='url(#ag${seed})'/>${deco}`
      + `<text x='48' y='61' text-anchor='middle' font-family='Vazirmatn,Tahoma,sans-serif' font-size='36' font-weight='700' fill='#ffffff'>${ch}</text>`
      + `</svg>`;
  }

  /* ---------- نشان تأیید ---------- */
  function vbadge() {
    return `<svg class='vbadge' viewBox='0 0 24 24' aria-label='حساب تأییدشده'>`
      + `<defs><linearGradient id='vg1' x1='0' y1='0' x2='1' y2='1'>`
      + `<stop offset='0' stop-color='#7c3aed'/><stop offset='1' stop-color='#ec4899'/></linearGradient></defs>`
      + `<circle cx='12' cy='12' r='10' fill='url(#vg1)'/>`
      + `<path d='M7.5 12.5l3 3 6-6.5' fill='none' stroke='#fff' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'/></svg>`;
  }

  /* ---------- بندانگشتی محتوا بر اساس نوع ---------- */
  function thumb(seed, type) {
    const p = palette(seed);
    const r = rng(seed + 13);
    let bg = "";
    for (let i = 0; i < 3; i++) {
      const cx = (r() * 400).toFixed(0);
      const cy = (r() * 280).toFixed(0);
      const rx = (90 + r() * 130).toFixed(0);
      const ry = (55 + r() * 80).toFixed(0);
      const rot = (r() * 90 - 45).toFixed(0);
      bg += `<ellipse cx='${cx}' cy='${cy}' rx='${rx}' ry='${ry}' transform='rotate(${rot} ${cx} ${cy})' fill='${p.deep.replace("hsl(", "hsla(").replace(")", ",.28)")}'/>`;
    }
    for (let i = 0; i < 7; i++) {
      bg += `<circle cx='${(r() * 400).toFixed(0)}' cy='${(r() * 280).toFixed(0)}' r='${(1.6 + r() * 2.6).toFixed(1)}' fill='rgba(255,255,255,.5)'/>`;
    }

    let glyph = "";
    const cx = 200, cy = 140;
    if (type === "video" || type === "music" || type === "podcast") {
      if (type === "video") {
        glyph = `<circle cx='${cx}' cy='${cy}' r='40' fill='rgba(10,10,18,.4)' stroke='rgba(255,255,255,.85)' stroke-width='4'/>`
          + `<path d='M${cx - 8} ${cy - 15} L${cx + 20} ${cy} L${cx - 8} ${cy + 15} Z' fill='#fff'/>`;
      } else if (type === "music") {
        let bars = "";
        const m = rng(seed + 31);
        for (let i = 0; i < 9; i++) {
          const h = 26 + m() * 72;
          const x = cx - 108 + i * 26;
          bars += `<rect x='${x}' y='${(cy - h / 2).toFixed(1)}' width='11' height='${h.toFixed(1)}' rx='5.5' fill='rgba(255,255,255,.92)'/>`;
        }
        glyph = bars;
      } else {
        glyph = `<rect x='${cx - 22}' y='${cy - 62}' width='44' height='76' rx='22' fill='rgba(255,255,255,.94)'/>`
          + `<path d='M${cx - 44} ${cy - 6} v14 a44 44 0 0 0 88 0 v-14' fill='none' stroke='rgba(255,255,255,.92)' stroke-width='7' stroke-linecap='round'/>`
          + `<line x1='${cx}' y1='${cy + 52}' x2='${cx}' y2='${cy + 66}' stroke='rgba(255,255,255,.92)' stroke-width='7' stroke-linecap='round'/>`
          + `<line x1='${cx - 26}' y1='${cy + 66}' x2='${cx + 26}' y2='${cy + 66}' stroke='rgba(255,255,255,.92)' stroke-width='7' stroke-linecap='round'/>`;
      }
    } else if (type === "game") {
      glyph = `<g transform='rotate(-10 ${cx} ${cy})'>`
        + `<rect x='${cx - 78}' y='${cy - 36}' width='156' height='72' rx='34' fill='rgba(10,10,18,.4)' stroke='rgba(255,255,255,.85)' stroke-width='4'/>`
        + `<path d='M${cx - 50} ${cy - 16} v32 M${cx - 66} ${cy} h32' stroke='#fff' stroke-width='7' stroke-linecap='round'/>`
        + `<circle cx='${cx + 34}' cy='${cy - 12}' r='7' fill='#fff'/>`
        + `<circle cx='${cx + 54}' cy='${cy + 10}' r='7' fill='rgba(255,255,255,.75)'/>`
        + `</g>`;
    } else if (type === "quiz") {
      glyph = `<circle cx='${cx}' cy='${cy}' r='46' fill='rgba(10,10,18,.4)' stroke='rgba(255,255,255,.85)' stroke-width='4'/>`
        + `<text x='${cx}' y='${cy + 17}' text-anchor='middle' font-family='Vazirmatn,Tahoma,sans-serif' font-size='52' font-weight='800' fill='#fff'>؟</text>`;
    } else if (type === "live") {
      glyph = `<circle cx='${cx}' cy='${cy}' r='14' fill='#fff'/>`
        + `<circle cx='${cx}' cy='${cy}' r='30' fill='none' stroke='rgba(255,255,255,.8)' stroke-width='4'/>`
        + `<circle cx='${cx}' cy='${cy}' r='48' fill='none' stroke='rgba(255,255,255,.45)' stroke-width='4'/>`
        + `<circle cx='${cx}' cy='${cy}' r='66' fill='none' stroke='rgba(255,255,255,.22)' stroke-width='4'/>`;
    }

    return `<svg ${NS} viewBox='0 0 400 280' preserveAspectRatio='xMidYMid slice' role='img' aria-hidden='true'>`
      + `<defs><linearGradient id='tg${seed}' x1='0' y1='0' x2='1' y2='1'>`
      + `<stop offset='0' stop-color='${p.c1}'/><stop offset='1' stop-color='${p.c2}'/></linearGradient></defs>`
      + `<rect width='400' height='280' fill='url(#tg${seed})'/>${bg}${glyph}`
      + `</svg>`;
  }

  /* ---------- تصویر پست: چهار سبک متفاوت ---------- */
  function postArt(seed) {
    const p = palette(seed);
    const r = rng(seed + 17);
    const variant = seed % 4;
    let art = "";
    if (variant === 0) {           // شفق
      for (let i = 0; i < 4; i++) {
        const cx = (60 + r() * 520).toFixed(0);
        const cy = (60 + r() * 240).toFixed(0);
        const rad = (70 + r() * 120).toFixed(0);
        art += `<circle cx='${cx}' cy='${cy}' r='${rad}' fill='${p.deep.replace("hsl(", "hsla(").replace(")", ",.30)")}'>`;
        art += `</circle>`;
      }
      for (let i = 0; i < 22; i++) {
        art += `<circle cx='${(r() * 640).toFixed(0)}' cy='${(r() * 360).toFixed(0)}' r='${(1 + r() * 2.6).toFixed(1)}' fill='rgba(255,255,255,${(0.25 + r() * 0.5).toFixed(2)})'/>`;
      }
      art += `<path d='M0 300 Q 160 240 320 296 T 640 288 L640 360 L0 360 Z' fill='rgba(255,255,255,.10)'/>`;
    } else if (variant === 1) {    // غروب
      art += `<circle cx='320' cy='210' r='105' fill='rgba(255,255,255,.85)'/>`;
      for (let i = 0; i < 5; i++) {
        const y = 246 + i * 24;
        art += `<rect x='0' y='${y}' width='640' height='${7 + i * 3}' fill='${p.deep.replace("hsl(", "hsla(").replace(")", `,${(0.35 - i * 0.05).toFixed(2)})`)}'/>`;
      }
      for (let i = 0; i < 12; i++) {
        art += `<circle cx='${(r() * 640).toFixed(0)}' cy='${(r() * 150).toFixed(0)}' r='${(1 + r() * 2).toFixed(1)}' fill='rgba(255,255,255,.55)'/>`;
      }
    } else if (variant === 2) {    // کاغذرنگی
      for (let i = 0; i < 26; i++) {
        const x = (r() * 640).toFixed(0), y = (r() * 360).toFixed(0);
        const s = (6 + r() * 16).toFixed(0);
        const rot = (r() * 360).toFixed(0);
        const kind = r();
        if (kind < .4) art += `<rect x='${x}' y='${y}' width='${s}' height='${s}' rx='3' transform='rotate(${rot} ${x} ${y})' fill='rgba(255,255,255,${(0.18 + r() * 0.4).toFixed(2)})'/>`;
        else if (kind < .7) art += `<circle cx='${x}' cy='${y}' r='${(s / 2).toFixed(1)}' fill='rgba(255,255,255,${(0.18 + r() * 0.4).toFixed(2)})'/>`;
        else art += `<path d='M${x} ${y} l${s} ${(s / 2).toFixed(0)} l-${s} ${(s / 2).toFixed(0)} Z' transform='rotate(${rot} ${x} ${y})' fill='rgba(255,255,255,${(0.2 + r() * 0.35).toFixed(2)})'/>`;
      }
    } else {                       // موج
      for (let i = 0; i < 4; i++) {
        const off = 90 + i * 62;
        art += `<path d='M0 ${off} Q 110 ${off - 44} 220 ${off} T 440 ${off} T 660 ${off} L660 400 L0 400 Z' fill='rgba(255,255,255,${(0.10 + i * 0.04).toFixed(2)})'/>`;
      }
      for (let i = 0; i < 9; i++) {
        art += `<circle cx='${(r() * 640).toFixed(0)}' cy='${(r() * 120).toFixed(0)}' r='${(1.4 + r() * 2.4).toFixed(1)}' fill='rgba(255,255,255,.5)'/>`;
      }
    }
    return `<svg ${NS} viewBox='0 0 640 360' preserveAspectRatio='xMidYMid slice' role='img' aria-hidden='true'>`
      + `<defs><linearGradient id='pg${seed}' x1='0' y1='0' x2='1' y2='1'>`
      + `<stop offset='0' stop-color='${p.c1}'/><stop offset='1' stop-color='${p.c2}'/></linearGradient></defs>`
      + `<rect width='640' height='360' fill='url(#pg${seed})'/>${art}`
      + `</svg>`;
  }

  /* ---------- لوگوی برند ---------- */
  function logo() {
    return `<svg ${NS} viewBox='0 0 64 64' aria-hidden='true'>`
      + `<defs><linearGradient id='lg1' x1='0' y1='0' x2='1' y2='1'>`
      + `<stop offset='0' stop-color='#7c3aed'/><stop offset='1' stop-color='#ec4899'/></linearGradient></defs>`
      + `<rect width='64' height='64' rx='15' fill='url(#lg1)'/>`
      + `<circle cx='32' cy='32' r='14' fill='none' stroke='#ffffff' stroke-opacity='.85' stroke-width='4'/>`
      + `<path d='M28.5 25.5 40 32l-11.5 6.5z' fill='#ffffff'/>`
      + `<circle cx='49' cy='15' r='2.6' fill='rgba(255,255,255,.9)'/>`
      + `<circle cx='15' cy='49' r='2' fill='rgba(255,255,255,.7)'/>`
      + `</svg>`;
  }

  /* ---------- تصویرهای حالت خالی ---------- */
  function empty(kind) {
    const stroke = "fill='none' stroke='currentColor' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'";
    if (kind === "search") {
      return `<svg ${NS} viewBox='0 0 160 128' aria-hidden='true'>`
        + `<circle cx='70' cy='55' r='34' ${stroke}/>`
        + `<line x1='95' y1='82' x2='122' y2='110' ${stroke}/>`
        + `<path d='M58 46 q12 -12 26 -2' ${stroke}/>`
        + `<circle cx='52' cy='60' r='2.6' fill='currentColor'/><circle cx='86' cy='60' r='2.6' fill='currentColor'/>`
        + `<path d='M24 20 l6 8 m0 -8 l-6 8' stroke='currentColor' stroke-width='2.4' stroke-linecap='round' fill='none' opacity='.55'/>`
        + `<circle cx='134' cy='28' r='3' fill='currentColor' opacity='.4'/>`
        + `</svg>`;
    }
    if (kind === "notif") {
      return `<svg ${NS} viewBox='0 0 160 128' aria-hidden='true'>`
        + `<path d='M80 18 a30 30 0 0 1 30 30 v22 l10 16 H40 l10 -16 V48 a30 30 0 0 1 30 -30 Z' ${stroke}/>`
        + `<path d='M68 96 a12 12 0 0 0 24 0' ${stroke}/>`
        + `<line x1='80' y1='14' x2='80' y2='6' ${stroke}/>`
        + `<path d='M118 26 l5 7 m0 -7 l-5 7' stroke='currentColor' stroke-width='2.4' stroke-linecap='round' fill='none' opacity='.55'/>`
        + `</svg>`;
    }
    if (kind === "chat") {
      return `<svg ${NS} viewBox='0 0 160 128' aria-hidden='true'>`
        + `<path d='M30 34 h72 a14 14 0 0 1 14 14 v28 a14 14 0 0 1 -14 14 H62 l-18 16 v-16 h-14 a14 14 0 0 1 -14 -14 V48 a14 14 0 0 1 14 -14 Z' ${stroke}/>`
        + `<circle cx='52' cy='62' r='3' fill='currentColor'/><circle cx='68' cy='62' r='3' fill='currentColor'/><circle cx='84' cy='62' r='3' fill='currentColor'/>`
        + `<circle cx='124' cy='30' r='12' fill='none' stroke='currentColor' stroke-width='3' opacity='.55'/>`
        + `<path d='M120 30 l4 4 7 -8' fill='none' stroke='currentColor' stroke-width='2.6' stroke-linecap='round' opacity='.55'/>`
        + `</svg>`;
    }
    /* ذخیره‌شده‌ها / عمومی */
    return `<svg ${NS} viewBox='0 0 160 128' aria-hidden='true'>`
      + `<path d='M42 52 h76 a8 8 0 0 1 8 8 v42 a8 8 0 0 1 -8 8 H42 a8 8 0 0 1 -8 -8 V60 a8 8 0 0 1 8 -8 Z' ${stroke}/>`
      + `<path d='M66 52 v-14 a14 14 0 0 1 28 0 v14' ${stroke}/>`
      + `<path d='M74 84 l8 9 16 -18' fill='none' stroke='currentColor' stroke-width='3.4' stroke-linecap='round' stroke-linejoin='round' opacity='.8'/>`
      + `<path d='M122 24 l5 7 m0 -7 l-5 7' stroke='currentColor' stroke-width='2.4' stroke-linecap='round' fill='none' opacity='.5'/>`
      + `</svg>`;
  }

  /* ---------- تصویرسازی اسلایدهای آشنایی ---------- */
  function onboard(i) {
    const stroke = "fill='none' stroke-width='3.5' stroke-linecap='round' stroke-linejoin='round'";
    if (i === 0) { // گفتگو + لایک
      return `<svg ${NS} viewBox='0 0 220 160' aria-hidden='true'>`
        + `<defs><linearGradient id='ob0' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='#7c3aed'/><stop offset='1' stop-color='#ec4899'/></linearGradient></defs>`
        + `<rect x='40' y='22' width='96' height='118' rx='14' ${stroke} stroke='url(#ob0)'/>`
        + `<rect x='62' y='44' width='52' height='20' rx='9' fill='url(#ob0)' opacity='.9'/>`
        + `<rect x='50' y='72' width='52' height='20' rx='9' ${stroke} stroke='url(#ob0)'/>`
        + `<rect x='62' y='100' width='40' height='18' rx='8' ${stroke} stroke='url(#ob0)' opacity='.7'/>`
        + `<circle cx='158' cy='42' r='20' ${stroke} stroke='#f4538a'/>`
        + `<path d='M158 34 c-4 -6 -13 -2 -10 5 l10 10 10 -10 c3 -7 -6 -11 -10 -5 Z' fill='#f4538a'/>`
        + `<circle cx='168' cy='86' r='4' fill='url(#ob0)'/>`
        + `<circle cx='152' cy='120' r='6' ${stroke} stroke='url(#ob0)' opacity='.6'/>`
        + `</svg>`;
    }
    if (i === 1) { // دستهٔ بازی + ستاره
      return `<svg ${NS} viewBox='0 0 220 160' aria-hidden='true'>`
        + `<defs><linearGradient id='ob1' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='#7c3aed'/><stop offset='1' stop-color='#ec4899'/></linearGradient></defs>`
        + `<g transform='rotate(-9 110 84)'>`
        + `<rect x='30' y='52' width='160' height='64' rx='32' ${stroke} stroke='url(#ob1)'/>`
        + `<path d='M66 74 v20 M56 84 h20' stroke='url(#ob1)' ${stroke}/>`
        + `<circle cx='128' cy='76' r='7' fill='url(#ob1)'/>`
        + `<circle cx='150' cy='92' r='7' fill='url(#ob1)' opacity='.7'/>`
        + `</g>`
        + `<path d='M186 28 l4 9 9 4 -9 4 -4 9 -4 -9 -9 -4 9 -4 Z' fill='#fbbf24'/>`
        + `<circle cx='30' cy='34' r='4' fill='url(#ob1)' opacity='.6'/>`
        + `<path d='M40 132 q14 10 28 0' ${stroke} stroke='url(#ob1)' opacity='.6'/>`
        + `</svg>`;
    }
    // آفلاین/نصب
    return `<svg ${NS} viewBox='0 0 220 160' aria-hidden='true'>`
      + `<defs><linearGradient id='ob2' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='#7c3aed'/><stop offset='1' stop-color='#ec4899'/></linearGradient></defs>`
      + `<rect x='62' y='18' width='96' height='124' rx='14' ${stroke} stroke='url(#ob2)'/>`
      + `<path d='M110 46 v40 M96 76 l14 14 14 -14' ${stroke} stroke='url(#ob2)'/>`
      + `<path d='M84 108 h52' ${stroke} stroke='url(#ob2)' opacity='.55'/>`
      + `<path d='M170 40 q10 10 0 20' ${stroke} stroke='#34d399'/>`
      + `<path d='M178 32 q16 16 0 36' ${stroke} stroke='#34d399' opacity='.55'/>`
      + `<path d='M36 44 q-10 10 0 20' ${stroke} stroke='#f4538a'/>`
      + `<circle cx='176' cy='120' r='4' fill='#f4538a' opacity='.6'/>`
      + `</svg>`;
  }

  /* ---------- حلقهٔ امتیاز کوییز ---------- */
  function scoreRing(score, total) {
    const R = 54, C = 2 * Math.PI * R;
    const filled = (C * score / total).toFixed(1);
    return `<svg class='qring' ${NS} viewBox='0 0 130 130' role='img' aria-label='امتیاز ${score} از ${total}'>`
      + `<defs><linearGradient id='qgrad' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='#7c3aed'/><stop offset='1' stop-color='#ec4899'/></linearGradient></defs>`
      + `<circle class='bgc' cx='65' cy='65' r='${R}' fill='none' stroke-width='12' stroke-linecap='round' transform='rotate(-90 65 65)'/>`
      + `<circle class='fgc' cx='65' cy='65' r='${R}' fill='none' stroke-width='12' stroke-linecap='round' transform='rotate(-90 65 65)'`
      + ` stroke-dasharray='${C}' stroke-dashoffset='${(C - filled).toFixed(1)}'/>`
      + `<text x='65' y='72' text-anchor='middle' font-family='Vazirmatn,Tahoma,sans-serif' font-size='26' font-weight='800' fill='currentColor'>${score}/${total}</text>`
      + `</svg>`;
  }

  return { rng, palette, avatar, vbadge, thumb, postArt, logo, empty, onboard, scoreRing };
})();
