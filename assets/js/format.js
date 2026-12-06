/* Formato de números y porcentajes en español de Argentina. */
(function () {
  "use strict";

  var LOCALE = "es-AR";

  function nf(digits) {
    return new Intl.NumberFormat(LOCALE, {
      maximumFractionDigits: digits,
      minimumFractionDigits: 0
    });
  }

  var cache = {};
  function formatter(digits) {
    var key = String(digits);
    if (!cache[key]) cache[key] = nf(digits);
    return cache[key];
  }

  function num(value, digits) {
    if (value === null || value === undefined || (typeof value === "number" && isNaN(value))) return "s/d";
    var out = formatter(digits === undefined ? 0 : digits).format(value);
    return out.replace(/-/g, "\u2212");
  }

  function pct(value, digits) {
    if (value === null || value === undefined || isNaN(value)) return "s/d";
    return num(value, digits === undefined ? 1 : digits) + "\u00a0%";
  }

  function pp(value, digits) {
    if (value === null || value === undefined || isNaN(value)) return "s/d";
    var d = digits === undefined ? 1 : digits;
    var shown = num(Math.abs(value), d);
    if (Math.abs(value) < Math.pow(10, -d) / 2) return "0\u00a0pp";
    return (value > 0 ? "+" : "\u2212") + shown + "\u00a0pp";
  }

  function signed(value, digits) {
    if (value === null || value === undefined || isNaN(value)) return "s/d";
    var d = digits === undefined ? 1 : digits;
    return (value > 0 ? "+" : value < 0 ? "\u2212" : "") + num(Math.abs(value), d);
  }

  var compact = new Intl.NumberFormat(LOCALE, {
    notation: "compact",
    maximumFractionDigits: 1
  });

  function short(value) {
    if (value === null || value === undefined || isNaN(value)) return "s/d";
    return compact.format(value).replace(/-/g, "\u2212");
  }

  function pctShort(value) {
    if (value === null || value === undefined || isNaN(value)) return "s/d";
    return num(value, 1) + "%";
  }

  function slug(text) {
    return String(text)
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }

  window.Fmt = {
    n: num,
    pct: pct,
    pp: pp,
    signed: signed,
    short: short,
    pctShort: pctShort,
    slug: slug
  };
})();
