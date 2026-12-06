/* Indicadores derivados. Todo se calcula en el navegador desde data.js. */
(function () {
  "use strict";

  var H = window.CENSO.hojas;
  function rows(key) { return H[key].filas; }
  function byLabel(list, label) {
    for (var i = 0; i < list.length; i++) {
      if (list[i].indicador === label) return list[i];
    }
    return null;
  }
  function rankOf(list, key, value) {
    var higher = 0;
    list.forEach(function (row) {
      if (row[key] > value + 1e-12) higher++;
    });
    return higher + 1;
  }
  function sum(list, key) {
    return list.reduce(function (acc, row) { return acc + (row[key] || 0); }, 0);
  }
  function share(value, total) {
    return total ? (value / total) * 100 : null;
  }

  /* ---------- Totales Argentina / Catamarca ---------- */
  var totales = rows("totales");
  function tot(label) {
    var row = byLabel(totales, label);
    return {
      label: label,
      ar: row ? row.argentina : null,
      cat: row ? row.catamarca : null
    };
  }

  var pob = tot("Población total");
  var hog = tot("Hogares");
  var viv = tot("Viviendas particulares ocupadas");
  var sup = tot("Superficie (km²)");
  var dens = tot("Densidad (habitantes por km²)");
  var edad = tot("Edad mediana (años)");
  var internet = tot("Hogares con internet en la vivienda (%)");
  var compu = tot("Hogares con computadora o tablet (%)");
  var agua = tot("Hogares con agua de red (%)");
  var cloaca = tot("Hogares con cloaca (%)");

  /* ---------- Provincias ---------- */
  var provincias = rows("provincias").map(function (row) {
    var copy = {};
    for (var k in row) if (Object.prototype.hasOwnProperty.call(row, k)) copy[k] = row[k];
    copy.short = copy.provincia === "Ciudad Autónoma de Buenos Aires" ? "CABA" : copy.provincia;
    copy.partPob = share(copy.pob2022, pob.ar);
    return copy;
  });

  provincias.forEach(function (p) {
    p.rankPob = rankOf(provincias, "pob2022", p.pob2022);
    p.rankCrec = rankOf(provincias, "crec", p.crec);
    p.rankDens = rankOf(provincias, "densidad", p.densidad);
    p.rankPart = p.rankPob;
  });

  var cat = null;
  provincias.forEach(function (p) { if (p.provincia === "Catamarca") cat = p; });

  /* ---------- Densidad e internet ---------- */
  var dispersion = rows("densidad-e-internet").map(function (row) {
    return {
      provincia: row.provincia,
      short: row.provincia === "Ciudad Autónoma de Buenos Aires" ? "CABA" : row.provincia,
      densidad: row.densidad,
      internet: row.internet
    };
  });

  /* ---------- Catamarca vs país ---------- */
  var cvsp = rows("catamarca-vs-pais").map(function (row) {
    var label = row.indicador
      .replace(" (% de personas)", "")
      .replace(" para cocinar", "");
    return {
      indicador: row.indicador,
      label: label,
      ar: row.argentina,
      cat: row.catamarca,
      gap: row.catamarca - row.argentina
    };
  });

  var servicios = rows("servicios");
  function servicio(key, label) {
    var catRow = null;
    servicios.forEach(function (row) { if (row.provincia === "Catamarca") catRow = row; });
    return {
      key: key,
      label: label,
      ar: null,
      cat: catRow ? catRow[key] : null,
      rank: catRow ? rankOf(servicios, key, catRow[key]) : null
    };
  }

  var serviceInfo = {
    agua: servicio("agua", "Agua de red"),
    cloaca: servicio("cloaca", "Cloaca"),
    gas: servicio("gas", "Gas de red"),
    internet: servicio("internet", "Internet"),
    computadora: servicio("computadora", "Computadora")
  };
  serviceInfo.agua.ar = agua.ar;
  serviceInfo.cloaca.ar = cloaca.ar;
  serviceInfo.internet.ar = internet.ar;
  serviceInfo.computadora.ar = compu.ar;

  var obra = null;
  cvsp.forEach(function (row) { if (row.label.indexOf("Obra social") === 0) obra = row; });
  serviceInfo.obrasocial = {
    key: "obrasocial",
    label: "Obra social",
    ar: obra ? obra.ar : null,
    cat: obra ? obra.cat : null,
    rank: null
  };

  /* ---------- Censos ---------- */
  var censos = rows("censos");
  var censoFirst = censos[0];
  var censoLast = censos[censos.length - 1];
  var censoPrev = censos[censos.length - 2];
  var censoSpan = censoLast.anio - censoFirst.anio;
  var censosVeces = censoLast.poblacion / censoFirst.poblacion;
  var censoCagr = Math.pow(censosVeces, 1 / censoSpan) - 1;
  var crecReciente = (censoLast.poblacion / censoPrev.poblacion - 1) * 100;
  var cagrReciente = Math.pow(censoLast.poblacion / censoPrev.poblacion, 1 / (censoLast.anio - censoPrev.anio)) - 1;
  var duplicacion = Math.log(2) / Math.log(1 + cagrReciente);

  var censosData = censos.map(function (row) {
    return {
      anio: row.anio,
      poblacion: row.poblacion,
      indice: (row.poblacion / censoFirst.poblacion) * 100
    };
  });

  /* ---------- Mayores de 65 ---------- */
  var g65 = rows("mayores-de-65");
  var g65Last = g65[g65.length - 1];
  var g65First = g65[0];

  /* ---------- Salud y sexo ---------- */
  var saludRows = rows("salud-y-sexo");
  var salud = [];
  var sexo = [];
  var saludDenomAr = pob.ar;
  var saludDenomCat = pob.cat;
  saludRows.forEach(function (row) {
    var item = {
      categoria: row.categoria,
      argentina: row.argentina,
      catamarca: row.catamarca
    };
    if (row.categoria.indexOf("Cobertura") === 0) {
      item.tipo = row.categoria.replace("Cobertura de salud: ", "");
      item.pctAr = share(row.argentina, saludDenomAr);
      item.pctCat = share(row.catamarca, saludDenomCat);
      salud.push(item);
    } else {
      item.tipo = row.categoria.replace("Sexo registrado al nacer: ", "");
      sexo.push(item);
    }
  });
  var saludSumAr = sum(salud, "argentina");
  var saludSumCat = sum(salud, "catamarca");
  var sexoSumAr = sum(sexo, "argentina");
  var sexoSumCat = sum(sexo, "catamarca");

  /* ---------- Educación ---------- */
  var eduBase = rows("educacion");
  var eduBaseTotal = eduBase[0].personas;
  var educacion = eduBase.map(function (row, index) {
    return {
      etapa: row.etapa,
      personas: row.personas,
      pct: share(row.personas, eduBaseTotal),
      perdida: index === 0 ? null : eduBase[index - 1].personas - row.personas,
      pctPerdida: index === 0 ? null : share(eduBase[index - 1].personas - row.personas, eduBaseTotal),
      pctSobreAnterior: index === 0 ? 100 : share(row.personas, eduBase[index - 1].personas)
    };
  });

  var niveles = rows("nivel-educativo").filter(function (row) {
    return row.incompleto !== null && row.completo !== null;
  });
  var nivelesTodos = rows("nivel-educativo");
  var nivelBase = sum(rows("nivel-educativo"), "total");
  niveles = niveles.map(function (row) {
    return {
      nivel: row.nivel,
      total: row.total,
      incompleto: row.incompleto,
      completo: row.completo,
      pctTotal: share(row.total, nivelBase),
      pctIncompleto: share(row.incompleto, nivelBase),
      pctCompleto: share(row.completo, nivelBase)
    };
  });
  var nivelSecundario = null;
  niveles.forEach(function (row) { if (row.nivel === "Secundario") nivelSecundario = row; });

  /* ---------- Edades / pirámide ---------- */
  var edades = rows("edades");
  var edadMujeres = sum(edades, "mujeres");
  var edadVarones = sum(edades, "varones");
  var edadTotal = edadMujeres + edadVarones;
  var jovenes = 0;
  var mayores = 0;
  edades.forEach(function (row) {
    var base = parseInt(row.edad, 10);
    if (base <= 10) jovenes += row.mujeres + row.varones;
    if (base >= 65) mayores += row.mujeres + row.varones;
  });
  var dependencia = (jovenes + mayores) / (edadTotal - jovenes - mayores) * 100;
  var piramide = edades.map(function (row) {
    var total = row.mujeres + row.varones;
    return {
      edad: row.edad,
      mujeres: row.mujeres,
      varones: row.varones,
      total: total,
      pctMujeres: share(row.mujeres, edadTotal),
      pctVarones: share(row.varones, edadTotal),
      pctTotal: share(total, edadTotal)
    };
  });

  /* ---------- Departamentos ---------- */
  var deptos = rows("departamentos").map(function (row) {
    var copy = {};
    for (var k in row) if (Object.prototype.hasOwnProperty.call(row, k)) copy[k] = row[k];
    copy.part = share(copy.pob2022, cat ? cat.pob2022 : 429562);
    copy.short = copy.departamento;
    return copy;
  });
  deptos.forEach(function (d) {
    d.rankPob = rankOf(deptos, "pob2022", d.pob2022);
    d.rankCrec = rankOf(deptos, "crec", d.crec);
  });
  var deptosOrden = deptos.slice().sort(function (a, b) { return b.pob2022 - a.pob2022; });
  var deptosTop5 = deptosOrden.slice(0, 5);
  var deptosTop5Sum = sum(deptosTop5, "pob2022");
  var deptosAbove = deptos.filter(function (d) { return d.crec > cat.crec; }).length;
  var antof = null;
  deptos.forEach(function (d) { if (d.departamento === "Antofagasta de la Sierra") antof = d; });

  /* ---------- Cocina ---------- */
  var cocina = rows("cocina");
  var fuels = [
    { key: "electricidad", label: "Electricidad", color: "#4FA3B8" },
    { key: "red", label: "Gas de red", color: "#2F6F9F" },
    { key: "tubo", label: "Gas en tubo", color: "#2F8F7A" },
    { key: "garrafa", label: "Garrafa", color: "#E07A5F" },
    { key: "lena", label: "Leña o carbón", color: "#7A6BB0" },
    { key: "otro", label: "Otro", color: "#7C8892" }
  ];
  var cocinaTotales = {};
  fuels.forEach(function (fuel) {
    cocinaTotales[fuel.key] = sum(cocina, fuel.key);
  });
  var cocinaHogares = sum(cocina, "hogares");
  var cocinaPct = {};
  fuels.forEach(function (fuel) {
    cocinaPct[fuel.key] = share(cocinaTotales[fuel.key], cocinaHogares);
  });
  var cocinaCat = null;
  cocina.forEach(function (row) { if (row.provincia === "Catamarca") cocinaCat = row; });
  var cocinaCatPct = {};
  fuels.forEach(function (fuel) {
    cocinaCatPct[fuel.key] = share(cocinaCat[fuel.key], cocinaCat.hogares);
  });

  /* ---------- Controles ---------- */
  var controles = rows("controles");
  var controlesOk = controles.filter(function (row) { return row.estado === "OK"; }).length;

  window.M = {
    totales: totales,
    pob: pob,
    hog: hog,
    viv: viv,
    sup: sup,
    dens: dens,
    edad: edad,
    partPob: share(pob.cat, pob.ar),
    partHog: share(hog.cat, hog.ar),
    pphAr: pob.ar / hog.ar,
    pphCat: pob.cat / hog.cat,
    densidadRel: share(cat.densidad, dens.ar),
    provincias: provincias,
    dispersion: dispersion,
    cat: cat,
    cvsp: cvsp,
    serviceInfo: serviceInfo,
    servicios: servicios,
    internet: internet,
    compu: compu,
    agua: agua,
    cloaca: cloaca,
    censos: censosData,
    censosFirst: censoFirst,
    censosLast: censoLast,
    censosVeces: censosVeces,
    censoCagr: censoCagr * 100,
    crecReciente: crecReciente,
    cagrReciente: cagrReciente * 100,
    duplicacion: duplicacion,
    g65: g65,
    g65Last: g65Last,
    g65First: g65First,
    g65Delta: g65Last.argentina - g65First.argentina,
    g65DeltaCat: g65Last.catamarca - g65First.catamarca,
    g65Gap: g65Last.catamarca - g65Last.argentina,
    salud: salud,
    saludSumAr: saludSumAr,
    saludSumCat: saludSumCat,
    sexo: sexo,
    sexoSumAr: sexoSumAr,
    sexoSumCat: sexoSumCat,
    educacion: educacion,
    eduBaseTotal: eduBaseTotal,
    niveles: niveles,
    nivelesTodos: nivelesTodos,
    nivelSecundario: nivelSecundario,
    edades: edades,
    piramide: piramide,
    edadTotal: edadTotal,
    jovenes: jovenes,
    mayores: mayores,
    dependencia: dependencia,
    deptos: deptos,
    deptosOrden: deptosOrden,
    deptosTop5: deptosTop5,
    deptosTop5Sum: deptosTop5Sum,
    deptosAbove: deptosAbove,
    antof: antof,
    cocina: cocina,
    fuels: fuels,
    cocinaTotales: cocinaTotales,
    cocinaHogares: cocinaHogares,
    cocinaPct: cocinaPct,
    cocinaCat: cocinaCat,
    cocinaCatPct: cocinaCatPct,
    controles: controles,
    controlesOk: controlesOk,
    rankOf: rankOf,
    sum: sum,
    share: share
  };
})();
