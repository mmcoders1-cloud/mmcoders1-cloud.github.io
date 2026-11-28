/* آیکون‌های SVG درون‌خطی — بدون وابستگی خارجی */
(function (global) {
  "use strict";
  var P = {
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    cart: '<circle cx="9" cy="20" r="1.6"/><circle cx="18" cy="20" r="1.6"/><path d="M2.5 3h2.2l2.4 12.1a1.6 1.6 0 0 0 1.6 1.3h8.9a1.6 1.6 0 0 0 1.6-1.3L21 7H6"/>',
    heart: '<path d="M20.8 5.9a5.1 5.1 0 0 0-7.3 0L12 7.4l-1.5-1.5a5.1 5.1 0 0 0-7.3 7.3l1.5 1.5L12 22l7.3-7.3 1.5-1.5a5.1 5.1 0 0 0 0-7.3z"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>',
    menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
    close: '<path d="M18 6 6 18M6 6l12 12"/>',
    chevronLeft: '<path d="m15 18-6-6 6-6"/>',
    chevronDown: '<path d="m6 9 6 6 6-6"/>',
    arrowLeft: '<path d="M19 12H5M12 19l-7-7 7-7"/>',
    arrowUpRight: '<path d="M7 17 17 7M9 7h8v8"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    checkCircle: '<circle cx="12" cy="12" r="9.5"/><path d="m8 12.5 2.6 2.6L16 9.6"/>',
    truck: '<path d="M2 6.5h11v10H2zM13 10h4.6l3.4 3.3v3.2h-8z"/><circle cx="6.5" cy="18.5" r="1.7"/><circle cx="17" cy="18.5" r="1.7"/>',
    shield: '<path d="M12 2.6 4.5 6v6c0 4.6 3.2 8.2 7.5 9.4 4.3-1.2 7.5-4.8 7.5-9.4V6z"/><path d="m9 12 2.2 2.2L15.5 10"/>',
    palette: '<path d="M12 21.5a9.5 9.5 0 1 1 9.5-9.5c0 1.9-1.9 2.6-3.4 2.6h-1.4a2.1 2.1 0 0 0-1.5 3.6c.7.7.3 2-.8 2.3a9 9 0 0 1-2.4.3z"/><circle cx="7.6" cy="12" r="1.2"/><circle cx="10" cy="8" r="1.2"/><circle cx="14.6" cy="7.7" r="1.2"/>',
    sparkles: '<path d="M12 3l1.9 4.9L18.8 10l-4.9 1.9L12 17l-1.9-5.1L5.2 10l4.9-2.1z"/><path d="M18.5 15.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/>',
    ruler: '<path d="M3.4 15.2 15.2 3.4l5.4 5.4L8.8 20.6z"/><path d="m7.5 11 2 2M10.5 8l2 2M13.5 5l2 2"/>',
    image: '<rect x="3" y="3.5" width="18" height="17" rx="2.5"/><circle cx="8.5" cy="9.5" r="1.8"/><path d="m3.5 17.5 5-4.5 4 3.5 3.5-3 4.5 4"/>',
    upload: '<path d="M21 15v3.5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V15"/><path d="M12 3v13M7.5 7.5 12 3l4.5 4.5"/>',
    dashboard: '<rect x="3" y="3.5" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="3.5" width="7.5" height="7.5" rx="2"/><rect x="3" y="13.5" width="7.5" height="7" rx="2"/><rect x="13.5" y="13.5" width="7.5" height="7" rx="2"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    wallet: '<rect x="2.5" y="5.5" width="19" height="14" rx="3"/><path d="M2.5 10h19M16.5 14.5h1.5"/>',
    percent: '<path d="M19 5 5 19"/><circle cx="7.5" cy="7.5" r="2.5"/><circle cx="16.5" cy="16.5" r="2.5"/>',
    box: '<path d="M21 8.2v7.6a2 2 0 0 1-1 1.7l-7 3.9a2 2 0 0 1-2 0l-7-3.9a2 2 0 0 1-1-1.7V8.2a2 2 0 0 1 1-1.7l7-3.9a2 2 0 0 1 2 0l7 3.9a2 2 0 0 1 1 1.7z"/><path d="m3.3 7.3 8.7 4.8 8.7-4.8M12 21v-8.9"/>',
    clock: '<circle cx="12" cy="12" r="9.5"/><path d="M12 7v5.4l3.6 2.2"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    star: '<path d="m12 3.6 2.6 5.4 5.9.8-4.3 4.2 1 5.9L12 17.1 6.8 19.9l1-5.9L3.5 9.8l5.9-.8z"/>',
    mail: '<rect x="2.5" y="5" width="19" height="14" rx="3"/><path d="m3 7 9 6 9-6"/>',
    phone: '<path d="M6.5 3h3l1.5 4-2 1.5a11 11 0 0 0 5.5 5.5L16 12l4 1.5v3a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4 6.2 2 2 0 0 1 6.5 3z"/>',
    pin: '<path d="M12 22s7-6.3 7-11.5A7 7 0 0 0 5 10.5C5 15.7 12 22 12 22z"/><circle cx="12" cy="10.3" r="2.6"/>',
    settings: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v3M12 18.5v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2.5 12h3M18.5 12h3M4.9 19.1 7 17M17 7l2.1-2.1"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5M21 12H9"/>',
    eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3.2"/>',
    trash: '<path d="M4 7h16M9.5 7V5.2A1.2 1.2 0 0 1 10.7 4h2.6a1.2 1.2 0 0 1 1.2 1.2V7M6.5 7l1 12.1A2 2 0 0 0 9.5 21h5a2 2 0 0 0 2-1.9L17.5 7"/>',
    edit: '<path d="M4 20h4L20 8a2.8 2.8 0 0 0-4-4L4 16z"/><path d="m14 6 4 4"/>',
    info: '<circle cx="12" cy="12" r="9.5"/><path d="M12 11v5.5M12 7.8v.4"/>',
    alert: '<path d="M10.3 3.9 1.9 18.1A2 2 0 0 0 3.6 21h16.8a2 2 0 0 0 1.7-2.9L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4.5M12 17.2v.3"/>',
    file: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/>',
    layers: '<path d="m12 2.8 9 4.7-9 4.7-9-4.7z"/><path d="m3 12.5 9 4.7 9-4.7M3 17l9 4.7L21 17"/>',
    refresh: '<path d="M21 12a9 9 0 1 1-2.6-6.3"/><path d="M21 3.5V10h-6.5"/>',
    instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r="1.1" fill="currentColor" stroke="none"/>',
    telegram: '<path d="m21 4.5-2.7 15a1.2 1.2 0 0 1-1.8.8l-4.3-3.1-2.1 2a1 1 0 0 1-1.7-.6l-.3-3.6L18 6.2 7 13.3l-3.9-1.2a1 1 0 0 1 0-1.9L19.6 3.8A1 1 0 0 1 21 4.5z"/>',
    whatsapp: '<path d="M12 3a9 9 0 0 0-7.7 13.6L3 21l4.5-1.2A9 9 0 1 0 12 3z"/><path d="M8.8 8.4c.3-.6.8-.5 1.1-.5.3 0 .5.1.7.6l.6 1.3c.1.3 0 .5-.1.7l-.5.5c-.1.2-.2.4 0 .7a6 6 0 0 0 2.6 2.4c.3.1.5.1.7-.1l.5-.6c.2-.2.4-.2.7-.1l1.3.7c.4.2.5.4.5.7 0 .3 0 .8-.5 1.1a2.7 2.7 0 0 1-2 .7c-.8-.1-2.6-.6-4.2-2.1a10 10 0 0 1-2.2-3.4 2.6 2.6 0 0 1 .3-2.2z" fill="none"/>',
    linkedin: '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M7.5 10.5V17M7.5 7.4v.2M11.5 17v-3.6a2 2 0 0 1 4 0V17"/>',
    award: '<circle cx="12" cy="9" r="6"/><path d="m8.5 14.5-1 6.5 4.5-2.6 4.5 2.6-1-6.5"/>',
    scissors: '<circle cx="6" cy="6" r="2.6"/><circle cx="6" cy="18" r="2.6"/><path d="M8.3 7.7 20 19M8.3 16.3 20 5"/>',
    pen: '<path d="M12.5 3.5 3 13v5.5h5.5L18 9z"/><path d="m16.5 4.5 3 3M15 13.5 10.5 9"/>',
    rulerFrame: '<rect x="3" y="3" width="18" height="18" rx="2"/><rect x="7" y="7" width="10" height="10" rx="1"/>',
    globe: '<circle cx="12" cy="12" r="9.5"/><path d="M2.6 9.5h18.8M2.6 14.5h18.8"/><path d="M12 2.5c2.6 3 2.6 16 0 19M12 2.5c-2.6 3-2.6 16 0 19"/>',
    gift: '<rect x="3" y="8" width="18" height="13" rx="2"/><path d="M3 12.5h18M12 8v13"/><path d="M12 8S10.5 3 7.8 3a2.8 2.8 0 0 0 0 5M12 8s1.5-5 4.2-5a2.8 2.8 0 0 1 0 5"/>',
    headset: '<path d="M4 13v-1a8 8 0 0 1 16 0v1"/><path d="M4 13h2a1.5 1.5 0 0 1 1.5 1.5v2.8A1.5 1.5 0 0 1 6 18.8H5.5A1.5 1.5 0 0 1 4 17.3zM20 13h-2a1.5 1.5 0 0 0-1.5 1.5v2.8a1.5 1.5 0 0 0 1.5 1.5h.5a1.5 1.5 0 0 0 1.5-1.5z"/>',
    filter: '<path d="M3 5.5h18M6.5 12h11M10 18.5h4"/>',
    grid: '<rect x="3.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.6"/>',
    rows: '<rect x="3.5" y="4" width="17" height="6" rx="1.6"/><rect x="3.5" y="14" width="17" height="6" rx="1.6"/>',
    quote: '<path d="M9.5 6.5C6.5 8 5 10.4 5 13.4a4.3 4.3 0 1 0 4.3-4.3M20 6.5c-3 1.5-4.5 3.9-4.5 6.9a4.3 4.3 0 1 0 4.3-4.3"/>',
    tag: '<path d="M20.5 13.4 13.4 20.5a2 2 0 0 1-2.8 0L3.5 13.4a2 2 0 0 1-.6-1.4V5.5a2 2 0 0 1 2-2h6.5a2 2 0 0 1 1.4.6l7.1 7.1a2 2 0 0 1 .1 2.2z"/><circle cx="8.2" cy="8.2" r="1.3"/>'
  };

  function icon(name, cls) {
    var d = P[name];
    if (!d) return "";
    var filled = name === "star";
    return '<svg class="ico ' + (cls || "") + '" viewBox="0 0 24 24" aria-hidden="true" ' +
      (filled
        ? 'fill="currentColor" stroke="none"'
        : 'fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"') +
      ">" + d + "</svg>";
  }

  global.ICONS = P;
  global.icon = icon;
})(window);
