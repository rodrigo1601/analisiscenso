# -*- coding: utf-8 -*-
"""
Genera los datos del sitio a partir de datos_censo_2022.md (sin usar el Excel).

Uso (desde la carpeta analisiscenso):
    python tools/md_a_json.py

Lee el Markdown de TP 2, interpreta cada hoja como una seccion `##`, convierte
los numeros a tipo numerico y escribe tres archivos:
  - ../datos_censo_2022.json          (JSON canonico, junto al Markdown)
  - assets/data/datos_censo_2022.json (copia descargable del sitio)
  - assets/js/data.js                 (window.CENSO para el navegador)
"""
import json
import re
import unicodedata
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent
TP2 = REPO.parent
ENTRADA = TP2 / "datos_censo_2022.md"
SALIDA = TP2 / "datos_censo_2022.json"
SALIDA_COPIA = REPO / "assets" / "data" / "datos_censo_2022.json"
SALIDA_JS = REPO / "assets" / "js" / "data.js"

SLUGS = {
    "Inicio": "inicio",
    "1 Totales": "totales",
    "2 Provincias": "provincias",
    "3 Cocina": "cocina",
    "4 Servicios": "servicios",
    "5 Catamarca vs pais": "catamarca-vs-pais",
    "6 Densidad e internet": "densidad-e-internet",
    "7 Censos 1869-2022": "censos",
    "8 Mayores de 65": "mayores-de-65",
    "9 Salud y sexo": "salud-y-sexo",
    "10 Educacion": "educacion",
    "11 Nivel educativo": "nivel-educativo",
    "12 Edades": "edades",
    "13 Deptos Catamarca": "departamentos",
    "Controles de consistencia": "controles",
}

# Nombres cortos que usa el sitio para cada columna del Markdown.
NOMBRES = {
    "Hoja": "hoja",
    "Gráficos del paso 38": "graficos",
    "Indicador": "indicador",
    "Indicador (% de hogares, salvo salud)": "indicador",
    "Provincia": "provincia",
    "Departamento": "departamento",
    "Control": "control",
    "Categoría": "categoria",
    "Etapa": "etapa",
    "Nivel": "nivel",
    "Edad": "edad",
    "Año del censo": "anio",
    "Argentina": "argentina",
    "Catamarca": "catamarca",
    "Argentina (%)": "argentina",
    "Catamarca (%)": "catamarca",
    "Población total": "poblacion",
    "Población 2010": "pob2010",
    "Población 2022": "pob2022",
    "Crecimiento 2010-2022 (%)": "crec",
    "Variación absoluta": "variacion",
    "Variación (%)": "crec",
    "Mujeres": "mujeres",
    "Mujeres 2022": "mujeres",
    "Varones": "varones",
    "Varones 2022": "varones",
    "Superficie (km²)": "superficie",
    "Densidad (hab/km²)": "densidad",
    "Densidad 2022 (hab/km²)": "densidad",
    "Electricidad": "electricidad",
    "Gas de red": "red",
    "Gas de red para cocinar (%)": "gas",
    "Gas en tubo o a granel": "tubo",
    "Gas en garrafa": "garrafa",
    "Leña o carbón": "lena",
    "Otro": "otro",
    "Total de hogares": "hogares",
    "Agua de red (%)": "agua",
    "Cloaca (%)": "cloaca",
    "Internet en la vivienda (%)": "internet",
    "Hogares con internet (%)": "internet",
    "Computadora o tablet (%)": "computadora",
    "Personas": "personas",
    "Total": "total",
    "Incompleto": "incompleto",
    "Completo": "completo",
    "Calculado": "calculado",
    "Esperado": "esperado",
    "Estado": "estado",
}


def clave_columna(columna: str) -> str:
    """Devuelve el nombre corto de una columna; si no está mapeada, la simplifica."""
    if columna in NOMBRES:
        return NOMBRES[columna]
    sin_tildes = unicodedata.normalize("NFKD", columna).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]+", "_", sin_tildes.lower()).strip("_")


def convertir(celda: str):
    """Convierte una celda del Markdown a numero, texto o None (vacio)."""
    s = celda.strip()
    if s == "":
        return None
    try:
        return int(s)
    except ValueError:
        pass
    try:
        return float(s)
    except ValueError:
        pass
    if re.fullmatch(r"-?\d+,\d+", s):  # coma decimal, por si aparece
        return float(s.replace(",", "."))
    return s


def parsear_md(texto: str):
    lineas = texto.splitlines()
    secciones = []
    actual = None

    for linea in lineas:
        m = re.match(r"^## (.+)$", linea)
        if m:
            actual = {"nombre": m.group(1).strip(), "parrafos": [], "campos": {}, "tabla": []}
            secciones.append(actual)
            continue
        if actual is None:
            continue
        if linea.startswith("|"):
            actual["tabla"].append(linea)
        elif linea.startswith("- **") and ":**" in linea:
            campo, valor = linea[4:].split(":**", 1)
            actual["campos"][campo.strip()] = valor.strip()
        elif linea.strip() and not linea.startswith("**") and not linea.startswith(">"):
            actual["parrafos"].append(linea.strip())
        elif linea.startswith("**") and linea.strip().endswith("**"):
            actual["campos"]["titulo"] = linea.strip().strip("*").strip()

    hojas = {}
    for sec in secciones:
        if not sec["tabla"]:
            continue
        filas_md = [f for f in sec["tabla"]]
        celdas = [[c.strip() for c in f.strip().strip("|").split("|")] for f in filas_md]
        if len(celdas) < 2:
            continue
        # separador: |---|
        if all(re.fullmatch(r":?-{2,}:?", c) for c in celdas[1]):
            columnas = celdas[0]
            filas = [[convertir(c) for c in fila] for fila in celdas[2:]]
        else:
            columnas = celdas[0]
            filas = [[convertir(c) for c in fila] for fila in celdas[1:]]

        slug = SLUGS.get(sec["nombre"])
        if not slug:
            slug = unicodedata.normalize("NFKD", sec["nombre"]).encode("ascii", "ignore").decode()
            slug = re.sub(r"[^a-z0-9]+", "-", slug.lower()).strip("-")

        hojas[slug] = {
            "hoja": sec["nombre"],
            "titulo": sec["campos"].get("titulo", ""),
            "graficos_sugeridos": sec["campos"].get("Gráficos sugeridos (paso 38)", ""),
            "fuente": sec["campos"].get("Fuente", ""),
            "nota": sec["campos"].get("Nota", ""),
            "columnas": columnas,
            "filas": filas,
        }

    datos = {
        "meta": {
            "titulo": "Datos del Censo Nacional 2022 (INDEC)",
            "archivo_origen": "TP 2/datos_censo_2022.md",
            "generado_desde": "Markdown (sin usar el Excel)",
            "hojas": len(hojas),
            "filas_de_datos": sum(
                len(h["filas"]) for h in hojas.values()
                if h["hoja"] not in ("Inicio", "Controles de consistencia")
            ),
            "fuente": "INDEC, Censo Nacional de Población, Hogares y Viviendas 2022. "
                      "Resultados definitivos. https://censo.gob.ar/index.php/datos_definitivos/",
        },
        "hojas": hojas,
    }
    return datos


def a_objetos(datos):
    """Convierte las filas (listas) en objetos con nombres de columna, para data.js."""
    hojas = {}
    for slug, hoja in datos["hojas"].items():
        claves = [clave_columna(c) for c in hoja["columnas"]]
        copia = dict(hoja)
        copia["filas"] = [dict(zip(claves, fila)) for fila in hoja["filas"]]
        hojas[slug] = copia
    return {"meta": datos["meta"], "hojas": hojas}


def main():
    texto = ENTRADA.read_text(encoding="utf-8")
    datos = parsear_md(texto)

    SALIDA.parent.mkdir(parents=True, exist_ok=True)
    SALIDA.write_text(json.dumps(datos, ensure_ascii=False, indent=2), encoding="utf-8")

    SALIDA_COPIA.parent.mkdir(parents=True, exist_ok=True)
    SALIDA_COPIA.write_text(json.dumps(datos, ensure_ascii=False, indent=2), encoding="utf-8")

    SALIDA_JS.parent.mkdir(parents=True, exist_ok=True)
    js = (
        "/* Datos del Censo 2022 (INDEC) generados desde datos_censo_2022.md. */\n"
        "window.CENSO = "
        + json.dumps(a_objetos(datos), ensure_ascii=False, indent=2)
        + ";\n"
    )
    SALIDA_JS.write_text(js, encoding="utf-8")

    print(f"OK: {SALIDA.name} ({SALIDA.stat().st_size} bytes)")
    print(f"OK: {SALIDA_COPIA.relative_to(REPO)} ({SALIDA_COPIA.stat().st_size} bytes)")
    print(f"OK: {SALIDA_JS.relative_to(REPO)} ({SALIDA_JS.stat().st_size} bytes)")
    print(f"Hojas: {datos['meta']['hojas']} | filas de datos: {datos['meta']['filas_de_datos']}")
    for slug, hoja in datos["hojas"].items():
        print(f"  {slug:22s} {len(hoja['filas']):3d} filas x {len(hoja['columnas'])} columnas")


if __name__ == "__main__":
    main()
