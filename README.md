# Censo 2022 · Argentina en datos

Informe interactivo sobre los resultados definitivos del **Censo Nacional de Población, Hogares y Viviendas 2022** (INDEC), con foco en la Argentina y en la provincia de Catamarca.

Sitio estático de una sola página, sin framework ni paso de compilación. Se puede abrir directamente con `index.html` o publicar en cualquier hosting estático (Vercel, Netlify, GitHub Pages).

## Contenido

- **00 Portada** — cifras clave del país y participación de Catamarca.
- **01 El país en números** — indicadores, brechas provinciales y tabla completa.
- **02 Argentina en el tiempo** — serie de censos 1869–2022 y envejecimiento de la población.
- **03 Territorio y provincias** — ranking de las 24 jurisdicciones y relación densidad–internet.
- **04 Hogares y energía** — combustibles para cocinar, mapa de calor de servicios y perfil Catamarca vs. país.
- **05 Personas** — pirámide de población, cobertura de salud, sexo registrado y recorrido educativo.
- **06 Catamarca en foco** — los 16 departamentos, población y crecimiento.
- **07 Metodología y fuentes** — definiciones, controles de consistencia, limitaciones y descargas.

## Estructura

```
analisiscenso/
├── index.html
├── favicon.svg
├── vercel.json
├── assets/
│   ├── css/styles.css
│   ├── css/fonts.css          # @font-face local (sin CDN)
│   ├── fonts/                 # IBM Plex Sans y Plex Serif en woff2
│   ├── data/datos_censo_2022.json
│   └── js/
│       ├── data.js            # datos tipados (window.CENSO)
│       ├── format.js          # números en es-AR
│       ├── tables.js          # tablas ordenables + CSV
│       ├── charts.js          # configuración base de Chart.js
│       ├── metrics.js         # indicadores derivados
│       ├── render-base.js     # utilidades de gráficos
│       ├── render-charts.js   # portada, historia, ranking, dispersión
│       ├── render-house.js    # hogares, personas y departamentos
│       ├── render-tables.js   # tablas de cada sección
│       └── site.js            # interacciones y navegación
├── tools/md_a_json.py         # generador Markdown → JSON
└── vendor/chart.umd.min.js    # Chart.js 4.4.7 (local, sin CDN)
```

## Datos

La fuente es `../datos_censo_2022.md`, volcado del Excel oficial. El script `tools/md_a_json.py` genera `../datos_censo_2022.json`, que se copia a `assets/data/` para la descarga pública y se convierte en `assets/js/data.js` para el sitio. El Excel no se usa en tiempo de ejecución.

Para regenerar los datos:

```bash
python tools/md_a_json.py
```

## Desarrollo local

Abrir `index.html` en el navegador alcanza. Para probar rutas y descargas como en producción:

```bash
python -m http.server 8000
```

Luego visitar <http://localhost:8000>.

## Publicación en Vercel

1. Subir el repositorio a GitHub (`rodrigo1601/analisiscenso`).
2. En Vercel, **Add New → Project** e importar el repositorio.
3. Framework preset: **Other**. Build command: vacío. Output directory: `.`.
4. Deploy.

## Créditos

- Datos: INDEC, Censo Nacional de Población, Hogares y Viviendas 2022. Resultados definitivos.
- Serie histórica: Dirección General de Estadística y Censos de Entre Ríos.
- Gráficos: Chart.js 4.4.7 (MIT), incluido localmente.
- Tipografías: IBM Plex Serif e IBM Plex Sans, incluidas localmente en `assets/fonts/`.

Trabajo Práctico N.º 2 · IA Generativa · Nodo Tecnológico.
