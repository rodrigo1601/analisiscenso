/* Tablas de datos verificables, con búsqueda y descarga CSV. */
(function () {
  "use strict";

  var R = window.R;
  var F = window.Fmt;
  var M = window.M;

  function dash(value) {
    return value === null || value === undefined ? "—" : value;
  }

  function totalDecimals(label) {
    if (label.indexOf("%") !== -1) return 1;
    if (label.indexOf("km²") !== -1) return 1;
    if (label.indexOf("habitantes por") !== -1) return 1;
    return 0;
  }

  function buildTotales(container) {
    var columns = [
      { key: "indicador", label: "Indicador", value: function (r) { return r.indicador; } },
      {
        key: "argentina", label: "Argentina", num: true,
        value: function (r) { return r.argentina; },
        format: function (r) { return F.n(r.argentina, totalDecimals(r.indicador)); },
        csv: function (r) { return r.argentina; }
      },
      {
        key: "catamarca", label: "Catamarca", num: true,
        value: function (r) { return r.catamarca; },
        format: function (r) { return F.n(r.catamarca, totalDecimals(r.indicador)); },
        csv: function (r) { return r.catamarca; }
      }
    ];
    window.Tables.create(container, {
      rows: M.totales,
      columns: columns,
      csvName: "censo2022-totales",
      caption: "Fuente: INDEC, Censo 2022. Los porcentajes se calculan sobre el total de hogares.",
      search: false,
      sortIndex: 0
    });
  }

  function buildCensos(container) {
    var rows = M.censos.map(function (row, index) {
      var prev = index > 0 ? M.censos[index - 1] : null;
      return {
        anio: row.anio,
        poblacion: row.poblacion,
        indice: row.indice,
        variacion: prev ? (row.poblacion / prev.poblacion - 1) * 100 : null
      };
    });
    var columns = [
      { key: "anio", label: "Año", value: function (r) { return r.anio; }, format: function (r) { return String(r.anio); } },
      {
        key: "poblacion", label: "Población", num: true,
        value: function (r) { return r.poblacion; },
        format: function (r) { return F.n(r.poblacion); },
        csv: function (r) { return r.poblacion; }
      },
      {
        key: "indice", label: "Índice 1869 = 100", num: true,
        value: function (r) { return r.indice; },
        format: function (r) { return F.n(r.indice, 1); },
        csv: function (r) { return Math.round(r.indice * 10) / 10; }
      },
      {
        key: "variacion", label: "Variación vs. censo anterior", num: true,
        value: function (r) { return r.variacion; },
        format: function (r) { return r.variacion === null ? "—" : F.n(r.variacion, 1) + " %"; },
        csv: function (r) { return r.variacion === null ? "" : r.variacion; }
      }
    ];
    window.Tables.create(container, {
      rows: rows,
      columns: columns,
      csvName: "censo2022-censos",
      caption: "Fuente: INDEC, Censos Nacionales 1869–2022. Serie histórica compilada por la DGEC de Entre Ríos.",
      sortIndex: 0
    });
  }

  function build65(container) {
    var rows = M.g65.map(function (row) {
      return {
        anio: row.anio,
        argentina: row.argentina,
        catamarca: row.catamarca,
        brecha: row.catamarca - row.argentina
      };
    });
    var columns = [
      { key: "anio", label: "Año", value: function (r) { return r.anio; }, format: function (r) { return String(r.anio); } },
      {
        key: "argentina", label: "Argentina (%)", num: true,
        value: function (r) { return r.argentina; },
        format: function (r) { return F.n(r.argentina, 1) + " %"; },
        csv: function (r) { return r.argentina; }
      },
      {
        key: "catamarca", label: "Catamarca (%)", num: true,
        value: function (r) { return r.catamarca; },
        format: function (r) { return F.n(r.catamarca, 1) + " %"; },
        csv: function (r) { return r.catamarca; }
      },
      {
        key: "brecha", label: "Brecha (pp)", num: true,
        value: function (r) { return r.brecha; },
        format: function (r) { return F.pp(r.brecha); },
        csv: function (r) { return r.brecha; }
      }
    ];
    window.Tables.create(container, {
      rows: rows,
      columns: columns,
      csvName: "censo2022-mayores-65",
      caption: "Fuente: INDEC, Censos 1970–2022. La brecha es Catamarca − Argentina en puntos porcentuales.",
      sortIndex: 0
    });
  }

  function buildProvincias(container) {
    var rows = M.provincias.slice().sort(function (a, b) { return b.pob2022 - a.pob2022; });
    var columns = [
      { key: "rankPob", label: "Puesto", num: true, value: function (r) { return r.rankPob; }, format: function (r) { return String(r.rankPob); } },
      { key: "provincia", label: "Jurisdicción", value: function (r) { return r.provincia; } },
      {
        key: "pob2022", label: "Población 2022", num: true,
        value: function (r) { return r.pob2022; },
        format: function (r) { return F.n(r.pob2022); },
        csv: function (r) { return r.pob2022; }
      },
      {
        key: "crec", label: "Crecimiento 2010–2022 (%)", num: true,
        value: function (r) { return r.crec; },
        format: function (r) { return F.n(r.crec, 1) + " %"; },
        csv: function (r) { return r.crec; }
      },
      {
        key: "densidad", label: "Densidad (hab/km²)", num: true,
        value: function (r) { return r.densidad; },
        format: function (r) { return F.n(r.densidad, 1); },
        csv: function (r) { return r.densidad; }
      },
      {
        key: "partPob", label: "Participación (%)", num: true,
        value: function (r) { return r.partPob; },
        format: function (r) { return F.n(r.partPob, 3) + " %"; },
        csv: function (r) { return Math.round(r.partPob * 1000) / 1000; }
      }
    ];
    window.Tables.create(container, {
      rows: rows,
      columns: columns,
      csvName: "censo2022-provincias",
      caption: "Fuente: INDEC, Censo 2022. El puesto se asigna por población; los empates comparten puesto.",
      sortIndex: 2,
      sortDir: "desc"
    });
  }

  function buildCocina(container) {
    var rows = M.cocina.map(function (row) {
      var out = { provincia: row.provincia, hogares: row.hogares };
      M.fuels.forEach(function (fuel) {
        out[fuel.key] = M.share(row[fuel.key], row.hogares);
        out["n_" + fuel.key] = row[fuel.key];
      });
      return out;
    });
    var columns = [
      { key: "provincia", label: "Jurisdicción", value: function (r) { return r.provincia; } }
    ];
    M.fuels.forEach(function (fuel) {
      columns.push({
        key: fuel.key,
        label: fuel.label + " (%)",
        num: true,
        value: function (r) { return r[fuel.key]; },
        format: function (r) { return F.n(r[fuel.key], 1) + " %"; },
        csv: function (r) { return Math.round(r[fuel.key] * 10) / 10; }
      });
    });
    columns.push({
      key: "hogares", label: "Total de hogares", num: true,
      value: function (r) { return r.hogares; },
      format: function (r) { return F.n(r.hogares); },
      csv: function (r) { return r.hogares; }
    });
    window.Tables.create(container, {
      rows: rows,
      columns: columns,
      csvName: "censo2022-cocina",
      caption: "Fuente: INDEC, Censo 2022. Porcentajes calculados sobre el total de hogares de cada jurisdicción.",
      sortIndex: 1,
      sortDir: "desc"
    });
  }

  function buildCvsp(container) {
    var columns = [
      { key: "label", label: "Indicador", value: function (r) { return r.label; } },
      {
        key: "ar", label: "Argentina (%)", num: true,
        value: function (r) { return r.ar; },
        format: function (r) { return F.n(r.ar, 1) + " %"; },
        csv: function (r) { return r.ar; }
      },
      {
        key: "cat", label: "Catamarca (%)", num: true,
        value: function (r) { return r.cat; },
        format: function (r) { return F.n(r.cat, 1) + " %"; },
        csv: function (r) { return r.cat; }
      },
      {
        key: "gap", label: "Brecha (pp)", num: true,
        value: function (r) { return r.gap; },
        format: function (r) { return F.pp(r.gap); },
        csv: function (r) { return Math.round(r.gap * 10) / 10; }
      }
    ];
    window.Tables.create(container, {
      rows: M.cvsp,
      columns: columns,
      csvName: "censo2022-catamarca-vs-pais",
      caption: "Fuente: INDEC, Censo 2022. Agua, cloaca, gas, internet y computadora son porcentajes de hogares; obra social, de personas.",
      sortIndex: 3,
      sortDir: "desc"
    });
  }

  function buildEdades(container) {
    var rows = M.piramide.map(function (row) {
      return {
        edad: row.edad,
        mujeres: row.mujeres,
        varones: row.varones,
        total: row.total,
        pct: row.pctTotal
      };
    });
    var columns = [
      { key: "edad", label: "Grupo de edad", value: function (r) { return r.edad; } },
      {
        key: "mujeres", label: "Mujeres", num: true,
        value: function (r) { return r.mujeres; },
        format: function (r) { return F.n(r.mujeres); },
        csv: function (r) { return r.mujeres; }
      },
      {
        key: "varones", label: "Varones", num: true,
        value: function (r) { return r.varones; },
        format: function (r) { return F.n(r.varones); },
        csv: function (r) { return r.varones; }
      },
      {
        key: "total", label: "Total", num: true,
        value: function (r) { return r.total; },
        format: function (r) { return F.n(r.total); },
        csv: function (r) { return r.total; }
      },
      {
        key: "pct", label: "% del total", num: true,
        value: function (r) { return r.pct; },
        format: function (r) { return F.n(r.pct, 2) + " %"; },
        csv: function (r) { return Math.round(r.pct * 100) / 100; }
      }
    ];
    window.Tables.create(container, {
      rows: rows,
      columns: columns,
      csvName: "censo2022-edades",
      caption: "Fuente: INDEC, Censo 2022. La suma por grupos de edad difiere del total en 5.705 personas (0,01 %).",
      sortIndex: 0
    });
  }

  function buildEducacion(container) {
    var rows = M.educacion.map(function (row, index) {
      return {
        etapa: row.etapa,
        personas: row.personas,
        pct: row.pct,
        anterior: index === 0 ? null : row.pctSobreAnterior
      };
    });
    var columns = [
      { key: "etapa", label: "Etapa acumulada", value: function (r) { return r.etapa; } },
      {
        key: "personas", label: "Personas", num: true,
        value: function (r) { return r.personas; },
        format: function (r) { return F.n(r.personas); },
        csv: function (r) { return r.personas; }
      },
      {
        key: "pct", label: "% de la base", num: true,
        value: function (r) { return r.pct; },
        format: function (r) { return F.n(r.pct, 2) + " %"; },
        csv: function (r) { return Math.round(r.pct * 100) / 100; }
      },
      {
        key: "anterior", label: "% de la etapa anterior", num: true,
        value: function (r) { return r.anterior; },
        format: function (r) { return r.anterior === null ? "—" : F.n(r.anterior, 2) + " %"; },
        csv: function (r) { return r.anterior === null ? "" : Math.round(r.anterior * 100) / 100; }
      }
    ];
    window.Tables.create(container, {
      rows: rows,
      columns: columns,
      csvName: "censo2022-educacion",
      caption: "Fuente: INDEC, Censo 2022. Base: 27.589.623 personas de 5 años y más que ya no asisten.",
      sortIndex: 0
    });
  }

  function buildNivel(container) {
    var base = M.nivelesTodos.reduce(function (acc, row) { return acc + row.total; }, 0);
    var rows = M.nivelesTodos.map(function (row) {
      return {
        nivel: row.nivel,
        total: row.total,
        incompleto: row.incompleto,
        completo: row.completo,
        pct: (row.total / base) * 100
      };
    });
    var columns = [
      { key: "nivel", label: "Máximo nivel", value: function (r) { return r.nivel; } },
      {
        key: "total", label: "Total", num: true,
        value: function (r) { return r.total; },
        format: function (r) { return F.n(r.total); },
        csv: function (r) { return r.total; }
      },
      {
        key: "incompleto", label: "Incompleto", num: true,
        value: function (r) { return r.incompleto; },
        format: function (r) { return dash(r.incompleto) === "—" ? "—" : F.n(r.incompleto); },
        csv: function (r) { return r.incompleto === null ? "" : r.incompleto; }
      },
      {
        key: "completo", label: "Completo", num: true,
        value: function (r) { return r.completo; },
        format: function (r) { return r.completo === null ? "—" : F.n(r.completo); },
        csv: function (r) { return r.completo === null ? "" : r.completo; }
      },
      {
        key: "pct", label: "% del total", num: true,
        value: function (r) { return r.pct; },
        format: function (r) { return F.n(r.pct, 2) + " %"; },
        csv: function (r) { return Math.round(r.pct * 100) / 100; }
      }
    ];
    window.Tables.create(container, {
      rows: rows,
      columns: columns,
      csvName: "censo2022-nivel-educativo",
      caption: "Fuente: INDEC, Censo 2022. «Sin instrucción» e «Ignorado» no tienen desglose entre completo e incompleto.",
      sortIndex: 1,
      sortDir: "desc"
    });
  }

  function buildDeptos(container) {
    var rows = M.deptos.slice().sort(function (a, b) { return b.pob2022 - a.pob2022; });
    var columns = [
      { key: "departamento", label: "Departamento", value: function (r) { return r.departamento; } },
      {
        key: "pob2010", label: "Población 2010", num: true,
        value: function (r) { return r.pob2010; },
        format: function (r) { return F.n(r.pob2010); },
        csv: function (r) { return r.pob2010; }
      },
      {
        key: "pob2022", label: "Población 2022", num: true,
        value: function (r) { return r.pob2022; },
        format: function (r) { return F.n(r.pob2022); },
        csv: function (r) { return r.pob2022; }
      },
      {
        key: "variacion", label: "Variación absoluta", num: true,
        value: function (r) { return r.variacion; },
        format: function (r) { return (r.variacion > 0 ? "+" : "") + F.n(r.variacion); },
        csv: function (r) { return r.variacion; }
      },
      {
        key: "crec", label: "Variación (%)", num: true,
        value: function (r) { return r.crec; },
        format: function (r) { return F.n(r.crec, 1) + " %"; },
        csv: function (r) { return r.crec; }
      },
      {
        key: "part", label: "% provincial", num: true,
        value: function (r) { return r.part; },
        format: function (r) { return F.n(r.part, 2) + " %"; },
        csv: function (r) { return Math.round(r.part * 100) / 100; }
      }
    ];
    window.Tables.create(container, {
      rows: rows,
      columns: columns,
      csvName: "censo2022-departamentos-catamarca",
      caption: "Fuente: INDEC, Censo 2022. La suma de los 16 departamentos es 429.562 habitantes.",
      sortIndex: 2,
      sortDir: "desc"
    });
  }

  function buildControles(container) {
    var columns = [
      {
        key: "control", label: "Control", value: function (r) { return r.control; },
        render: function (r) { return R.esc(r.control); }
      },
      {
        key: "calculado", label: "Calculado", num: true,
        value: function (r) { return r.calculado; },
        format: function (r) { return F.n(r.calculado); },
        csv: function (r) { return r.calculado; }
      },
      {
        key: "esperado", label: "Esperado", num: true,
        value: function (r) { return r.esperado; },
        format: function (r) { return F.n(r.esperado); },
        csv: function (r) { return r.esperado; }
      },
      {
        key: "estado", label: "Estado",
        value: function (r) { return r.estado; },
        render: function (r) {
          if (r.estado === "OK") return '<span class="row-flag ok">OK</span>';
          return '<span class="row-flag warn" title="' + R.esc(r.estado) + '">Diferencia de fuente</span>';
        },
        csv: function (r) { return r.estado; }
      }
    ];
    window.Tables.create(container, {
      rows: M.controles,
      columns: columns,
      csvName: "censo2022-controles",
      caption: "Cinco controles cierran exacto; tres muestran diferencias propias de la fuente y no se corrigen a mano.",
      search: false,
      sortable: true,
      sortIndex: 0
    });
  }

  var builders = {
    "tabla-totales": buildTotales,
    "tabla-censos": buildCensos,
    "tabla-65": build65,
    "tabla-provincias": buildProvincias,
    "tabla-cocina": buildCocina,
    "tabla-cvsp": buildCvsp,
    "tabla-edades": buildEdades,
    "tabla-educacion": buildEducacion,
    "tabla-nivel": buildNivel,
    "tabla-deptos": buildDeptos,
    "tabla-controles": buildControles
  };

  R.buildTable = function (name, container) {
    var builder = builders[name];
    if (!builder || !container) return false;
    builder(container);
    return true;
  };
})();
