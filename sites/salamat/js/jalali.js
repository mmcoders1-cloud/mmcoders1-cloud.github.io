/* تبدیل تاریخ میلادی ↔ شمسی — بدون وابستگی خارجی */
(function (g) {
  var gdm = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
  var jMonths = ["فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور", "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند"];
  var jWeek = ["شنبه", "یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنجشنبه", "جمعه"];
  var jWeekShort = ["ش", "ی", "د", "س", "چ", "پ", "ج"];

  function g2j(gy, gm, gd) {
    var gy2 = gm > 2 ? gy + 1 : gy;
    var days = 355666 + 365 * gy + ~~((gy2 + 3) / 4) - ~~((gy2 + 99) / 100) + ~~((gy2 + 399) / 400) + gd + gdm[gm - 1];
    var jy = -1595 + 33 * ~~(days / 12053);
    days %= 12053;
    jy += 4 * ~~(days / 1461);
    days %= 1461;
    if (days > 365) {
      jy += ~~((days - 1) / 365);
      days = (days - 1) % 365;
    }
    var jm = days < 186 ? 1 + ~~(days / 31) : 7 + ~~((days - 186) / 30);
    var jd = 1 + (days < 186 ? days % 31 : (days - 186) % 30);
    return { y: jy, m: jm, d: jd };
  }

  function j2g(jy, jm, jd) {
    jy += 1595;
    var days =
      -355668 +
      365 * jy +
      ~~(jy / 33) * 8 +
      ~~(((jy % 33) + 3) / 4) +
      jd +
      (jm < 7 ? (jm - 1) * 31 : (jm - 7) * 30 + 186);
    var gy = 400 * ~~(days / 146097);
    days %= 146097;
    if (days > 36524) {
      gy += 100 * ~~(--days / 36524);
      days %= 36524;
      if (days >= 365) days++;
    }
    gy += 4 * ~~(days / 1461);
    days %= 1461;
    if (days > 365) {
      gy += ~~((days - 1) / 365);
      days = (days - 1) % 365;
    }
    var gd = days + 1;
    var sal_a = [0, 31, (gy % 4 === 0 && gy % 100 !== 0) || gy % 400 === 0 ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    var gm;
    for (gm = 0; gm < 13 && gd > sal_a[gm]; gm++) gd -= sal_a[gm];
    return { y: gy, m: gm, d: gd };
  }

  function daysInJMonth(jy, jm) {
    if (jm <= 6) return 31;
    if (jm <= 11) return 30;
    var leap = (((jy + 12) % 33) * 8 + 4) % 33 < 8;
    return leap ? 30 : 29;
  }

  function toDate(j) {
    var g = j2g(j.y, j.m, j.d);
    return new Date(g.y, g.m - 1, g.d);
  }

  function fromDate(dt) {
    return g2j(dt.getFullYear(), dt.getMonth() + 1, dt.getDate());
  }

  function weekIndex(j) {
    var d = toDate(j).getDay();
    return (d + 1) % 7;
  }

  g.Jalali = {
    g2j: g2j,
    j2g: j2g,
    months: jMonths,
    week: jWeek,
    weekShort: jWeekShort,
    daysInMonth: daysInJMonth,
    fromDate: fromDate,
    toDate: toDate,
    weekIndex: weekIndex,
    today: function () {
      return fromDate(new Date());
    },
    format: function (j, withWeek) {
      var s = faNum(j.d) + " " + jMonths[j.m - 1] + " " + faNum(j.y);
      if (withWeek) s = jWeek[weekIndex(j)] + "، " + s;
      return s;
    },
    addDays: function (j, n) {
      var d = toDate(j);
      d.setDate(d.getDate() + n);
      return fromDate(d);
    },
  };

  g.faNum = function (n) {
    return String(n).replace(/\d/g, function (d) {
      return "۰۱۲۳۴۵۶۷۸۹"[d];
    });
  };

  g.enNum = function (s) {
    return String(s).replace(/[۰-۹]/g, function (d) {
      return "۰۱۲۳۴۵۶۷۸۹".indexOf(d);
    }).replace(/[٠-٩]/g, function (d) {
      return "٠١٢٣٤٥٦٧٨٩".indexOf(d);
    });
  };

  g.toman = function (n) {
    return faNum(Number(n).toLocaleString("en-US")) + " تومان";
  };
})(window);
