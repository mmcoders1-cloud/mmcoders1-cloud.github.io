/* =========================================================
   هلال | تولید تصاویر محلی — art.js  (نسخه ۲)
   لوگوی اختصاصی SVG برای هر پلتفرم + سه نمای متفاوت برای هر محصول
   تمام تصاویر برنامه‌ای ساخته می‌شوند؛ هیچ فایل خارجی وجود ندارد.
   ========================================================= */
window.HLAR = window.HLAR || {};

HLAR.art = (function () {
  'use strict';

  /* ---------- مولد تصادفی با seed ---------- */
  function rng(seed) {
    var t = (seed >>> 0) || 1;
    return function () {
      t += 0x6D2B79F5;
      var r = Math.imul(t ^ (t >>> 15), 1 | t);
      r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
      return ((r ^ r >>> 14) >>> 0) / 4294967296;
    };
  }
  function hashCode(str) {
    var h = 5381;
    str = String(str || '');
    for (var i = 0; i < str.length; i++) h = (h * 33) ^ str.charCodeAt(i);
    return h >>> 0;
  }

  var PALETTES = [
    ['#7C3AED', '#06B6D4'], ['#F43F5E', '#FB923C'], ['#10B981', '#0EA5E9'],
    ['#6366F1', '#A855F7'], ['#F59E0B', '#EF4444'], ['#14B8A6', '#84CC16'],
    ['#EC4899', '#8B5CF6'], ['#3B82F6', '#22D3EE'], ['#8B5CF6', '#EC4899'],
    ['#0EA5E9', '#6366F1']
  ];
  function palette(seed) { return PALETTES[seed % PALETTES.length]; }
  function shade(hex, amt) {
    hex = hex.replace('#', '');
    if (hex.length === 3) hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];
    var num = parseInt(hex, 16);
    var r = Math.max(0, Math.min(255, (num >> 16) + amt));
    var g = Math.max(0, Math.min(255, ((num >> 8) & 0xFF) + amt));
    var b = Math.max(0, Math.min(255, (num & 0xFF) + amt));
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }

  /* =========================================================
     لوگوی پلتفرم‌ها — مسیرهای اختصاصی در فضای ۲۴×۲۴
     k: fill | stroke | fillBg (برش با رنگ زمینه)
     ========================================================= */
  var LOGOS = {
    spotify: [
      { t: 'circle', cx: 12, cy: 12, r: 9.6, k: 'stroke', sw: 1.7 },
      { t: 'path', d: 'M7.3 9.9c3.3-.9 6.9-.5 9.8 1.1', k: 'stroke', sw: 1.7 },
      { t: 'path', d: 'M7.9 12.9c2.8-.7 5.8-.4 8.3 1', k: 'stroke', sw: 1.5 },
      { t: 'path', d: 'M8.5 15.6c2.2-.5 4.5-.2 6.5.9', k: 'stroke', sw: 1.3 }
    ],
    netflix: [
      { t: 'path', d: 'M7 3.2h2.9v17.6H7z', k: 'fill' },
      { t: 'path', d: 'M14.1 3.2H17v17.6h-2.9z', k: 'fill' },
      { t: 'path', d: 'M7 3.2h2.9l4.2 17.6h-2.9z', k: 'fill' }
    ],
    youtube: [
      { t: 'path', d: 'M21.3 8.1c-.2-1.4-.9-2.3-2.4-2.5C16.9 5.3 14.5 5.2 12 5.2s-4.9.1-6.9.4C3.6 5.8 2.9 6.7 2.7 8.1 2.5 9.4 2.5 10.7 2.5 12s0 2.6.2 3.9c.2 1.4.9 2.3 2.4 2.5 2 .3 4.4.4 6.9.4s4.9-.1 6.9-.4c1.5-.2 2.2-1.1 2.4-2.5.2-1.3.2-2.6.2-3.9s0-2.6-.2-3.9z', k: 'fill' },
      { t: 'path', d: 'M10.1 9.3l4.5 2.7-4.5 2.7z', k: 'fillBg' }
    ],
    openai: [
      { t: 'path', d: 'M12 4.3l6.6 3.8v7.8L12 19.7l-6.6-3.8V8.1z', k: 'stroke', sw: 1.7 },
      { t: 'path', d: 'M12 8.9l2.9 1.7v3.4L12 15.7l-2.9-1.7v-3.4z', k: 'fill' },
      { t: 'circle', cx: 12, cy: 12, r: 1.05, k: 'fillBg' }
    ],
    adobe: [
      { t: 'path', d: 'M9.8 4.6H2.6v15z', k: 'fill' },
      { t: 'path', d: 'M14.2 4.6h7.2v15z', k: 'fill' },
      { t: 'path', d: 'M12 9.3l4.7 10.3h-3.1l-1.3-3.4h-3.3z', k: 'fill' }
    ],
    canva: [
      { t: 'path', d: 'M12 3.9a8.1 8.1 0 1 0 8.1 8.1', k: 'stroke', sw: 2.4 },
      { t: 'circle', cx: 16.8, cy: 7.2, r: 1.5, k: 'fill' }
    ],
    xbox: [
      { t: 'circle', cx: 12, cy: 12, r: 9, k: 'stroke', sw: 1.7 },
      { t: 'path', d: 'M6.7 6.9c2.5 2.7 5.9 6.1 10.6 10.3', k: 'stroke', sw: 1.7 },
      { t: 'path', d: 'M17.3 6.9c-2.5 2.7-5.9 6.1-10.6 10.3', k: 'stroke', sw: 1.7 }
    ],
    steam: [
      { t: 'circle', cx: 12, cy: 12, r: 9, k: 'stroke', sw: 1.7 },
      { t: 'circle', cx: 14.8, cy: 9.2, r: 2.7, k: 'stroke', sw: 1.5 },
      { t: 'circle', cx: 8.6, cy: 15.3, r: 2, k: 'stroke', sw: 1.5 },
      { t: 'path', d: 'M10.4 14.1l2.7-2.6', k: 'stroke', sw: 1.5 },
      { t: 'path', d: 'M3.4 13.7l3.3 1.3', k: 'stroke', sw: 1.5 }
    ],
    disney: [
      { t: 'path', d: 'M4.5 4.8c6.8.2 11.7 3.2 11.7 7.2s-4.9 7-11.7 7.2c2.8-1.9 4.3-4.3 4.3-7.2S7.3 6.7 4.5 4.8z', k: 'fill' },
      { t: 'path', d: 'M18.4 10.3v5.7M15.6 13.1h5.6', k: 'stroke', sw: 1.8 }
    ],
    apple: [
      { t: 'path', d: 'M16.9 12.7c0-2.3 1.9-3.4 2-3.5-1.1-1.6-2.8-1.8-3.4-1.9-1.4-.1-2.8.8-3.5.8-.7 0-1.9-.8-3.1-.8-1.6 0-3.1.9-3.9 2.4-1.7 2.9-.4 7.1 1.2 9.4.8 1.1 1.7 2.4 3 2.3 1.2 0 1.6-.7 3-.7s1.8.7 3 .7c1.3 0 2.1-1.1 2.9-2.2.9-1.3 1.3-2.6 1.3-2.7-.1 0-2.5-1-2.5-3.8z', k: 'fill' },
      { t: 'path', d: 'M14.5 5.7c.6-.8 1.1-1.9 1-3-1 0-2.1.6-2.8 1.4-.6.7-1.2 1.8-1 2.9 1.1.1 2.1-.5 2.8-1.3z', k: 'fill' }
    ],
    microsoft: [
      { t: 'rect', x: 4, y: 4, w: 7.3, h: 7.3, k: 'fill' },
      { t: 'rect', x: 12.7, y: 4, w: 7.3, h: 7.3, k: 'fill' },
      { t: 'rect', x: 4, y: 12.7, w: 7.3, h: 7.3, k: 'fill' },
      { t: 'rect', x: 12.7, y: 12.7, w: 7.3, h: 7.3, k: 'fill' }
    ],
    windows: [
      { t: 'path', d: 'M3.8 6.3l7.1-1v6.5H3.8zM12.6 5.1l7.6-1.1v6.8h-7.6zM3.8 12.4h7.1v6.5l-7.1-1zM12.6 12.4h7.6v6.8l-7.6-1.1z', k: 'fill' }
    ],
    office: [
      { t: 'circle', cx: 12, cy: 12, r: 7.9, k: 'stroke', sw: 2.7 },
      { t: 'circle', cx: 17.6, cy: 6.4, r: 1.2, k: 'fill' }
    ],
    grammarly: [
      { t: 'circle', cx: 12, cy: 12, r: 8.7, k: 'stroke', sw: 2 },
      { t: 'path', d: 'M8.1 12.4l2.7 2.7 5.1-5.7', k: 'stroke', sw: 2 }
    ],
    envato: [
      { t: 'path', d: 'M19 4.9c-1.9-1.2-5-1.4-7.4-.3C7.7 6.3 5.8 9.9 6.5 13.5c.5 2.4 2.2 4.4 4.7 4.9 4 .8 7.9-2 8.4-6.1.3-2.7-.1-5.7-.6-7.4z', k: 'fill' },
      { t: 'path', d: 'M8.6 15.6c1.5-3.4 4.4-6 8.3-7', k: 'stroke', sw: 1.3, bg: 1 }
    ],
    nordvpn: [
      { t: 'circle', cx: 12, cy: 12, r: 9, k: 'stroke', sw: 1.7 },
      { t: 'path', d: 'M5.2 15.6L9.8 9l3 4.1 2.4-3.1 3.6 5.6', k: 'stroke', sw: 1.7 }
    ],
    amazon: [
      { t: 'text', txt: 'a', fs: 14, fw: 800, x: 12, y: 14.8, k: 'fill' },
      { t: 'path', d: 'M6.2 16.9c3.7 2.4 8.2 2.6 11.9.5', k: 'stroke', sw: 1.6 },
      { t: 'path', d: 'M17.2 18l1.7-.1-.8-1.5', k: 'stroke', sw: 1.6 }
    ],
    ps: [
      { t: 'path', d: 'M9.8 3.6v15.1l3.3 1V7.9c0-.8.4-1.2 1-.9.7.3 1 1 1 1.9 0 1.1-.4 1.6-1.3 2v2.9c1.9-.4 3.7-1.6 3.7-4.5 0-2.6-1.3-4-3.8-4.7z', k: 'fill' },
      { t: 'path', d: 'M4.8 17.5l4.6 1.6v-1.3l-2.7-.9 2.7-.9v-1.3l-4.6 1.6c-.7.3-.7.9 0 1.2z', k: 'fill' },
      { t: 'path', d: 'M14 16.2v1.3l2.5.9-2.5.9v1.3l4.4-1.6c.7-.3.7-.9 0-1.2z', k: 'fill' }
    ],
    tidal: [
      { t: 'path', d: 'M6.1 8.7l3.3 3.3-3.3 3.3-3.3-3.3z', k: 'fill' },
      { t: 'path', d: 'M12 8.7l3.3 3.3L12 15.3l-3.3-3.3z', k: 'fill' },
      { t: 'path', d: 'M17.9 8.7l3.3 3.3-3.3 3.3-3.3-3.3z', k: 'fill' },
      { t: 'path', d: 'M12 14.5l3.3 3.3L12 21.1l-3.3-3.3z', k: 'fill' }
    ],
    figma: [
      { t: 'path', d: 'M8.7 3.6H12v6.1H8.7a3.05 3.05 0 1 1 0-6.1z', k: 'fill' },
      { t: 'path', d: 'M12 3.6h3.3a3.05 3.05 0 1 1 0 6.1H12z', k: 'fill' },
      { t: 'path', d: 'M8.7 10.3H12v6.1H8.7a3.05 3.05 0 1 1 0-6.1z', k: 'fill' },
      { t: 'circle', cx: 15.3, cy: 13.35, r: 3.05, k: 'fill' },
      { t: 'path', d: 'M12 16.4v3.05a3.05 3.05 0 1 1-3.3-3.03z', k: 'fill' }
    ]
  };

  /* نگاشت نام پلتفرم محصول به کلید لوگو */
  var PLATFORM_KEY = {
    'Spotify': 'spotify', 'Netflix': 'netflix', 'YouTube': 'youtube',
    'ChatGPT': 'openai', 'Adobe': 'adobe', 'Canva': 'canva', 'Xbox': 'xbox',
    'Steam': 'steam', 'Disney+': 'disney', 'Apple Music': 'apple',
    'Microsoft 365': 'microsoft', 'Windows': 'windows', 'Office': 'office',
    'Grammarly': 'grammarly', 'Envato': 'envato', 'NordVPN': 'nordvpn',
    'OpenAI': 'openai', 'Amazon': 'amazon', 'PlayStation': 'ps',
    'Tidal': 'tidal', 'Figma': 'figma'
  };
  function logoKey(platform) {
    return PLATFORM_KEY[platform] || 'openai';
  }

  /* ---------- رندر لوگو به SVG (گروه داخلی) ---------- */
  function logoGroup(key, color, bg) {
    var items = LOGOS[key] || LOGOS.openai;
    var out = '';
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      var fill = it.k === 'fillBg' ? (bg || 'rgba(0,0,0,0.45)') : color;
      if (it.t === 'path') {
        if (it.k === 'stroke') {
          out += '<path d="' + it.d + '" fill="none" stroke="' + color + '" stroke-width="' + (it.sw || 1.6) + '" stroke-linecap="round" stroke-linejoin="round"/>';
        } else {
          out += '<path d="' + it.d + '" fill="' + fill + '"/>';
        }
      } else if (it.t === 'circle') {
        if (it.k === 'stroke') {
          out += '<circle cx="' + it.cx + '" cy="' + it.cy + '" r="' + it.r + '" fill="none" stroke="' + color + '" stroke-width="' + (it.sw || 1.6) + '"/>';
        } else {
          out += '<circle cx="' + it.cx + '" cy="' + it.cy + '" r="' + it.r + '" fill="' + fill + '"/>';
        }
      } else if (it.t === 'rect') {
        out += '<rect x="' + it.x + '" y="' + it.y + '" width="' + it.w + '" height="' + it.h + '" rx="' + (it.rx || 0) + '" fill="' + fill + '"/>';
      } else if (it.t === 'text') {
        out += '<text x="' + it.x + '" y="' + it.y + '" text-anchor="middle" font-family="Vazirmatn, Tahoma, sans-serif" font-size="' + it.fs + '" font-weight="' + (it.fw || 700) + '" fill="' + fill + '">' + it.txt + '</text>';
      }
    }
    return out;
  }

  function platformLogo(platform, size, color, bg) {
    size = size || 24;
    color = color || '#fff';
    return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" aria-hidden="true">' +
      logoGroup(logoKey(platform), color, bg) + '</svg>';
  }

  /* ---------- لوگوی برند (هلال ماه) ---------- */
  function logo(size) {
    size = size || 38;
    return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 48 48" aria-hidden="true">' +
      '<rect width="48" height="48" rx="9" fill="#19352e"/>' +
      '<path d="M30.5 9.5a15.2 15.2 0 1 0 0 29 17 17 0 0 1 0-29z" fill="#b8e77b"/>' +
      '<circle cx="32.8" cy="15.7" r="3" fill="#b8e77b"/></svg>';
  }

  /* ---------- آیکون دسته‌بندی ---------- */
  function catIcon(cat, size, filled) {
    size = size || 22;
    var c = cat.color;
    if (!filled) {
      return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="' + c + '" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + HLAR.ui.iconPath(cat.icon) + '</svg>';
    }
    return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 48 48" aria-hidden="true">' +
      '<defs><linearGradient id="cg' + cat.id + '" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="' + c + '"/><stop offset="1" stop-color="' + shade(c, -35) + '"/></linearGradient></defs>' +
      '<rect x="0" y="0" width="48" height="48" rx="13" fill="url(#cg' + cat.id + ')" opacity=".95"/>' +
      '<svg x="7" y="7" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' + HLAR.ui.iconPath(cat.icon) + '</svg></svg>';
  }

  /* =========================================================
     بندانگشتی محصول — سه ترکیب متفاوت
     variant 0: پوستر لوگو | 1: کارت اشتراک | 2: کلاژ پترن + قیمت
     ========================================================= */
  function thumb(p, w, h, variant) {
    return '<img class="product-photo" src="assets/products/' + encodeURIComponent(p.id) + '.webp" alt="' + HLAR.ui.esc(p.name) + '">';
  }

  function graphicThumb(p, w, h, variant) {
    w = w || 400; h = h || 300;
    var key = logoKey(p.platform);
    var bg = p.color;
    var iconSize = Math.min(w, h) * .34;
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" aria-hidden="true">' +
      '<rect width="' + w + '" height="' + h + '" fill="' + shade(bg, -38) + '"/>' +
      '<circle cx="' + w * .86 + '" cy="' + h * .88 + '" r="' + h * .57 + '" fill="' + shade(bg, -18) + '"/>' +
      '<path d="M0 ' + h * .88 + 'H' + w + '" stroke="#fff" stroke-opacity=".18"/>' +
      '<svg x="' + (w - iconSize) / 2 + '" y="' + (h - iconSize) / 2 + '" width="' + iconSize + '" height="' + iconSize + '" viewBox="0 0 24 24">' + logoGroup(key, '#fff', shade(bg, -38)) + '</svg>' +
      '<text x="' + w / 2 + '" y="' + h * .78 + '" text-anchor="middle" font-family="Arial,sans-serif" font-size="' + Math.min(22, w * .055) + '" font-weight="600" fill="#fff">' + HLAR.ui.esc(p.platform) + '</text></svg>';
  }

  function legacyThumb(p, w, h, variant) {
    w = w || 400; h = h || 300;
    variant = variant == null ? 0 : variant;
    var seed = hashCode(p.id);
    var r = rng(seed + variant * 977);
    var key = logoKey(p.platform);
    var cid = 'tg' + seed + 'v' + variant;

    function decor(op) {
      var s = '';
      for (var i = 0; i < 12; i++) {
        s += '<circle cx="' + Math.round(r() * w) + '" cy="' + Math.round(r() * h) + '" r="' + (1 + r() * 2.2).toFixed(1) + '" fill="#fff" opacity="' + (op * (0.15 + r() * 0.5)).toFixed(2) + '"/>';
      }
      for (var k = 0; k < 3; k++) {
        s += '<circle cx="' + Math.round(w * 0.16) + '" cy="' + Math.round(h * 0.85) + '" r="' + Math.round(52 + k * 40 + r() * 14) + '" fill="none" stroke="#fff" stroke-width="1.2" opacity="' + (op * (0.14 - k * 0.03)).toFixed(2) + '"/>';
      }
      return s;
    }
    function sparkle(x, y, s, o) {
      return '<path d="M' + x + ' ' + (y - s) + 'L' + (x + s * 0.28) + ' ' + (y - s * 0.28) + 'L' + (x + s) + ' ' + y + 'L' + (x + s * 0.28) + ' ' + (y + s * 0.28) + 'L' + x + ' ' + (y + s) + 'L' + (x - s * 0.28) + ' ' + (y + s * 0.28) + 'L' + (x - s) + ' ' + y + 'L' + (x - s * 0.28) + ' ' + (y - s * 0.28) + 'Z" fill="#fff" opacity="' + o + '"/>';
    }

    var inner = '';
    if (variant === 0) {
      var gs = Math.round(Math.min(w, h) * 0.30);
      var gx = w / 2 - gs / 2, gy = h / 2 - gs / 2 - h * 0.05;
      inner =
        '<circle cx="' + Math.round(w * 0.84) + '" cy="' + Math.round(h * 0.14) + '" r="' + Math.round(gs * 0.62) + '" fill="#fff" opacity="0.09"/>' +
        '<circle cx="' + Math.round(w * 0.13) + '" cy="' + Math.round(h * 0.16) + '" r="' + Math.round(gs * 0.34) + '" fill="#fff" opacity="0.08"/>' +
        decor(0.5) +
        sparkle(Math.round(w * 0.18), Math.round(h * 0.3), 7, 0.7) +
        sparkle(Math.round(w * 0.82), Math.round(h * 0.72), 5, 0.55) +
        '<rect x="' + (gx - 7) + '" y="' + (gy - 7) + '" width="' + (gs + 14) + '" height="' + (gs + 14) + '" rx="' + Math.round(gs * 0.3) + '" fill="#fff" opacity="0.14"/>' +
        '<rect x="' + gx + '" y="' + gy + '" width="' + gs + '" height="' + gs + '" rx="' + Math.round(gs * 0.26) + '" fill="#fff" opacity="0.18"/>' +
        '<rect x="' + gx + '" y="' + gy + '" width="' + gs + '" height="' + gs + '" rx="' + Math.round(gs * 0.26) + '" fill="none" stroke="#fff" stroke-opacity="0.35" stroke-width="1.4"/>' +
        '<svg x="' + (gx + gs * 0.24) + '" y="' + (gy + gs * 0.24) + '" width="' + (gs * 0.52) + '" height="' + (gs * 0.52) + '" viewBox="0 0 24 24">' + logoGroup(key, '#fff', 'rgba(0,0,0,0.4)') + '</svg>' +
        '<rect x="' + (w / 2 - 84) + '" y="' + (h - 58) + '" width="168" height="34" rx="17" fill="#0B0B14" opacity="0.4"/>' +
        '<text x="' + (w / 2) + '" y="' + (h - 35) + '" text-anchor="middle" font-family="Vazirmatn, Tahoma, sans-serif" font-size="16" font-weight="600" fill="#fff">' + HLAR.ui.esc(p.platform) + '</text>' +
        '<g transform="translate(14 14)">' +
        '<rect width="62" height="27" rx="13.5" fill="#0B0B14" opacity="0.42"/>' +
        '<text x="31" y="18.6" text-anchor="middle" font-family="Vazirmatn, Tahoma, sans-serif" font-size="13" font-weight="800" fill="#fff">★ ' + HLAR.ui.esc(HLAR.ui.fa(p.rating)) + '</text>' +
        '</g>';
    } else if (variant === 1) {
      var cw = Math.round(w * 0.76), ch = Math.round(h * 0.5);
      var cx0 = (w - cw) / 2, cy0 = (h - ch) / 2 - 8;
      inner =
        decor(0.45) +
        '<circle cx="' + Math.round(w * 0.88) + '" cy="' + Math.round(h * 0.12) + '" r="' + Math.round(w * 0.1) + '" fill="#fff" opacity="0.1"/>' +
        '<g transform="rotate(-4 ' + (w / 2) + ' ' + (h / 2) + ')">' +
        '<rect x="' + cx0 + '" y="' + cy0 + '" width="' + cw + '" height="' + ch + '" rx="18" fill="#fff" opacity="0.16"/>' +
        '<rect x="' + (cx0 + 2) + '" y="' + (cy0 + 2) + '" width="' + (cw - 4) + '" height="' + (ch - 4) + '" rx="16" fill="#fff" opacity="0.2"/>' +
        '<rect x="' + (cx0 + 2) + '" y="' + (cy0 + 2) + '" width="' + (cw - 4) + '" height="' + (ch - 4) + '" rx="16" fill="none" stroke="#fff" stroke-opacity="0.4" stroke-width="1.3"/>' +
        '<rect x="' + (cx0 + 8) + '" y="' + (cy0 - 9) + '" width="70" height="19" rx="9.5" fill="' + shade(p.color, -50) + '"/>' +
        '<text x="' + (cx0 + 43) + '" y="' + (cy0 + 4.6) + '" text-anchor="middle" font-family="Vazirmatn, Tahoma, sans-serif" font-size="11" font-weight="700" fill="#fff">اشتراک هلال</text>' +
        '<circle cx="' + (cx0 + cw - 54) + '" cy="' + (cy0 + ch / 2) + '" r="' + Math.round(ch * 0.3) + '" fill="#fff" opacity="0.92"/>' +
        '<svg x="' + (cx0 + cw - 54 - ch * 0.185) + '" y="' + (cy0 + ch / 2 - ch * 0.185) + '" width="' + (ch * 0.37) + '" height="' + (ch * 0.37) + '" viewBox="0 0 24 24">' + logoGroup(key, p.color, '#fff') + '</svg>' +
        '<rect x="' + (cx0 + 28) + '" y="' + (cy0 + 26) + '" width="' + Math.round(cw * 0.42) + '" height="12" rx="6" fill="#fff" opacity="0.9"/>' +
        '<rect x="' + (cx0 + 28) + '" y="' + (cy0 + 47) + '" width="' + Math.round(cw * 0.28) + '" height="9" rx="4.5" fill="#fff" opacity="0.45"/>' +
        '<rect x="' + (cx0 + 28) + '" y="' + (cy0 + ch - 36) + '" width="' + Math.round(cw * 0.2) + '" height="9" rx="4.5" fill="#fff" opacity="0.3"/>' +
        '</g>' +
        '<path d="M0 0L' + w + ' ' + h + '" stroke="#fff" stroke-opacity="0.1" stroke-width="' + Math.round(w * 0.16) + '"/>' +
        sparkle(Math.round(w * 0.12), Math.round(h * 0.2), 6, 0.6) +
        '<rect x="' + (w / 2 - 78) + '" y="' + (h - 52) + '" width="156" height="30" rx="15" fill="#0B0B14" opacity="0.4"/>' +
        '<text x="' + (w / 2) + '" y="' + (h - 31) + '" text-anchor="middle" font-family="Vazirmatn, Tahoma, sans-serif" font-size="14" font-weight="600" fill="#fff">' + HLAR.ui.esc(p.platform) + '</text>';
    } else {
      var tile = Math.round(w / 4.4);
      var pat = '';
      for (var ix = 0; ix < 5; ix++) {
        for (var iy = 0; iy < 4; iy++) {
          var px = tile * ix + tile / 2 + (iy % 2 ? tile * 0.28 : -tile * 0.1);
          var py = tile * 0.78 * iy + tile * 0.5;
          if (py > h + 12) continue;
          var rot = Math.round(r() * 24 - 12);
          pat += '<g transform="translate(' + Math.round(px) + ' ' + Math.round(py) + ') rotate(' + rot + ')" opacity="' + (0.13 + r() * 0.1).toFixed(2) + '">' +
            '<svg x="-13" y="-13" width="26" height="26" viewBox="0 0 24 24">' + logoGroup(key, '#fff', 'rgba(0,0,0,0.3)') + '</svg></g>';
        }
      }
      var minP = p.plans[0];
      for (var i2 = 1; i2 < p.plans.length; i2++) if (p.plans[i2].price < minP.price) minP = p.plans[i2];
      var pw = 208, ph = 58;
      inner =
        pat +
        '<circle cx="' + (w / 2) + '" cy="' + (h / 2) + '" r="' + Math.round(pw * 0.78) + '" fill="#0B0B14" opacity="0.18"/>' +
        '<rect x="' + (w / 2 - pw / 2) + '" y="' + (h / 2 - ph / 2) + '" width="' + pw + '" height="' + ph + '" rx="' + (ph / 2) + '" fill="#fff"/>' +
        '<text x="' + (w / 2 + 12) + '" y="' + (h / 2 - 5) + '" text-anchor="middle" font-family="Vazirmatn, Tahoma, sans-serif" font-size="12" fill="' + shade(p.color, -55) + '">شروع از</text>' +
        '<text x="' + (w / 2 + 12) + '" y="' + (h / 2 + 16) + '" text-anchor="middle" font-family="Vazirmatn, Tahoma, sans-serif" font-size="16.5" font-weight="800" fill="' + shade(p.color, -55) + '">' + HLAR.ui.esc(HLAR.ui.money(minP.price)) + '</text>' +
        '<g transform="translate(' + (w / 2 - pw / 2 + 26) + ' ' + (h / 2) + ')">' +
        '<circle r="20" fill="' + p.color + '"/>' +
        '<svg x="-11" y="-11" width="22" height="22" viewBox="0 0 24 24">' + logoGroup(key, '#fff', p.color) + '</svg></g>' +
        sparkle(Math.round(w * 0.85), Math.round(h * 0.18), 8, 0.7) +
        sparkle(Math.round(w * 0.1), Math.round(h * 0.75), 5, 0.5) +
        '<rect x="14" y="14" width="62" height="27" rx="13.5" fill="#0B0B14" opacity="0.42"/>' +
        '<text x="45" y="32.6" text-anchor="middle" font-family="Vazirmatn, Tahoma, sans-serif" font-size="13" font-weight="800" fill="#fff">★ ' + HLAR.ui.esc(HLAR.ui.fa(p.rating)) + '</text>';
    }

    return '<svg class="thumb-svg" viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="xMidYMid slice" role="img" aria-label="' + HLAR.ui.esc(p.name) + '">' +
      '<defs>' +
      '<linearGradient id="' + cid + '" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="' + p.color + '"/><stop offset="1" stop-color="' + p.color2 + '"/></linearGradient>' +
      '</defs>' +
      '<rect width="' + w + '" height="' + h + '" fill="url(#' + cid + ')"/>' +
      inner +
      '</svg>';
  }

  /* ---------- آواتار (حرف اول نام + حلقه) ---------- */
  function avatar(name, seed, size) {
    size = size || 44;
    seed = (seed == null ? hashCode(name) : seed);
    var pal = palette(seed % PALETTES.length);
    var r = rng(seed + 7);
    var parts = String(name || 'ک').trim().split(/\s+/);
    var ini = (parts[0] ? parts[0][0] : 'ک') + (parts[1] ? parts[1][0] : '');
    var dots = '';
    for (var i = 0; i < 4; i++) {
      dots += '<circle cx="' + Math.round(r() * 96) + '" cy="' + Math.round(r() * 96) + '" r="' + (2 + r() * 5).toFixed(1) + '" fill="#fff" opacity="' + (0.12 + r() * 0.2).toFixed(2) + '"/>';
    }
    return '<svg class="avatar-svg" width="' + size + '" height="' + size + '" viewBox="0 0 96 96" aria-hidden="true">' +
      '<defs><linearGradient id="av' + seed + '" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="' + pal[0] + '"/><stop offset="1" stop-color="' + pal[1] + '"/></linearGradient></defs>' +
      '<rect width="96" height="96" rx="48" fill="url(#av' + seed + ')"/>' +
      '<circle cx="24" cy="76" r="26" fill="#fff" opacity="0.12"/>' + dots +
      '<circle cx="48" cy="48" r="41" fill="none" stroke="#fff" stroke-opacity="0.35" stroke-width="2"/>' +
      '<text x="48" y="61" text-anchor="middle" font-family="Vazirmatn, Tahoma, sans-serif" font-size="37" font-weight="800" fill="#fff">' + HLAR.ui.esc(ini) + '</text></svg>';
  }

  /* ---------- صحنه هیرو با لوگوی پلتفرم‌ها ---------- */
  function hero() {
    return '<img class="hero-art" src="assets/banners/hero.webp" alt="کارت‌های اشتراک سرویس‌های دیجیتال">';
  }

  function graphicHero() {
    var tiles = [
      ['spotify', 'Spotify', '#b8e77b', '#122b22', 0, 0],
      ['openai', 'ChatGPT', '#eeeae0', '#192d29', 180, 0],
      ['netflix', 'Netflix', '#ef5149', '#241c1b', 0, 180],
      ['apple', 'Apple Music', '#d9d8ed', '#24233a', 180, 180]
    ];
    return '<svg class="hero-art" viewBox="0 0 360 360" role="img" aria-label="سرویس‌های دیجیتال هلال">' +
      tiles.map(function (tile) {
        return '<g transform="translate(' + tile[4] + ' ' + tile[5] + ')">' +
          '<rect x="3" y="3" width="174" height="174" rx="5" fill="' + tile[2] + '"/>' +
          '<path d="M19 29h142M19 145h142" stroke="' + tile[3] + '" opacity=".25"/>' +
          '<text x="19" y="21" font-family="Arial,sans-serif" font-size="8" letter-spacing="2" fill="' + tile[3] + '">HLAR / DIGITAL</text>' +
          '<svg x="58" y="47" width="64" height="76" viewBox="0 0 24 24">' + logoGroup(tile[0], tile[3], tile[2]) + '</svg>' +
          '<text x="19" y="162" font-family="Arial,sans-serif" font-size="13" font-weight="700" fill="' + tile[3] + '">' + tile[1] + '</text></g>';
      }).join('') + '</svg>';
  }

  function legacyHero() {
    var r = rng(4242);
    var sparks = '';
    for (var i = 0; i < 20; i++) {
      sparks += '<circle cx="' + (30 + r() * 500).toFixed(0) + '" cy="' + (16 + r() * 380).toFixed(0) + '" r="' + (0.8 + r() * 2.4).toFixed(1) + '" fill="#fff" opacity="' + (0.1 + r() * 0.3).toFixed(2) + '"/>';
    }
    function plus(x, y, s, o) {
      return '<path d="M' + x + ' ' + (y - s) + 'V' + (y + s) + 'M' + (x - s) + ' ' + y + 'H' + (x + s) + '" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity="' + o + '"/>';
    }
    function floatCard(x, y, key, plat, cls, rot) {
      return '<g class="hero-float ' + (cls || '') + '" transform="translate(' + x + ' ' + y + ') rotate(' + (rot || 0) + ' 75 43)" opacity="0.98">' +
        '<rect width="150" height="86" rx="16" fill="#ffffff" opacity="0.14"/>' +
        '<rect x="1" y="1" width="148" height="84" rx="15" fill="#ffffff" opacity="0.1"/>' +
        '<rect x="1.5" y="1.5" width="147" height="83" rx="14.5" fill="none" stroke="#fff" stroke-opacity="0.3" stroke-width="1"/>' +
        '<circle cx="33" cy="31" r="17" fill="#fff"/>' +
        '<svg x="21" y="19" width="24" height="24" viewBox="0 0 24 24">' + logoGroup(key, '#7C3AED', '#fff') + '</svg>' +
        '<rect x="58" y="16" width="72" height="9" rx="4.5" fill="#fff" opacity="0.8"/>' +
        '<rect x="58" y="32" width="46" height="7" rx="3.5" fill="#fff" opacity="0.4"/>' +
        '<rect x="14" y="58" width="122" height="8" rx="4" fill="#fff" opacity="0.28"/>' +
        '<rect x="14" y="58" width="78" height="8" rx="4" fill="#fff" opacity="0.9"/>' +
        '<text x="128" y="80" text-anchor="middle" font-family="Vazirmatn, Tahoma, sans-serif" font-size="10.5" fill="#fff" opacity="0.85">' + plat + '</text>' +
        '</g>';
    }
    return '<svg class="hero-art" viewBox="0 0 560 420" role="img" aria-label="تصویر تزئینی فروشگاه هلال">' +
      '<defs>' +
      '<radialGradient id="heroGlow" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#fff" stop-opacity="0.35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="heroG1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8B5CF6"/><stop offset="1" stop-color="#06B6D4"/></linearGradient>' +
      '</defs>' +
      '<ellipse cx="290" cy="216" rx="200" ry="188" fill="url(#heroGlow)"/>' +
      '<circle cx="290" cy="212" r="118" fill="#fff" opacity="0.1"/>' +
      '<circle cx="290" cy="212" r="152" fill="none" stroke="#fff" stroke-opacity="0.3" stroke-width="1.6" stroke-dasharray="3 10"/>' +
      '<circle cx="290" cy="212" r="190" fill="none" stroke="#fff" stroke-opacity="0.14" stroke-width="1.4" stroke-dasharray="2 12"/>' +
      sparks +
      plus(112, 84, 6, 0.5) + plus(468, 320, 5, 0.4) + plus(508, 96, 7, 0.45) +
      /* ماه هلال مرکزی */
      '<g class="hero-float f0">' +
      '<circle cx="290" cy="205" r="66" fill="#fff" opacity="0.96"/>' +
      '<path d="M310 168a44 44 0 1 0 0 74 48 48 0 0 1 0-74z" fill="#7C3AED"/>' +
      '<circle cx="315" cy="176" r="7" fill="#06B6D4"/>' +
      '<path d="M258 232l1.6-3.8 3.8-1.6-3.8-1.6-1.6-3.8-1.6 3.8-3.8 1.6 3.8 1.6z" fill="#06B6D4"/>' +
      '</g>' +
      '<ellipse cx="290" cy="368" rx="150" ry="16" fill="#0B0B14" opacity="0.18"/>' +
      floatCard(14, 88, 'spotify', 'Spotify', 'f1', -4) +
      floatCard(388, 44, 'openai', 'ChatGPT', 'f2', 3) +
      floatCard(392, 288, 'netflix', 'Netflix', 'f3', -3) +
      floatCard(28, 292, 'apple', 'Apple Music', 'f4', 4) +
      '<g transform="translate(236 292)"><rect width="108" height="42" rx="13" fill="#fff"/>' +
      '<text x="54" y="27.5" text-anchor="middle" font-family="Vazirmatn, Tahoma, sans-serif" font-size="17" font-weight="800" fill="#7C3AED">تحویل آنی</text></g>' +
      '<g class="hero-float f5" transform="translate(438 196)"><circle r="27" fill="#fff"/>' +
      '<path d="M426 200l7 7 12-13" transform="translate(-18 -8)" fill="none" stroke="#10B981" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></g>' +
      '</svg>';
  }

  /* ---------- تصویر بنر تخفیف (جعبه هدیه) ---------- */
  function giftArt() {
    return '<img class="gift-art" src="assets/banners/winter.webp" alt="هدیه و تخفیف زمستانی هلال">';
  }

  function graphicGiftArt() {
    return '<svg viewBox="0 0 320 190" class="gift-art" role="img" aria-label="جعبه هدیه تخفیف">' +
      '<defs><linearGradient id="gfG" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="#7C3AED"/><stop offset="1" stop-color="#06B6D4"/></linearGradient></defs>' +
      '<circle cx="160" cy="100" r="86" fill="url(#gfG)" opacity="0.9"/>' +
      '<circle cx="160" cy="100" r="86" fill="none" stroke="#fff" stroke-opacity="0.35" stroke-width="1.4" stroke-dasharray="3 8"/>' +
      '<path d="M28 44l1.7-4 4-1.7-4-1.7-1.7-4-1.7 4-4 1.7 4 1.7z" fill="#FDE68A"/>' +
      '<path d="M292 148l1.4-3.4 3.4-1.4-3.4-1.4-1.4-3.4-1.4 3.4-3.4 1.4 3.4 1.4z" fill="#FDE68A"/>' +
      '<circle cx="52" cy="140" r="3" fill="#fff" opacity=".6"/><circle cx="272" cy="46" r="2.5" fill="#fff" opacity=".5"/>' +
      '<g class="gift-box">' +
      '<rect x="112" y="88" width="96" height="66" rx="8" fill="#fff"/>' +
      '<rect x="104" y="72" width="112" height="26" rx="7" fill="#FDE68A"/>' +
      '<rect x="150" y="72" width="20" height="82" fill="#7C3AED"/>' +
      '<rect x="150" y="72" width="20" height="82" fill="#0B0B14" opacity="0.08"/>' +
      '<path d="M160 72c-6-14-20-16-24-10-3.6 5.4 2 10.6 24 10.6s27.6-5.2 24-10.6c-4-6-18-4-24 10z" fill="none" stroke="#7C3AED" stroke-width="5" stroke-linecap="round"/>' +
      '</g>' +
      '<g transform="translate(214 58) rotate(10)"><circle r="30" fill="#fff"/>' +
      '<text y="8" text-anchor="middle" font-family="Vazirmatn, Tahoma, sans-serif" font-size="19" font-weight="800" fill="#DC2626">۲۰٪</text></g>' +
      '<g class="hero-float f2" transform="translate(66 96)"><circle r="17" fill="#fff"/><path d="M60 96l4.5 4.5 8-9" transform="translate(-9 -2.5)" fill="none" stroke="#10B981" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></g>' +
      '</svg>';
  }

  /* ---------- تصویر حالت خالی ---------- */
  function emptyState(kind) {
    kind = kind || 'default';
    var g = '#7C3AED', g2 = '#06B6D4';
    var art = '';
    if (kind === 'search') {
      art = '<circle cx="78" cy="60" r="34" fill="none" stroke="' + g + '" stroke-width="5" opacity=".5"/>' +
        '<path d="M103 86l28 28" stroke="' + g2 + '" stroke-width="7" stroke-linecap="round"/>' +
        '<path d="M60 60a18 18 0 0 1 18-14" fill="none" stroke="' + g + '" stroke-width="4" stroke-linecap="round"/>' +
        '<circle cx="112" cy="112" r="5" fill="' + g2 + '" opacity=".5"/><circle cx="36" cy="30" r="4" fill="' + g + '" opacity=".4"/>';
    } else if (kind === 'cart' || kind === 'package') {
      art = '<path d="M36 46l10-18h68l10 18v48a8 8 0 0 1-8 8H44a8 8 0 0 1-8-8z" fill="none" stroke="' + g + '" stroke-width="5" opacity=".55" stroke-linejoin="round"/>' +
        '<path d="M36 46h88" stroke="' + g2 + '" stroke-width="5" stroke-linecap="round" opacity=".7"/>' +
        '<path d="M70 62a10 10 0 0 0 20 0" fill="none" stroke="' + g + '" stroke-width="5" stroke-linecap="round" opacity=".7"/>' +
        '<circle cx="118" cy="26" r="6" fill="' + g2 + '" opacity=".4"/>';
    } else if (kind === 'clock' || kind === 'subs') {
      art = '<circle cx="80" cy="68" r="44" fill="none" stroke="' + g + '" stroke-width="5" opacity=".55"/>' +
        '<path d="M80 44v26l17 12" fill="none" stroke="' + g2 + '" stroke-width="5" stroke-linecap="round"/>' +
        '<circle cx="128" cy="40" r="5" fill="' + g + '" opacity=".45"/>' +
        '<path d="M30 106l7-3" stroke="' + g2 + '" stroke-width="4" stroke-linecap="round" opacity=".5"/>';
    } else if (kind === 'message' || kind === 'tickets') {
      art = '<path d="M34 44a12 12 0 0 1 12-12h68a12 12 0 0 1 12 12v36a12 12 0 0 1-12 12H62l-24 20v-20h-4a12 12 0 0 1-12-12z" fill="none" stroke="' + g + '" stroke-width="5" opacity=".55" stroke-linejoin="round"/>' +
        '<path d="M56 52h48M56 66h32" stroke="' + g2 + '" stroke-width="5" stroke-linecap="round" opacity=".6"/>' +
        '<circle cx="120" cy="106" r="6" fill="' + g + '" opacity=".4"/>';
    } else if (kind === 'wallet') {
      art = '<rect x="34" y="42" width="92" height="60" rx="12" fill="none" stroke="' + g + '" stroke-width="5" opacity=".55"/>' +
        '<path d="M34 58h92" stroke="' + g2 + '" stroke-width="5" opacity=".6"/>' +
        '<path d="M108 76h10" stroke="' + g + '" stroke-width="6" stroke-linecap="round" opacity=".7"/>' +
        '<circle cx="126" cy="34" r="5" fill="' + g2 + '" opacity=".45"/>';
    } else {
      art = '<rect x="40" y="30" width="80" height="80" rx="18" fill="none" stroke="' + g + '" stroke-width="5" opacity=".55"/>' +
        '<path d="M60 62h40M60 78h26" stroke="' + g2 + '" stroke-width="5" stroke-linecap="round" opacity=".65"/>' +
        '<circle cx="112" cy="102" r="10" fill="' + g2 + '" opacity=".35"/>' +
        '<circle cx="34" cy="98" r="5" fill="' + g + '" opacity=".4"/>';
    }
    return '<svg width="170" height="132" viewBox="0 0 170 132" aria-hidden="true">' +
      '<ellipse cx="82" cy="118" rx="56" ry="9" fill="' + g + '" opacity="0.1"/>' + art + '</svg>';
  }

  /* ---------- تصویر ۴۰۴ ---------- */
  function notFound() {
    return '<svg width="230" height="170" viewBox="0 0 230 170" aria-hidden="true">' +
      '<defs><linearGradient id="nfG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7C3AED"/><stop offset="1" stop-color="#06B6D4"/></linearGradient></defs>' +
      '<circle cx="112" cy="72" r="62" fill="none" stroke="url(#nfG)" stroke-width="3" stroke-dasharray="4 9" opacity=".8"/>' +
      '<rect x="74" y="46" width="76" height="58" rx="16" fill="none" stroke="url(#nfG)" stroke-width="4"/>' +
      '<circle cx="96" cy="72" r="6" fill="#7C3AED"/><circle cx="128" cy="72" r="6" fill="#06B6D4"/>' +
      '<path d="M94 92c5 6 11 9 18 9s13-3 18-9" fill="none" stroke="url(#nfG)" stroke-width="4" stroke-linecap="round"/>' +
      '<path d="M86 32l-11-13M138 32l11-13" stroke="url(#nfG)" stroke-width="4" stroke-linecap="round"/>' +
      '<path d="M170 40c6 2 8 8 6 14M186 34c9 4 13 14 10 24" stroke="#06B6D4" stroke-width="3" stroke-linecap="round" fill="none" opacity=".6"/>' +
      '<text x="112" y="150" text-anchor="middle" font-family="Vazirmatn, Tahoma, sans-serif" font-size="30" font-weight="800" fill="url(#nfG)">۴۰۴</text></svg>';
  }

  /* ---------- نقش‌های درگاه پرداخت ---------- */
  function gateway(id) {
    var inner = '';
    if (id === 'zarin') {
      inner = '<rect width="46" height="46" rx="13" fill="#FFB10A"/><rect x="1" y="1" width="44" height="44" rx="12" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1.4"/>' +
        '<path d="M15 14.5h13a7.6 7.6 0 0 1 2.8 14.6L34.5 32h-6.8l-3.3-3.8H21.5v3.8h-6.5zM21.5 20v3.7h6.6a1.9 1.9 0 0 0 0-3.7z" fill="#fff"/>';
    } else if (id === 'intl') {
      inner = '<rect width="46" height="46" rx="13" fill="#3B82F6"/><circle cx="23" cy="23" r="11.5" fill="none" stroke="#fff" stroke-width="2.3"/>' +
        '<path d="M11.5 23h23M23 11.5c4.4 4.4 6.4 8.7 6.4 11.5s-2 7.1-6.4 11.5c-4.4-4.4-6.4-8.7-6.4-11.5s2-7.1 6.4-11.5z" fill="none" stroke="#fff" stroke-width="2"/>';
    } else if (id === 'wallet') {
      inner = '<rect width="46" height="46" rx="13" fill="#7C3AED"/><rect x="10" y="14" width="26" height="20" rx="5" fill="none" stroke="#fff" stroke-width="2.5"/>' +
        '<path d="M10 21.5h26M27 28.5h4.6" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>';
    } else {
      inner = '<rect width="46" height="46" rx="13" fill="#10B981"/><path d="M12 24l7 7 15-16" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>';
    }
    return '<svg width="46" height="46" viewBox="0 0 46 46" aria-hidden="true">' + inner + '</svg>';
  }

  /* ---------- نمودار داشبورد ---------- */
  function chart(values, labels) {
    var w = 320, h = 152, gap = 18;
    var n = values.length;
    var bw = (w - gap * (n + 1)) / n;
    var max = Math.max.apply(null, values) * 1.18;
    var bars = '', texts = '', grid = '';
    for (var gI = 1; gI <= 3; gI++) {
      var gy = 24 + ((h - 50) / 3) * (gI - 1);
      grid += '<line x1="8" y1="' + gy + '" x2="' + (w - 8) + '" y2="' + gy + '" stroke="currentColor" stroke-opacity="0.1" stroke-width="1" stroke-dasharray="3 5"/>';
    }
    for (var i = 0; i < n; i++) {
      var bh = Math.round((values[i] / max) * (h - 52));
      var x = gap + i * (bw + gap);
      var y = h - 28 - bh;
      bars += '<rect x="' + x + '" y="' + y + '" width="' + bw + '" height="' + bh + '" rx="7" fill="url(#chG)"><animate attributeName="height" from="0" to="' + bh + '" dur="0.6s" fill="freeze"/></rect>' +
        '<text x="' + (x + bw / 2) + '" y="' + (y - 7) + '" text-anchor="middle" font-size="12" font-weight="700" fill="currentColor" opacity=".78">' + HLAR.ui.fa(values[i]) + '</text>';
      texts += '<text x="' + (x + bw / 2) + '" y="' + (h - 9) + '" text-anchor="middle" font-size="11" fill="currentColor" opacity=".55">' + HLAR.ui.esc(labels[i]) + '</text>';
    }
    return '<svg class="mini-chart" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="نمودار سفارش‌ها">' +
      '<defs><linearGradient id="chG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7C3AED"/><stop offset="1" stop-color="#06B6D4"/></linearGradient></defs>' +
      grid + bars + texts + '</svg>';
  }

  /* ---------- نقاشی لوگو روی Canvas با Path2D ---------- */
  function drawLogoCanvas(ctx, key, cx, cy, size, color, bgColor) {
    var items = LOGOS[key] || LOGOS.openai;
    var s = size / 24;
    ctx.save();
    ctx.translate(cx - 12 * s, cy - 12 * s);
    ctx.scale(s, s);
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      try {
        if (it.t === 'path') {
          var p = new Path2D(it.d);
          if (it.k === 'stroke') {
            ctx.lineWidth = it.sw || 1.6;
            ctx.strokeStyle = color;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.stroke(p);
          } else {
            ctx.fillStyle = it.k === 'fillBg' ? (bgColor || 'rgba(0,0,0,0.45)') : color;
            ctx.fill(p);
          }
        } else if (it.t === 'circle') {
          ctx.beginPath();
          ctx.arc(it.cx, it.cy, it.r, 0, Math.PI * 2);
          if (it.k === 'stroke') {
            ctx.lineWidth = it.sw || 1.6;
            ctx.strokeStyle = color;
            ctx.stroke();
          } else {
            ctx.fillStyle = it.k === 'fillBg' ? (bgColor || 'rgba(0,0,0,0.45)') : color;
            ctx.fill();
          }
        } else if (it.t === 'rect') {
          ctx.fillStyle = color;
          ctx.fillRect(it.x, it.y, it.w, it.h);
        } else if (it.t === 'text') {
          ctx.fillStyle = color;
          ctx.font = (it.fw || 700) + ' ' + it.fs + 'px Vazirmatn, Tahoma, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'alphabetic';
          ctx.fillText(it.txt, it.x, it.y);
        }
      } catch (e) { /* مسیر نامعتبر — رد می‌شود */ }
    }
    ctx.restore();
  }

  /* ---------- نقاشی روی Canvas (کاور محصول و مقاله) ---------- */
  function paintCover(canvas, kind, item) {
    var dpr = window.devicePixelRatio || 1;
    var rect = canvas.getBoundingClientRect();
    var w = Math.max(320, Math.round(rect.width || 640));
    var h = Math.round(w * 0.62);
    canvas.width = w * dpr; canvas.height = h * dpr;
    canvas.style.height = h + 'px';
    var ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);

    var seed = hashCode(item.id + kind);
    var r = rng(seed);
    var pal = kind === 'product' ? [item.color, item.color2] : palette(seed % PALETTES.length);

    var g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, pal[0]); g.addColorStop(1, pal[1]);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    for (var i = 0; i < 5; i++) {
      var cx = r() * w, cy = r() * h, rad = 60 + r() * 150;
      var rg = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
      rg.addColorStop(0, 'rgba(255,255,255,' + (0.05 + r() * 0.1).toFixed(2) + ')');
      rg.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = rg;
      ctx.fillRect(cx - rad, cy - rad, rad * 2, rad * 2);
    }
    ctx.lineWidth = 1.2;
    for (var k = 0; k < 4; k++) {
      ctx.strokeStyle = 'rgba(255,255,255,' + (0.14 - k * 0.025).toFixed(2) + ')';
      ctx.beginPath();
      ctx.arc(w * 0.12, h * 0.9, 50 + k * 40, 0, Math.PI * 2);
      ctx.stroke();
    }
    for (var d = 0; d < 60; d++) {
      ctx.fillStyle = 'rgba(255,255,255,' + (0.08 + r() * 0.22).toFixed(2) + ')';
      ctx.beginPath();
      ctx.arc(r() * w, r() * h, 0.8 + r() * 2.2, 0, Math.PI * 2);
      ctx.fill();
    }

    if (kind === 'product') {
      var s = Math.round(Math.min(w * 0.27, 150));
      var bx = w / 2, by = h / 2 - 10;
      ctx.save();
      ctx.translate(bx, by);
      ctx.fillStyle = 'rgba(255,255,255,0.16)';
      roundRect(ctx, -s / 2 - 8, -s / 2 - 8, s + 16, s + 16, s * 0.3); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.18)';
      roundRect(ctx, -s / 2, -s / 2, s, s, s * 0.26); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.35)';
      ctx.lineWidth = 1.6;
      roundRect(ctx, -s / 2, -s / 2, s, s, s * 0.26); ctx.stroke();
      drawLogoCanvas(ctx, logoKey(item.platform), 0, 0, s * 0.56, '#ffffff', 'rgba(0,0,0,0.4)');
      ctx.restore();

      ctx.fillStyle = 'rgba(10,10,20,0.4)';
      var tag = item.platform;
      ctx.font = '600 20px Vazirmatn, Tahoma, sans-serif';
      var tw = ctx.measureText(tag).width + 46;
      roundRect(ctx, w / 2 - tw / 2, h - 88, tw, 40, 20); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.96)';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(tag, w / 2, h - 67);

      /* بج امتیاز */
      ctx.fillStyle = 'rgba(10,10,20,0.42)';
      roundRect(ctx, 18, 18, 66, 30, 15); ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = '800 14px Vazirmatn, Tahoma, sans-serif';
      ctx.fillText('★ ' + HLAR.ui.fa(item.rating), 51, 34);
    } else {
      ctx.strokeStyle = 'rgba(255,255,255,0.35)';
      ctx.lineWidth = 2;
      for (var wv = 0; wv < 3; wv++) {
        ctx.beginPath();
        var baseY = h * (0.55 + wv * 0.14);
        ctx.moveTo(-20, baseY);
        for (var x2 = -20; x2 < w + 20; x2 += 24) {
          ctx.lineTo(x2, baseY + Math.sin((x2 / 60) + wv * 1.7 + seed % 6) * (16 - wv * 4));
        }
        ctx.stroke();
      }
      ctx.setLineDash([3, 9]);
      ctx.strokeStyle = 'rgba(255,255,255,0.3)';
      ctx.beginPath();
      ctx.arc(w * 0.82, h * 0.26, 52, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(255,255,255,0.94)';
      ctx.beginPath();
      ctx.arc(w * 0.82, h * 0.26, 36, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = pal[0];
      ctx.font = '800 36px Vazirmatn, Tahoma, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('»', w * 0.82, h * 0.26 + 2);
      ctx.fillStyle = 'rgba(10,10,20,0.4)';
      ctx.font = '700 16px Vazirmatn, Tahoma, sans-serif';
      var t2 = item.cat;
      var tw2 = ctx.measureText(t2).width + 36;
      roundRect(ctx, 24, h - 66, tw2, 36, 18); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.96)';
      ctx.textAlign = 'left';
      ctx.fillText(t2, 42, h - 47);
    }
    canvas.setAttribute('data-painted', '1');
  }

  function roundRect(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  /* hydrate: بعد از هر رندر، بوم‌های data-cover را نقاشی می‌کند */
  function hydrate(root) {
    root = root || document;
    var canvases = root.querySelectorAll('canvas[data-cover]');
    for (var i = 0; i < canvases.length; i++) {
      var c = canvases[i];
      if (c.getAttribute('data-painted')) continue;
      var kind = c.getAttribute('data-cover');
      var id = c.getAttribute('data-id');
      var item = kind === 'product' ? HLAR.DBX.product(id) : HLAR.DBX.post(id);
      if (!item) continue;
      try {
        var img = document.createElement('img');
        img.className = 'cover-photo';
        img.src = 'assets/' + (kind === 'product' ? 'products' : 'articles') + '/' + encodeURIComponent(id) + '.webp';
        img.alt = item.name || item.title || '';
        c.replaceWith(img);
      }
      catch (e) { /* بی‌صدا */ }
    }
  }

  return {
    rng: rng, hashCode: hashCode, palette: palette, shade: shade,
    logo: logo, catIcon: catIcon, thumb: thumb, avatar: avatar,
    logoGroup: logoGroup, logoKey: logoKey, platformLogo: platformLogo,
    hero: hero, giftArt: giftArt, emptyState: emptyState, notFound: notFound,
    gateway: gateway, chart: chart, paintCover: paintCover, hydrate: hydrate
  };
})();
