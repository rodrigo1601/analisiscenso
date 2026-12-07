/* Base compartida de los gráficos. */
(function () {
  "use strict";

  var R = (window.R = window.R || {});
  var F = window.Fmt;
  var C = window.Charts;
  var P = C.palette();

  R.F = F;
  R.P = P;
  R.charts = R.charts || {};
  R.S = null;

  R.initBase = function (state) { R.S = state; };

  R.make = function (id, config) {
    var chart = C.make(id, config);
    if (chart) R.charts[id] = chart;
    return chart;
  };

  R.get = function (id) { return R.charts[id] || null; };

  R.setLabels = function (chart, config) {
    if (!chart) return chart;
    chart.$valueLabels = config || {};
    chart.update();
    return chart;
  };

  R.rgba = function (hex, alpha) {
    var r = parseInt(hex.slice(1, 3), 16);
    var g = parseInt(hex.slice(3, 5), 16);
    var b = parseInt(hex.slice(5, 7), 16);
    return "rgba(" + r + "," + g + "," + b + "," + alpha + ")";
  };

  R.fade = function (hex) { return R.rgba(hex, 0.18); };

  R.shortProv = function (name) {
    return name === "Ciudad Autónoma de Buenos Aires" ? "CABA" : name;
  };

  R.esc = function (value) {
    return String(value === null || value === undefined ? "" : value)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  };

  R.sum = function (list, key) {
    return list.reduce(function (acc, row) { return acc + (row[key] || 0); }, 0);
  };

  R.byName = function (list, name) {
    for (var i = 0; i < list.length; i++) if (list[i].provincia === name) return list[i];
    return null;
  };

  R.tickNumber = function (value) {
    if (value === 0) return "0";
    return F.short(value);
  };

  R.tickPct = function (value) {
    return F.n(value, Math.abs(value) < 10 ? 1 : 0) + "%";
  };

  R.catColor = P.accent;
  R.baseColor = P.brand;

  R.catDash = function (list) {
    return list.map(function (row) { return row.provincia === "Catamarca"; });
  };

  R.barColors = function (list) {
    return list.map(function (row) {
      return row.provincia === "Catamarca" ? P.highlight : R.rgba(P.brand, 0.78);
    });
  };

  R.legendBottom = {
    position: "bottom",
    labels: { padding: 14, boxWidth: 10, boxHeight: 10 }
  };

  R.tooltipBase = {
    backgroundColor: P.brand,
    titleColor: "#fff",
    bodyColor: "#EAF0F3",
    padding: 10,
    cornerRadius: 8
  };
})();
