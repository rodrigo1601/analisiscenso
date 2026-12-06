/* Interacciones del sitio: controles, navegación, tablas y contadores. */
(function () {
  "use strict";

  if (!window.CENSO || !window.Chart || !window.Fmt || !window.Tables) return;

  var F = window.Fmt;
  var M = window.M;
  var R = window.R;

  var state = {
    focus: "Catamarca",
    censosMetric: "total",
    rankingMetric: "pob",
    rankingLog: false,
    cocinaUnit: "pct",
    cocinaOrder: "red",
    cocinaFuel: "all",
    donutPlace: "cat",
    cvspView: "dumbbell",
    piramideUnit: "abs",
    saludUnit: "pct",
    educMode: "acum",
    deptosMetric: "pob",
    heatService: "agua",
    includeCaba: true
  };

  /* ---------------- Cifras del texto ---------------- */
  function fillMetrics() {
    var provTop5 = M.provincias.slice().sort(function (a, b) { return b.pob2022 - a.pob2022; }).slice(0, 5);
    var provTop5Sum = provTop5.reduce(function (acc, row) { return acc + row.pob2022; }, 0);
    var capital = null;
    var sinSalud = null;
    M.deptos.forEach(function (d) { if (d.departamento === "Capital") capital = d; });
    M.salud.forEach(function (s) { if (s.tipo.indexOf("no tiene") === 0) sinSalud = s; });

    var values = {
      partPob: F.n(M.partPob, 2),
      pobCat: F.n(M.pob.cat),
      hogCat: F.n(M.hog.cat),
      pphCat: F.n(M.pphCat, 2),
      internetCat: F.n(M.internet.cat, 1),
      pph: F.n(M.pphAr, 2),
      densidadRel: F.n(M.densidadRel, 0),
      internetGap: F.pp(M.internet.cat - M.internet.ar, 1),
      aguaGap: F.pp(M.agua.cat - M.agua.ar, 1),
      edadMediana: F.n(M.edad.cat, 0),
      gasGap: F.pp(M.serviceInfo.gas.cat - M.serviceInfo.gas.ar, 1),
      censosVeces: F.n(M.censosVeces, 2),
      crecNacional: F.n(M.crecReciente, 1),
      cagrReciente: F.n(M.cagrReciente, 2),
      g65Delta: F.n(M.g65Delta, 1),
      g65DeltaCat: F.n(M.g65DeltaCat, 1),
      g65Gap: F.pp(M.g65Gap, 1),
      top5: F.n(provTop5Sum / M.pob.ar * 100, 1),
      redPais: F.n(M.cocinaPct.red, 1),
      garrafaPais: F.n(M.cocinaPct.garrafa, 1),
      garrafaCat: F.n(M.cocinaCatPct.garrafa, 1),
      redCat: F.n(M.cocinaCatPct.red, 1),
      aguaCat: F.n(M.agua.cat, 1),
      cloacaCat: F.n(M.cloaca.cat, 1),
      sinSaludCat: sinSalud ? F.n(sinSalud.pctCat, 1) : "s/d",
      mujeresPais: F.n(M.sexo[0].argentina / M.sexoSumAr * 100, 2),
      mujeresCat: F.n(M.sexo[0].catamarca / M.sexoSumCat * 100, 1),
      eduSec: F.n(M.educacion[2].pct, 2),
      eduPos: F.n(M.educacion[4].pct, 2),
      secShare: M.nivelSecundario ? F.n(M.nivelSecundario.pctTotal, 1) : "s/d",
      secCompleto: M.nivelSecundario ? F.n(M.nivelSecundario.pctCompleto, 1) : "s/d",
      capitalShare: capital ? F.n(capital.part, 2) : "s/d",
      top5Deptos: F.n(M.deptosTop5Sum / M.cat.pob2022 * 100, 2),
      deptosAbove: String(M.deptosAbove),
      crecCat: F.n(M.cat.crec, 1),
      antofGrowth: M.antof ? F.n(M.antof.crec, 1) : "s/d",
      antofAbs: M.antof ? F.n(M.antof.variacion) : "s/d"
    };

    var nodes = document.querySelectorAll("[data-metric]");
    Array.prototype.forEach.call(nodes, function (node) {
      var key = node.getAttribute("data-metric");
      if (Object.prototype.hasOwnProperty.call(values, key)) node.textContent = values[key];
    });
  }

  /* ---------------- Contadores de la portada ---------------- */
  function animateCounter(node) {
    var target = parseFloat(node.getAttribute("data-count"));
    var decimals = parseInt(node.getAttribute("data-decimals") || "0", 10);
    var suffix = node.getAttribute("data-suffix") || "";
    if (isNaN(target)) return;
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      node.textContent = F.n(target, decimals) + suffix;
      return;
    }
    var duration = 900;
    var start = null;
    function frame(now) {
      if (!start) start = now;
      var progress = Math.min(1, (now - start) / duration);
      var eased = 1 - Math.pow(1 - progress, 3);
      node.textContent = F.n(target * eased, decimals) + suffix;
      if (progress < 1) window.requestAnimationFrame(frame);
      else node.textContent = F.n(target, decimals) + suffix;
    }
    window.requestAnimationFrame(frame);
  }

  function initCounters() {
    var nodes = document.querySelectorAll("[data-count]");
    Array.prototype.forEach.call(nodes, animateCounter);
  }

  /* ---------------- Navegación ---------------- */
  function initNav() {
    var toggle = document.querySelector(".nav-toggle");
    var nav = document.getElementById("nav-principal");
    if (toggle && nav) {
      toggle.addEventListener("click", function () {
        var open = nav.classList.toggle("open");
        toggle.setAttribute("aria-expanded", open ? "true" : "false");
      });
      nav.addEventListener("click", function (event) {
        if (event.target.closest("a") && window.innerWidth <= 820) {
          nav.classList.remove("open");
          toggle.setAttribute("aria-expanded", "false");
        }
      });
      document.addEventListener("click", function (event) {
        if (!nav.classList.contains("open")) return;
        if (event.target.closest(".site-header")) return;
        nav.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      });
      document.addEventListener("keydown", function (event) {
        if (event.key === "Escape" && nav.classList.contains("open")) {
          nav.classList.remove("open");
          toggle.setAttribute("aria-expanded", "false");
          toggle.focus();
        }
      });
    }

    var print = document.getElementById("btn-print");
    if (print) print.addEventListener("click", function () { window.print(); });
  }

  function initScroll() {
    var bar = document.getElementById("read-progress");
    var sections = [];
    ["pais", "historia", "territorio", "hogares", "personas", "catamarca", "metodologia"].forEach(function (id) {
      var section = document.getElementById(id);
      if (section) sections.push(section);
    });
    var links = document.querySelectorAll("#nav-principal a[href^='#']");

    function update() {
      if (bar) {
        var max = document.documentElement.scrollHeight - window.innerHeight;
        var value = max > 0 ? Math.min(100, Math.max(0, window.scrollY / max * 100)) : 0;
        bar.style.width = value + "%";
      }
      var current = null;
      var line = window.innerHeight * 0.28;
      sections.forEach(function (section) {
        if (section.getBoundingClientRect().top <= line) current = section.id;
      });
      Array.prototype.forEach.call(links, function (link) {
        var isCurrent = link.getAttribute("href") === "#" + current;
        if (isCurrent) link.setAttribute("aria-current", "true");
        else link.removeAttribute("aria-current");
      });
    }

    var ticking = false;
    window.addEventListener("scroll", function () {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(function () {
        update();
        ticking = false;
      });
    }, { passive: true });
    window.addEventListener("resize", update);
    update();
  }

  /* ---------------- Tablas ---------------- */
  function initTables() {
    var toggles = document.querySelectorAll(".table-toggle");
    Array.prototype.forEach.call(toggles, function (button) {
      var id = button.getAttribute("aria-controls");
      var panel = id ? document.getElementById(id) : null;
      if (!panel) return;
      if (!panel.getAttribute("data-built")) {
        R.buildTable(id, panel);
        panel.setAttribute("data-built", "true");
      }
      button.setAttribute("data-label", button.textContent);
      button.addEventListener("click", function () {
        var open = panel.hasAttribute("hidden");
        if (open) {
          panel.removeAttribute("hidden");
        } else {
          panel.setAttribute("hidden", "");
        }
        button.setAttribute("aria-expanded", open ? "true" : "false");
        button.textContent = open ? "Ocultar tabla" : button.getAttribute("data-label");
      });
    });

    var controls = document.getElementById("tabla-controles");
    if (controls) {
      R.buildTable("tabla-controles", controls);
      controls.setAttribute("data-built", "true");
    }
  }

  /* ---------------- Controles segmentados ---------------- */
  function setCvspView(view) {
    var dumbbell = document.getElementById("dumbbell");
    var radar = document.getElementById("radar-wrap");
    if (!dumbbell || !radar) return;
    state.cvspView = view;
    if (view === "radar") {
      dumbbell.hidden = true;
      radar.hidden = false;
      R.initRadar();
      var chart = R.get("chart-radar");
      if (chart) window.requestAnimationFrame(function () { chart.resize(); });
    } else {
      radar.hidden = true;
      dumbbell.hidden = false;
    }
  }

  var segmentHandlers = {
    "censos-metric": function (value) {
      state.censosMetric = value;
      R.updateCensos();
    },
    "cocina-unit": function (value) {
      state.cocinaUnit = value;
      R.updateCocina();
    },
    "donut-place": function (value) {
      state.donutPlace = value;
      R.updateDonut();
    },
    "cvsp-view": function (value) {
      setCvspView(value);
    },
    "piramide-unit": function (value) {
      state.piramideUnit = value;
      R.updatePiramide();
    },
    "salud-unit": function (value) {
      state.saludUnit = value;
      R.updateSalud();
    },
    "educacion-mode": function (value) {
      state.educMode = value;
      R.updateEducacion();
    }
  };

  function initSegments() {
    var groups = document.querySelectorAll("[data-toggle]");
    Array.prototype.forEach.call(groups, function (group) {
      var name = group.getAttribute("data-toggle");
      group.addEventListener("click", function (event) {
        var button = event.target.closest("button[data-value]");
        if (!button) return;
        Array.prototype.forEach.call(group.querySelectorAll("button[data-value]"), function (peer) {
          peer.setAttribute("aria-pressed", peer === button ? "true" : "false");
        });
        var handler = segmentHandlers[name];
        if (handler) handler(button.getAttribute("data-value"));
      });
    });
  }

  /* ---------------- Selects, interruptores y chips ---------------- */
  function initControls() {
    var rankingMetric = document.getElementById("ranking-metric");
    var rankingLog = document.getElementById("ranking-log");
    if (rankingMetric) {
      rankingMetric.addEventListener("change", function () {
        state.rankingMetric = rankingMetric.value;
        if (rankingLog) {
          if (state.rankingMetric === "dens") {
            rankingLog.checked = true;
            state.rankingLog = true;
          } else {
            rankingLog.checked = false;
            state.rankingLog = false;
          }
        }
        R.updateRanking();
      });
    }
    if (rankingLog) {
      rankingLog.addEventListener("change", function () {
        state.rankingLog = rankingLog.checked;
        R.updateRanking();
      });
    }

    var cocinaOrder = document.getElementById("cocina-order");
    if (cocinaOrder) {
      cocinaOrder.addEventListener("change", function () {
        state.cocinaOrder = cocinaOrder.value;
        R.updateCocina();
      });
    }

    var deptosMetric = document.getElementById("deptos-metric");
    if (deptosMetric) {
      deptosMetric.addEventListener("change", function () {
        state.deptosMetric = deptosMetric.value;
        R.updateDeptos();
      });
    }

    var caba = document.getElementById("disp-caba");
    if (caba) {
      caba.addEventListener("change", function () {
        state.includeCaba = caba.checked;
        R.updateDispersion();
      });
    }

    var chips = document.querySelectorAll("#cocina-fuels button[data-fuel]");
    Array.prototype.forEach.call(chips, function (chip) {
      var fuelKey = chip.getAttribute("data-fuel");
      var fuel = null;
      M.fuels.forEach(function (item) { if (item.key === fuelKey) fuel = item; });
      chip.style.setProperty("--dot", fuel ? fuel.color : "#153A5C");
      chip.addEventListener("click", function () {
        var value = chip.getAttribute("data-fuel");
        Array.prototype.forEach.call(chips, function (peer) {
          peer.setAttribute("aria-pressed", peer === chip ? "true" : "false");
        });
        state.cocinaFuel = value;
        R.updateCocina();
      });
    });
  }

  /* ---------------- Arranque ---------------- */
  function init() {
    R.initBase(state);
    fillMetrics();
    initCounters();
    initNav();
    initScroll();
    initSegments();
    initControls();
    initTables();
    R.initChartsA();
    R.initChartsB();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
