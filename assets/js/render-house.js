/* Gráficos de hogares, personas y departamentos. */
(function () {
  "use strict";

  var R = window.R;
  var F = window.Fmt;
  var M = window.M;
  var P = R.P;

  var HEALTH_COLORS = ["#2F6F9F", "#4FA3B8", "#D46A5A"];
  var EDUCATION_COLORS = ["#153A5C", "#2E6B97", "#4FA3B8", "#0F7F87", "#7BC7CC"];

  /* ---------------- Cocina: barras apiladas ---------------- */
  function cocinaList() {
    var list = M.cocina.slice();
    if (R.S.cocinaOrder === "alfabetico") {
      list.sort(function (a, b) { return a.provincia.localeCompare(b.provincia, "es"); });
    } else {
      list.sort(function (a, b) { return b[R.S.cocinaOrder] - a[R.S.cocinaOrder]; });
    }
    return list;
  }

  function cocinaValue(row, fuel) {
    return R.S.cocinaUnit === "abs" ? row[fuel.key] : M.share(row[fuel.key], row.hogares);
  }

  function cocinaColors(active) {
    return M.fuels.map(function (fuel) {
      if (active !== "all" && fuel.key !== active) return R.fade(fuel.color);
      return fuel.color;
    });
  }

  function cocina() {
    var list = cocinaList();
    R.make("chart-cocina", {
      type: "bar",
      data: {
        labels: list.map(function (row) { return R.shortProv(row.provincia); }),
        datasets: M.fuels.map(function (fuel) {
          return {
            label: fuel.label,
            data: list.map(function (row) { return cocinaValue(row, fuel); }),
            backgroundColor: fuel.color,
            borderWidth: 0,
            barPercentage: 0.86,
            categoryPercentage: 0.92
          };
        })
      },
      options: {
        indexAxis: "y",
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: R.legendBottom,
          tooltip: {
            callbacks: {
              label: function (ctx) {
                var row = list[ctx.dataIndex];
                var fuel = M.fuels[ctx.datasetIndex];
                if (R.S.cocinaUnit === "abs") {
                  return " " + fuel.label + ": " + F.n(row[fuel.key]) + " hogares";
                }
                return " " + fuel.label + ": " + F.pct(ctx.raw) + " · " + F.n(row[fuel.key]) + " hogares";
              }
            }
          }
        },
        scales: {
          x: {
            stacked: true,
            max: R.S.cocinaUnit === "pct" ? 100 : undefined,
            grid: { color: P.grid },
            ticks: {
              callback: function (value) {
                return R.S.cocinaUnit === "abs" ? R.tickNumber(value) : F.n(value, 0) + "%";
              }
            }
          },
          y: {
            stacked: true,
            grid: { display: false },
            ticks: { autoSkip: false, font: { size: 10 } }
          }
        }
      }
    });
  }

  R.updateCocina = function () {
    var chart = R.get("chart-cocina");
    if (!chart) return;
    var list = cocinaList();
    chart.data.labels = list.map(function (row) { return R.shortProv(row.provincia); });
    chart.data.datasets.forEach(function (dataset, index) {
      dataset.data = list.map(function (row) { return cocinaValue(row, M.fuels[index]); });
    });
    chart.data.datasets.forEach(function (dataset, index) {
      dataset.backgroundColor = cocinaColors(R.S.cocinaFuel)[index];
    });
    chart.options.scales.x.max = R.S.cocinaUnit === "pct" ? 100 : undefined;
    chart.options.scales.x.ticks.callback = function (value) {
      return R.S.cocinaUnit === "abs" ? R.tickNumber(value) : F.n(value, 0) + "%";
    };
    chart.update();
  };

  /* ---------------- Cocina: dona ---------------- */
  function donut() {
    R.make("chart-donut", {
      type: "doughnut",
      data: {
        labels: M.fuels.map(function (fuel) { return fuel.label; }),
        datasets: [{
          data: M.fuels.map(function (fuel) { return M.cocinaCatPct[fuel.key]; }),
          backgroundColor: M.fuels.map(function (fuel) { return fuel.color; }),
          borderColor: "#fff",
          borderWidth: 2,
          hoverOffset: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: "56%",
        plugins: {
          legend: R.legendBottom,
          tooltip: {
            callbacks: {
              label: function (ctx) {
                var fuel = M.fuels[ctx.dataIndex];
                var place = R.S.donutPlace === "cat" ? M.cocinaCat : null;
                if (!place) {
                  return " " + fuel.label + ": " + F.pct(ctx.raw) + " de los hogares";
                }
                return " " + fuel.label + ": " + F.pct(ctx.raw) + " · " + F.n(place[fuel.key]) + " hogares";
              }
            }
          }
        }
      }
    });
  }

  R.updateDonut = function () {
    var chart = R.get("chart-donut");
    if (!chart) return;
    var cat = R.S.donutPlace === "cat";
    chart.data.datasets[0].data = M.fuels.map(function (fuel) {
      return cat ? M.cocinaCatPct[fuel.key] : M.cocinaPct[fuel.key];
    });
    chart.options.plugins.tooltip.callbacks.label = function (ctx) {
      var fuel = M.fuels[ctx.dataIndex];
      if (!cat) return " " + fuel.label + ": " + F.pct(ctx.raw) + " del total país";
      return " " + fuel.label + ": " + F.pct(ctx.raw) + " · " + F.n(M.cocinaCat[fuel.key]) + " hogares";
    };
    chart.update();
  };

  /* ---------------- Pirámide de población ---------------- */
  function piramideRows() {
    return M.piramide.slice().reverse();
  }

  function piramide() {
    var rows = piramideRows();
    R.make("chart-piramide", {
      type: "bar",
      data: {
        labels: rows.map(function (row) { return row.edad; }),
        datasets: [
          {
            label: "Varones",
            data: rows.map(function (row) { return -row.varones; }),
            backgroundColor: "#2F6F9F",
            borderWidth: 0,
            barPercentage: 0.9,
            categoryPercentage: 0.9
          },
          {
            label: "Mujeres",
            data: rows.map(function (row) { return row.mujeres; }),
            backgroundColor: "#D46A5A",
            borderWidth: 0,
            barPercentage: 0.9,
            categoryPercentage: 0.9
          }
        ]
      },
      options: {
        indexAxis: "y",
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: R.legendBottom,
          tooltip: {
            callbacks: {
              label: function (ctx) {
                var row = rows[ctx.dataIndex];
                var abs = ctx.datasetIndex === 0 ? row.varones : row.mujeres;
                var pct = M.share(abs, M.edadTotal);
                return " " + ctx.dataset.label + ": " + F.n(abs) + " (" + F.pct(pct) + " del total)";
              }
            }
          }
        },
        scales: {
          x: {
            grid: { color: P.grid },
            ticks: {
              callback: function (value) {
                return R.S.piramideUnit === "pct" ? F.n(Math.abs(value), 1) + "%" : R.tickNumber(Math.abs(value));
              }
            }
          },
          y: {
            grid: { display: false },
            ticks: { autoSkip: false, font: { size: 10 } }
          }
        }
      }
    });
  }

  R.updatePiramide = function () {
    var chart = R.get("chart-piramide");
    if (!chart) return;
    var rows = piramideRows();
    var pct = R.S.piramideUnit === "pct";
    chart.data.datasets[0].data = rows.map(function (row) { return -1 * (pct ? row.pctVarones : row.varones); });
    chart.data.datasets[1].data = rows.map(function (row) { return pct ? row.pctMujeres : row.mujeres; });
    chart.options.scales.x.ticks.callback = function (value) {
      return pct ? F.n(Math.abs(value), 1) + "%" : R.tickNumber(Math.abs(value));
    };
    chart.update();
  };

  /* ---------------- Salud ---------------- */
  function saludLabel(item) {
    if (item.tipo.indexOf("obra social") === 0) return "Obra social o prepaga";
    if (item.tipo.indexOf("programas") === 0) return "Planes estatales";
    return "No tiene cobertura";
  }

  function salud() {
    var categories = M.salud;
    R.make("chart-salud", {
      type: "bar",
      data: {
        labels: ["Argentina", "Catamarca"],
        datasets: categories.map(function (item, index) {
          return {
            label: saludLabel(item),
            data: [item.pctAr, item.pctCat],
            backgroundColor: HEALTH_COLORS[index],
            borderWidth: 0
          };
        })
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: R.legendBottom,
          tooltip: {
            callbacks: {
              label: function (ctx) {
                var item = categories[ctx.datasetIndex];
                var abs = ctx.dataIndex === 0 ? item.argentina : item.catamarca;
                return " " + ctx.dataset.label + ": " + F.pct(ctx.raw) + " · " + F.n(abs);
              }
            }
          }
        },
        scales: {
          x: { stacked: true, grid: { display: false } },
          y: {
            stacked: true,
            max: 100,
            grid: { color: P.grid },
            ticks: { callback: function (value) { return F.n(value, 0) + "%"; } }
          }
        }
      }
    });
  }

  R.updateSalud = function () {
    var chart = R.get("chart-salud");
    if (!chart) return;
    var pct = R.S.saludUnit === "pct";
    chart.data.datasets.forEach(function (dataset, index) {
      var item = M.salud[index];
      dataset.data = [pct ? item.pctAr : item.argentina, pct ? item.pctCat : item.catamarca];
    });
    chart.options.scales.y.max = pct ? 100 : undefined;
    chart.options.scales.y.ticks.callback = function (value) {
      return pct ? F.n(value, 0) + "%" : R.tickNumber(value);
    };
    chart.update();
  };

  /* ---------------- Sexo registrado ---------------- */
  function sexo() {
    var mujeres = M.sexo[0];
    var varones = M.sexo[1];
    R.make("chart-sexo", {
      type: "bar",
      data: {
        labels: ["Argentina", "Catamarca"],
        datasets: [
          {
            label: "Mujeres",
            data: [M.share(mujeres.argentina, M.sexoSumAr), M.share(mujeres.catamarca, M.sexoSumCat)],
            backgroundColor: "#D46A5A",
            borderWidth: 0
          },
          {
            label: "Varones",
            data: [M.share(varones.argentina, M.sexoSumAr), M.share(varones.catamarca, M.sexoSumCat)],
            backgroundColor: "#2F6F9F",
            borderWidth: 0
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
              label: function (ctx) {
                var item = ctx.datasetIndex === 0 ? mujeres : varones;
                var abs = ctx.dataIndex === 0 ? item.argentina : item.catamarca;
                return " " + ctx.dataset.label + ": " + F.pct(ctx.raw, 2) + " · " + F.n(abs);
              }
            }
          }
        },
        scales: {
          x: { stacked: true, grid: { display: false } },
          y: {
            stacked: true,
            max: 100,
            grid: { color: P.grid },
            ticks: { callback: function (value) { return F.n(value, 0) + "%"; } }
          }
        }
      }
    });
  }

  /* ---------------- Educación ---------------- */
  function eduLabels(mode) {
    if (mode === "perdida") {
      return [
        "No completó el primario",
        "No completó el secundario",
        "No siguió al terciario o universitario",
        "No completó un posgrado"
      ];
    }
    return [
      "Asistió a la escuela",
      "Primario o más",
      "Secundario o más",
      "Terciario o universitario o más",
      "Posgrado"
    ];
  }

  function eduValues(mode) {
    if (mode === "perdida") {
      return M.educacion.slice(1).map(function (row) { return row.perdida; });
    }
    return M.educacion.map(function (row) { return row.personas; });
  }

  function educacion() {
    var chart = R.make("chart-educacion", {
      type: "bar",
      data: {
        labels: eduLabels("acum"),
        datasets: [{
          data: eduValues("acum"),
          backgroundColor: EDUCATION_COLORS,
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
                var row = M.educacion[ctx.dataIndex];
                return " " + F.n(row.personas) + " personas (" + F.pct(row.pct) + " de la base)";
              }
            }
          },
          valueLabels: {
            display: true
          }
        },
        scales: {
          x: {
            beginAtZero: true,
            grid: { color: P.grid },
            ticks: { callback: function (value) { return R.tickNumber(value); } }
          },
          y: {
            grid: { display: false },
            ticks: { autoSkip: false, font: { size: 10 } }
          }
        }
      }
    });

    R.setLabels(chart, {
      formatter: function (value) { return F.short(value); },
      colorFor: function () { return P.ink; }
    });
  }

  R.updateEducacion = function () {
    var chart = R.get("chart-educacion");
    if (!chart) return;
    var mode = R.S.educMode;
    chart.data.labels = eduLabels(mode);
    chart.data.datasets[0].data = eduValues(mode);
    chart.data.datasets[0].backgroundColor = mode === "perdida"
      ? ["#C24B3A", "#D46A5A", "#7BC7CC", "#CFE3E6"]
      : EDUCATION_COLORS;
    chart.options.plugins.tooltip.callbacks.label = function (ctx) {
      if (mode === "perdida") {
        var rowP = M.educacion[ctx.dataIndex + 1];
        return " " + F.n(rowP.perdida) + " personas (" + F.pct(rowP.pctPerdida) + " de la base)";
      }
      var row = M.educacion[ctx.dataIndex];
      return " " + F.n(row.personas) + " personas (" + F.pct(row.pct) + " de la base)";
    };
    chart.update();
  };

  /* ---------------- Nivel educativo ---------------- */
  function nivel() {
    var rows = M.niveles;
    R.make("chart-nivel", {
      type: "bar",
      data: {
        labels: rows.map(function (row) { return row.nivel; }),
        datasets: [
          {
            label: "Incompleto",
            data: rows.map(function (row) { return -row.pctIncompleto; }),
            backgroundColor: "#D46A5A",
            borderRadius: 3
          },
          {
            label: "Completo",
            data: rows.map(function (row) { return row.pctCompleto; }),
            backgroundColor: "#2F6F9F",
            borderRadius: 3
          }
        ]
      },
      options: {
        indexAxis: "y",
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: R.legendBottom,
          tooltip: {
            callbacks: {
              label: function (ctx) {
                var row = rows[ctx.dataIndex];
                var abs = ctx.datasetIndex === 0 ? row.incompleto : row.completo;
                return " " + ctx.dataset.label + ": " + F.n(abs) + " (" + F.pct(Math.abs(ctx.raw)) + " del total)";
              }
            }
          }
        },
        scales: {
          x: {
            suggestedMin: -25,
            suggestedMax: 30,
            grid: { color: P.grid },
            ticks: { callback: function (value) { return F.n(Math.abs(value), 0) + "%"; } }
          },
          y: {
            grid: { display: false },
            ticks: { autoSkip: false, font: { size: 10 } }
          }
        }
      }
    });
  }

  /* ---------------- Departamentos ---------------- */
  function deptoKey() {
    if (R.S.deptosMetric === "crec") return "crec";
    if (R.S.deptosMetric === "abs") return "variacion";
    if (R.S.deptosMetric === "part") return "part";
    return "pob2022";
  }

  function deptoList() {
    var key = deptoKey();
    return M.deptos.slice().sort(function (a, b) { return b[key] - a[key]; });
  }

  function deptoFormat(value) {
    if (R.S.deptosMetric === "crec") return F.n(value, 1) + "%";
    if (R.S.deptosMetric === "part") return F.n(value, 2) + "%";
    return F.short(value);
  }

  function deptos() {
    var list = deptoList();
    var chart = R.make("chart-deptos", {
      type: "bar",
      data: {
        labels: list.map(function (row) { return row.departamento; }),
        datasets: [{
          data: list.map(function (row) { return row[deptoKey()]; }),
          backgroundColor: list.map(function (row) {
            return row.departamento === "Capital" ? P.accent : R.rgba(P.brand, 0.76);
          }),
          borderRadius: 3,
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
                return " " + F.n(row.pob2022) + " hab. · " + F.n(row.crec, 1) + "% de crecimiento";
              }
            }
          },
          valueLabels: {
            display: true
          }
        },
        scales: {
          x: {
            beginAtZero: true,
            grid: { color: P.grid },
            ticks: {
              callback: function (value) {
                if (R.S.deptosMetric === "crec") return F.n(value, 0) + "%";
                if (R.S.deptosMetric === "part") return F.n(value, 0) + "%";
                return R.tickNumber(value);
              }
            }
          },
          y: {
            grid: { display: false },
            ticks: { autoSkip: false, font: { size: 10 } }
          }
        }
      }
    });

    R.setLabels(chart, {
      formatter: function (value) { return deptoFormat(value); },
      colorFor: function (value, index) {
        return list[index] && list[index].departamento === "Capital" ? P.accent : P.muted;
      }
    });
  }

  R.updateDeptos = function () {
    var chart = R.get("chart-deptos");
    if (!chart) return;
    var list = deptoList();
    chart.data.labels = list.map(function (row) { return row.departamento; });
    chart.data.datasets[0].data = list.map(function (row) { return row[deptoKey()]; });
    chart.data.datasets[0].backgroundColor = list.map(function (row) {
      return row.departamento === "Capital" ? P.accent : R.rgba(P.brand, 0.76);
    });
    chart.options.plugins.tooltip.callbacks.label = function (ctx) {
      var row = list[ctx.dataIndex];
      return " " + F.n(row.pob2022) + " hab. · " + F.n(row.crec, 1) + "% de crecimiento";
    };
    chart.$valueLabels.formatter = function (value) { return deptoFormat(value); };
    chart.$valueLabels.colorFor = function (value, index) {
      return list[index] && list[index].departamento === "Capital" ? P.accent : P.muted;
    };
    chart.options.scales.x.ticks.callback = function (value) {
      if (R.S.deptosMetric === "crec") return F.n(value, 0) + "%";
      if (R.S.deptosMetric === "part") return F.n(value, 0) + "%";
      return R.tickNumber(value);
    };
    chart.update();
  };

  /* ---------------- Mapa de calor de servicios ---------------- */
  var HEAT_COLS = [
    { key: "agua", label: "Agua", full: "Agua de red" },
    { key: "cloaca", label: "Cloaca", full: "Cloaca" },
    { key: "gas", label: "Gas", full: "Gas de red" },
    { key: "internet", label: "Internet", full: "Internet en la vivienda" },
    { key: "computadora", label: "Compu.", full: "Computadora o tablet" }
  ];

  function heatColor(value) {
    var t = Math.max(0, Math.min(1, value / 100));
    var stops = [
      [238, 244, 248],
      [207, 225, 236],
      [166, 200, 220],
      [111, 163, 196],
      [62, 123, 166],
      [18, 50, 77]
    ];
    var pos = t * (stops.length - 1);
    var index = Math.min(stops.length - 2, Math.floor(pos));
    var f = pos - index;
    var a = stops[index];
    var b = stops[index + 1];
    var rgb = [0, 1, 2].map(function (i) {
      return Math.round(a[i] + (b[i] - a[i]) * f);
    });
    return "rgb(" + rgb.join(",") + ")";
  }

  /* Texto blanco o tinta según el contraste real del fondo. */
  function heatText(color) {
    var m = color.match(/\d+/g);
    if (!m) return "#FFFFFF";
    var channel = m.slice(0, 3).map(function (value) {
      var c = parseInt(value, 10) / 255;
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    });
    var lum = 0.2126 * channel[0] + 0.7152 * channel[1] + 0.0722 * channel[2];
    var white = 1.05 / (lum + 0.05);
    var inkLum = 0.015;
    var ink = (lum + 0.05) / (inkLum + 0.05);
    return white >= ink ? "#FFFFFF" : "#14212B";
  }

  R.renderHeatmap = function () {
    var host = document.getElementById("heatmap-servicios");
    if (!host) return;
    var key = R.S.heatService;
    var rows = M.servicios.slice().sort(function (a, b) { return b[key] - a[key]; });

    host.innerHTML = "";

    var corner = document.createElement("div");
    corner.className = "hm-head";
    corner.setAttribute("aria-hidden", "true");
    host.appendChild(corner);

    HEAT_COLS.forEach(function (col) {
      var button = document.createElement("button");
      button.type = "button";
      button.className = "hm-head";
      button.textContent = col.label;
      button.setAttribute("aria-pressed", col.key === key ? "true" : "false");
      button.title = "Ordenar por " + col.full;
      button.setAttribute("aria-label", "Ordenar por " + col.full);
      button.addEventListener("click", function () {
        R.S.heatService = col.key;
        R.renderHeatmap();
      });
      host.appendChild(button);
    });

    rows.forEach(function (row) {
      var name = document.createElement("div");
      name.className = "hm-prov";
      name.textContent = row.provincia;
      name.title = row.provincia;
      if (row.provincia === "Catamarca") {
        name.style.color = P.accent;
        name.style.fontWeight = "700";
      }
      host.appendChild(name);

      HEAT_COLS.forEach(function (col) {
        var value = row[col.key];
        var cell = document.createElement("div");
        cell.className = "hm-cell";
        var bg = heatColor(value);
        cell.style.background = bg;
        cell.style.color = heatText(bg);
        cell.textContent = F.n(value, 1);
        cell.setAttribute("aria-label", row.provincia + ", " + col.full + ": " + F.n(value, 1) + " por ciento");
        if (row.provincia === "Catamarca") cell.style.outline = "2px solid " + P.highlight;
        host.appendChild(cell);
      });
    });
  };

  R.initChartsB = function () {
    cocina();
    donut();
    piramide();
    salud();
    sexo();
    educacion();
    nivel();
    deptos();
    R.renderHeatmap();
  };
})();
