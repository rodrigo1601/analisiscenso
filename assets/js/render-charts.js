/* Gráficos: portada, brechas, historia, ranking, dispersión, perfil y radar. */
(function () {
  "use strict";

  var R = window.R;
  var F = window.Fmt;
  var M = window.M;
  var P = R.P;

  /* ---------------- Portada: participación ---------------- */
  function hero() {
    R.make("chart-participacion", {
      type: "doughnut",
      data: {
        labels: ["Catamarca", "Resto del país"],
        datasets: [{
          data: [M.pob.cat, M.pob.ar - M.pob.cat],
          backgroundColor: ["#D4A017", "rgba(255,255,255,.16)"],
          borderColor: ["#153A5C", "rgba(255,255,255,.06)"],
          borderWidth: 2,
          hoverOffset: 3
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: "72%",
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: function (ctx) {
                return " " + ctx.label + ": " + F.n(ctx.raw) + " hab. (" + F.pct(ctx.raw / M.pob.ar * 100, 2) + ")";
              }
            }
          }
        }
      }
    });
  }

  /* ---------------- Brechas Catamarca vs país ---------------- */
  function brechas() {
    var items = M.cvsp.slice().sort(function (a, b) { return b.gap - a.gap; });
    R.brechasItems = items;

    var chart = R.make("chart-brechas", {
      type: "bar",
      data: {
        labels: items.map(function (row) { return row.label; }),
        datasets: [{
          data: items.map(function (row) { return row.gap; }),
          backgroundColor: items.map(function (row) {
            return row.gap >= 0 ? P.positive : P.negative;
          }),
          borderRadius: 3,
          borderSkipped: false,
          barPercentage: 0.72
        }]
      },
      options: {
        indexAxis: "y",
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: function (ctx) {
                var row = items[ctx.dataIndex];
                return " Catamarca " + F.pct(row.cat) + " · País " + F.pct(row.ar) + " (" + F.pp(row.gap) + ")";
              }
            }
          },
          valueLabels: {
            display: true
          }
        },
        scales: {
          x: {
            suggestedMin: -45,
            suggestedMax: 14,
            grid: { color: P.grid },
            ticks: {
              callback: function (value) { return value === 0 ? "0" : F.pp(value, 0); }
            }
          },
          y: {
            grid: { display: false },
            ticks: { font: { size: 11 } }
          }
        }
      }
    });

    R.setLabels(chart, {
      formatter: function (value) { return F.pp(value, 1); },
      colorFor: function (value) { return value >= 0 ? P.positive : P.negative; }
    });
  }

  /* ---------------- Censos 1869-2022 ---------------- */
  function censos() {
    var chart = R.make("chart-censos", {
      type: "line",
      data: {
        labels: M.censos.map(function (row) { return String(row.anio); }),
        datasets: [{
          label: "Población",
          data: M.censos.map(function (row) { return row.poblacion; }),
          borderColor: P.brand,
          backgroundColor: R.rgba(P.brand, 0.10),
          borderWidth: 2.5,
          pointRadius: 4,
          pointHoverRadius: 6,
          pointBackgroundColor: P.brand,
          pointBorderColor: "#fff",
          pointBorderWidth: 1.5,
          fill: true,
          tension: 0.22
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              title: function (items) { return "Censo " + items[0].label; },
              label: function (ctx) {
                var row = M.censos[ctx.dataIndex];
                var extra = row.anio === M.censosFirst.anio ? "" : " · índice " + F.n(row.indice, 1);
                return " " + F.n(row.poblacion) + " habitantes" + extra;
              }
            }
          }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { maxRotation: 0, autoSkip: true }
          },
          y: {
            beginAtZero: true,
            grid: { color: P.grid },
            ticks: { callback: function (value) { return R.tickNumber(value); } }
          }
        }
      }
    });

    if (chart) {
      chart.options.plugins.tooltip.callbacks.label = function (ctx) {
        var row = M.censos[ctx.dataIndex];
        var label = R.S.censosMetric === "indice"
          ? " Índice " + F.n(row.indice, 1) + " · " + F.n(row.poblacion) + " hab."
          : " " + F.n(row.poblacion) + " habitantes";
        return label;
      };
    }
  }

  R.updateCensos = function () {
    var chart = R.get("chart-censos");
    if (!chart) return;
    var metric = R.S.censosMetric;
    chart.data.datasets[0].data = M.censos.map(function (row) {
      return metric === "indice" ? row.indice : row.poblacion;
    });
    chart.data.datasets[0].label = metric === "indice" ? "Índice 1869 = 100" : "Población";
    chart.options.scales.y.ticks.callback = metric === "indice"
      ? function (value) { return F.n(value, 0); }
      : function (value) { return R.tickNumber(value); };
    chart.update();
  };

  /* ---------------- Mayores de 65 ---------------- */
  function mayores() {
    R.make("chart-65", {
      type: "line",
      data: {
        labels: M.g65.map(function (row) { return String(row.anio); }),
        datasets: [
          {
            label: "Argentina",
            data: M.g65.map(function (row) { return row.argentina; }),
            borderColor: P.brand,
            backgroundColor: "transparent",
            borderWidth: 2.5,
            pointRadius: 3,
            tension: 0.2
          },
          {
            label: "Catamarca",
            data: M.g65.map(function (row) { return row.catamarca; }),
            borderColor: P.accent,
            backgroundColor: "transparent",
            borderWidth: 2.5,
            pointRadius: 3,
            borderDash: [5, 4],
            tension: 0.2
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: R.legendBottom,
          tooltip: {
            callbacks: {
              label: function (ctx) { return " " + ctx.dataset.label + ": " + F.pct(ctx.raw); }
            }
          }
        },
        scales: {
          x: { grid: { display: false } },
          y: {
            beginAtZero: true,
            suggestedMax: 14,
            grid: { color: P.grid },
            ticks: { callback: function (value) { return F.n(value, 0) + "%"; } }
          }
        }
      }
    });
  }

  function brecha65() {
    var rows = M.g65.map(function (row) {
      return { anio: row.anio, gap: row.catamarca - row.argentina };
    });
    var chart = R.make("chart-brecha-65", {
      type: "bar",
      data: {
        labels: rows.map(function (row) { return String(row.anio); }),
        datasets: [{
          data: rows.map(function (row) { return row.gap; }),
          backgroundColor: rows.map(function (row) { return row.gap < 0 ? P.negative : P.positive; }),
          borderRadius: 3,
          barPercentage: 0.62
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              title: function (items) { return "Censo " + items[0].label; },
              label: function (ctx) { return " Catamarca − Argentina: " + F.pp(ctx.raw) + " de población de 65 años y más"; }
            }
          },
          valueLabels: {
            display: true
          }
        },
        scales: {
          x: { grid: { display: false } },
          y: {
            suggestedMin: -3.2,
            suggestedMax: 0.4,
            grid: { color: P.grid },
            ticks: { callback: function (value) { return value === 0 ? "0" : F.pp(value, 0); } }
          }
        }
      }
    });

    R.setLabels(chart, {
      formatter: function (value) { return F.pp(value, 1); },
      colorFor: function (value) { return value < 0 ? P.negative : P.positive; }
    });
  }

  /* ---------------- Ranking de provincias ---------------- */
  function rankingList() {
    var key = "pob2022";
    if (R.S.rankingMetric === "crec") key = "crec";
    if (R.S.rankingMetric === "dens") key = "densidad";
    if (R.S.rankingMetric === "part") key = "partPob";
    return M.provincias.slice().sort(function (a, b) { return b[key] - a[key]; });
  }

  function rankingValue(row) {
    if (R.S.rankingMetric === "crec") return row.crec;
    if (R.S.rankingMetric === "dens") return row.densidad;
    if (R.S.rankingMetric === "part") return row.partPob;
    return row.pob2022;
  }

  function rankingFormat(value) {
    if (R.S.rankingMetric === "crec") return F.n(value, 1) + "%";
    if (R.S.rankingMetric === "dens") return F.n(value, value >= 1000 ? 0 : 1) + " hab/km²";
    if (R.S.rankingMetric === "part") return F.n(value, 2) + "%";
    return F.n(value) + " hab.";
  }

  function ranking() {
    var list = rankingList();
    var chart = R.make("chart-ranking", {
      type: "bar",
      data: {
        labels: list.map(function (row) { return row.short; }),
        datasets: [{
          data: list.map(rankingValue),
          backgroundColor: R.barColors(list),
          borderRadius: 3,
          borderSkipped: false,
          barPercentage: 0.8
        }]
      },
      options: {
        indexAxis: "y",
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: function (ctx) {
                var row = list[ctx.dataIndex];
                return " " + rankingFormat(rankingValue(row));
              }
            }
          },
          valueLabels: {
            display: true
          }
        },
        scales: {
          x: {
            type: "linear",
            grid: { color: P.grid },
            ticks: {
              callback: function (value) {
                if (R.S.rankingMetric === "crec") return F.n(value, 0) + "%";
                if (R.S.rankingMetric === "part") return F.n(value, 0) + "%";
                return R.tickNumber(value);
              }
            }
          },
          y: {
            grid: { display: false },
            ticks: { font: { size: 11 }, autoSkip: false }
          }
        }
      }
    });

    R.setLabels(chart, {
      formatter: function (value) {
        if (R.S.rankingMetric === "crec") return F.n(value, 1) + "%";
        if (R.S.rankingMetric === "part") return F.n(value, 2) + "%";
        return F.short(value);
      },
      colorFor: function (value, index) {
        return list[index] && list[index].provincia === "Catamarca" ? "#A07800" : P.muted;
      }
    });
  }

  R.updateRanking = function () {
    var chart = R.get("chart-ranking");
    if (!chart) return;
    var list = rankingList();
    chart.data.labels = list.map(function (row) { return row.short; });
    chart.data.datasets[0].data = list.map(rankingValue);
    chart.data.datasets[0].backgroundColor = R.barColors(list);
    chart.options.scales.x.type = R.S.rankingLog ? "logarithmic" : "linear";
    chart.options.plugins.tooltip.callbacks.label = function (ctx) {
      var row = list[ctx.dataIndex];
      return " " + rankingFormat(rankingValue(row));
    };
    chart.$valueLabels.formatter = function (value) {
      if (R.S.rankingMetric === "crec") return F.n(value, 1) + "%";
      if (R.S.rankingMetric === "part") return F.n(value, 2) + "%";
      return F.short(value);
    };
    chart.$valueLabels.colorFor = function (value, index) {
      return list[index] && list[index].provincia === "Catamarca" ? "#A07800" : P.muted;
    };
    chart.options.scales.x.ticks.callback = function (value) {
      if (R.S.rankingMetric === "crec") return F.n(value, 0) + "%";
      if (R.S.rankingMetric === "part") return F.n(value, 0) + "%";
      return R.tickNumber(value);
    };
    chart.update();
  };

  /* ---------------- Dispersión densidad / internet ---------------- */
  function dispersionPoints() {
    return M.dispersion
      .filter(function (row) { return R.S.includeCaba || row.provincia !== "Ciudad Autónoma de Buenos Aires"; })
      .map(function (row) {
        return { x: row.densidad, y: row.internet, label: row.short, provincia: row.provincia };
      });
  }

  function dispersion() {
    var points = dispersionPoints();
    R.make("chart-dispersion", {
      type: "scatter",
      data: {
        datasets: [{
          label: "Provincias",
          data: points,
          pointRadius: points.map(function (point) { return point.provincia === "Catamarca" ? 7 : 5; }),
          pointHoverRadius: 8,
          pointBackgroundColor: points.map(function (point) {
            return point.provincia === "Catamarca" ? P.highlight : R.rgba(P.brand, 0.72);
          }),
          pointBorderColor: points.map(function (point) {
            return point.provincia === "Catamarca" ? "#fff" : R.rgba(P.brand, 0.25);
          }),
          pointBorderWidth: 1.5
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: function (ctx) {
                var point = ctx.raw;
                return " " + point.label + ": " + F.n(point.x, 1) + " hab/km² · " + F.pct(point.y);
              }
            }
          }
        },
        scales: {
          x: {
            type: "logarithmic",
            title: { display: true, text: "Densidad (hab/km², escala logarítmica)", color: P.muted, font: { size: 10 } },
            grid: { color: P.grid },
            ticks: { callback: function (value) { return R.tickNumber(value); } }
          },
          y: {
            min: 40,
            max: 95,
            title: { display: true, text: "Hogares con internet (%)", color: P.muted, font: { size: 10 } },
            grid: { color: P.grid },
            ticks: { callback: function (value) { return F.n(value, 0) + "%"; } }
          }
        }
      }
    });
  }

  R.updateDispersion = function () {
    var chart = R.get("chart-dispersion");
    if (!chart) return;
    var points = dispersionPoints();
    chart.data.datasets[0].data = points;
    chart.data.datasets[0].pointRadius = points.map(function (point) {
      return point.provincia === "Catamarca" ? 7 : 5;
    });
    chart.data.datasets[0].pointBackgroundColor = points.map(function (point) {
      return point.provincia === "Catamarca" ? P.highlight : R.rgba(P.brand, 0.72);
    });
    chart.update();
  };

  /* ---------------- Perfil: mancuernas (SVG) ---------------- */
  R.renderDumbbell = function () {
    var host = document.getElementById("dumbbell");
    if (!host) return;
    var rows = M.cvsp;
    var W = 640;
    var rowH = 42;
    var top = 46;
    var left = 156;
    var right = 86;
    var plotW = W - left - right;
    var H = top + rows.length * rowH + 10;

    function x(value) { return left + (value / 100) * plotW; }

    var svg = ['<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Brechas entre Argentina y Catamarca en seis indicadores, en puntos porcentuales.">'];

    svg.push('<circle cx="' + (left + 60) + '" cy="14" r="4" class="db-dot-ar"></circle>');
    svg.push('<text x="' + (left + 70) + '" y="18" class="db-head">Argentina</text>');
    svg.push('<circle cx="' + (left + 160) + '" cy="14" r="4" class="db-dot-cat"></circle>');
    svg.push('<text x="' + (left + 170) + '" y="18" class="db-head">Catamarca</text>');
    svg.push('<text x="' + (W - 4) + '" y="18" class="db-head" text-anchor="end">Brecha</text>');

    [0, 25, 50, 75, 100].forEach(function (tick) {
      var tx = x(tick);
      svg.push('<line x1="' + tx + '" y1="' + (top - 8) + '" x2="' + tx + '" y2="' + (H - 8) + '" stroke="#DEE5EA" stroke-width="1"></line>');
      svg.push('<text x="' + tx + '" y="' + (H - 0) + '" class="db-head" text-anchor="middle">' + tick + "%</text>");
    });

    rows.forEach(function (row, index) {
      var cy = top + index * rowH + 12;
      svg.push('<text x="' + (left - 12) + '" y="' + (cy + 4) + '" class="db-label" text-anchor="end">' + R.esc(row.label) + "</text>");
      svg.push('<line x1="' + x(row.ar) + '" y1="' + cy + '" x2="' + x(row.cat) + '" y2="' + cy + '" class="db-line"></line>');
      svg.push('<circle cx="' + x(row.ar) + '" cy="' + cy + '" r="5" class="db-dot-ar"><title>' + R.esc(row.label) + " · Argentina: " + F.pct(row.ar) + "</title></circle>");
      svg.push('<circle cx="' + x(row.cat) + '" cy="' + cy + '" r="5" class="db-dot-cat"><title>' + R.esc(row.label) + " · Catamarca: " + F.pct(row.cat) + "</title></circle>");
      var gapClass = row.gap >= 0 ? "positive" : "negative";
      svg.push('<text x="' + (W - 4) + '" y="' + (cy + 4) + '" class="db-gap ' + gapClass + '" text-anchor="end">' + F.pp(row.gap) + "</text>");
    });

    svg.push("</svg>");
    host.innerHTML = svg.join("");
  };

  /* ---------------- Radar del perfil provincial ---------------- */
  R.initRadar = function () {
    if (R.get("chart-radar")) return;
    R.make("chart-radar", {
      type: "radar",
      data: {
        labels: M.cvsp.map(function (row) { return row.label.replace("Obra social o prepaga", "Obra social"); }),
        datasets: [
          {
            label: "Argentina",
            data: M.cvsp.map(function (row) { return row.ar; }),
            borderColor: P.brand,
            backgroundColor: R.rgba(P.brand, 0.12),
            borderWidth: 2.5,
            pointRadius: 3,
            pointBackgroundColor: P.brand
          },
          {
            label: "Catamarca",
            data: M.cvsp.map(function (row) { return row.cat; }),
            borderColor: P.accent,
            backgroundColor: R.rgba(P.accent, 0.14),
            borderWidth: 2.5,
            pointRadius: 3,
            pointBackgroundColor: P.accent
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: R.legendBottom,
          tooltip: {
            callbacks: {
              label: function (ctx) { return " " + ctx.dataset.label + ": " + F.pct(ctx.raw); }
            }
          }
        },
        scales: {
          r: {
            min: 0,
            max: 100,
            ticks: {
              stepSize: 20,
              backdropColor: "transparent",
              color: P.muted,
              callback: function (value) { return value + "%"; }
            },
            pointLabels: { font: { size: 11 } },
            grid: { color: P.grid },
            angleLines: { color: P.grid }
          }
        }
      }
    });
  };

  R.initChartsA = function () {
    hero();
    brechas();
    censos();
    mayores();
    brecha65();
    ranking();
    dispersion();
    R.renderDumbbell();
  };
})();
