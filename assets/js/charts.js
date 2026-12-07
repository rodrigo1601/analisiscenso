/* Configuración global de Chart.js, plugin de etiquetas y fábrica de gráficos. */
(function () {
  "use strict";

  if (!window.Chart) return;

  Chart.defaults.animation = false;
  Chart.defaults.font.family = '"IBM Plex Sans", system-ui, -apple-system, "Segoe UI", sans-serif';
  Chart.defaults.font.size = 11;
  Chart.defaults.color = "#33424D";
  Chart.defaults.borderColor = "#DCE4E8";
  Chart.defaults.plugins.legend.labels.boxWidth = 9;
  Chart.defaults.plugins.legend.labels.boxHeight = 9;
  Chart.defaults.plugins.legend.labels.usePointStyle = true;
  Chart.defaults.plugins.legend.labels.padding = 12;
  Chart.defaults.plugins.tooltip.backgroundColor = "#153A5C";
  Chart.defaults.plugins.tooltip.titleColor = "#FFFFFF";
  Chart.defaults.plugins.tooltip.bodyColor = "#EAF0F3";
  Chart.defaults.plugins.tooltip.padding = 10;
  Chart.defaults.plugins.tooltip.cornerRadius = 8;
  Chart.defaults.plugins.tooltip.displayColors = true;
  Chart.defaults.plugins.tooltip.boxPadding = 4;

  /* Dibuja el valor al final de cada barra horizontal. */
  var valueLabels = {
    id: "valueLabels",
    afterDatasetsDraw: function (chart) {
      var opts = chart.options.plugins.valueLabels;
      if (!opts || !opts.display) return;
      var callbacks = chart.$valueLabels || {};
      var ctx = chart.ctx;
      var horizontal = chart.options.indexAxis === "y";
      var area = chart.chartArea;

      chart.data.datasets.forEach(function (dataset, di) {
        var meta = chart.getDatasetMeta(di);
        if (meta.hidden) return;
        meta.data.forEach(function (element, index) {
          var raw = dataset.data[index];
          var value = Array.isArray(raw) ? raw[raw.length - 1] : raw;
          if (value === null || value === undefined || isNaN(value)) return;
          if (callbacks.skip && callbacks.skip(value, index, di)) return;
          var text = callbacks.formatter ? callbacks.formatter(value, chart, index, di) : String(value);
          if (text === null || text === undefined || text === "") return;

          ctx.save();
          ctx.font = opts.font || '600 10px "IBM Plex Sans", system-ui, sans-serif';
          ctx.fillStyle = (callbacks.colorFor && callbacks.colorFor(value, index, di)) || opts.color || "#33424D";
          ctx.textBaseline = "middle";

          if (horizontal) {
            var negative = value < 0;
            var x = element.x + (negative ? -6 : 6);
            var align = negative ? "right" : "left";
            if (!negative && x > area.right - 4) {
              x = area.right - 4;
              align = "right";
            }
            if (negative && x < area.left + 4) {
              x = area.left + 4;
              align = "left";
            }
            ctx.textAlign = align;
            ctx.fillText(text, x, element.y);
          } else {
            var y = element.y - 6;
            ctx.textAlign = "center";
            if (y < area.top + 8) y = element.y + 12;
            ctx.fillText(text, element.x, y);
          }
          ctx.restore();
        });
      });
    }
  };

  Chart.register(valueLabels);

  function make(id, config) {
    var canvas = document.getElementById(id);
    if (!canvas) return null;
    return new Chart(canvas, config);
  }

  function palette() {
    return {
      brand: "#153A5C",
      brandSoft: "rgba(21,58,92,.72)",
      accent: "#0F7F87",
      accentSoft: "#7BC7CC",
      highlight: "#D4A017",
      highlightSoft: "rgba(212,160,23,.18)",
      ink: "#14212B",
      muted: "#5C6973",
      line: "#C9D5DD",
      positive: "#1F7A63",
      negative: "#C24B3A",
      grid: "#DEE5EA",
      series: ["#2F6F9F", "#D46A5A", "#2F8F7A", "#6A6FB0", "#4FA3B8", "#D95F6A", "#7C8892"]
    };
  }

  window.Charts = {
    make: make,
    palette: palette,
    valueLabels: valueLabels
  };
})();
