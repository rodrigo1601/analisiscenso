/* Tablas de datos ordenables, buscables y exportables a CSV. */
(function () {
  "use strict";

  function esc(value) {
    return String(value === null || value === undefined ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function compare(a, b) {
    if (a === b) return 0;
    if (a === null || a === undefined) return 1;
    if (b === null || b === undefined) return -1;
    if (typeof a === "number" && typeof b === "number") return a - b;
    return String(a).localeCompare(String(b), "es", { numeric: true, sensitivity: "base" });
  }

  function csvCell(value) {
    if (value === null || value === undefined) return "";
    var text = String(value);
    if (/[;"\n\r]/.test(text)) return '"' + text.replace(/"/g, '""') + '"';
    return text;
  }

  function downloadCsv(name, columns, rows) {
    var head = columns.map(function (c) { return csvCell(c.label); }).join(";");
    var body = rows.map(function (row) {
      return columns.map(function (c) {
        var raw = c.csv ? c.csv(row) : (c.value ? c.value(row) : row[c.key]);
        return csvCell(raw);
      }).join(";");
    }).join("\r\n");
    var blob = new Blob(["\ufeff" + head + "\r\n" + body + "\r\n"], {
      type: "text/csv;charset=utf-8"
    });
    var url = URL.createObjectURL(blob);
    var link = document.createElement("a");
    link.href = url;
    link.download = name + ".csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
  }

  function create(container, spec) {
    if (!container) return null;
    var columns = spec.columns || [];
    var rows = (spec.rows || []).slice();
    var searchable = spec.search !== false && rows.length > 6;
    var sortable = spec.sortable !== false;
    var state = { query: "", sort: spec.sortIndex !== undefined ? spec.sortIndex : -1, dir: spec.sortDir || "asc" };

    container.innerHTML = "";

    var tools = document.createElement("div");
    tools.className = "table-tools";

    var search = null;
    if (searchable) {
      search = document.createElement("input");
      search.type = "search";
      search.className = "table-search";
      search.placeholder = "Buscar…";
      search.setAttribute("aria-label", "Buscar en la tabla");
      tools.appendChild(search);
    } else {
      tools.appendChild(document.createElement("span"));
    }

    var csvBtn = document.createElement("button");
    csvBtn.type = "button";
    csvBtn.className = "table-csv";
    csvBtn.textContent = "Descargar CSV";
    tools.appendChild(csvBtn);

    var scroll = document.createElement("div");
    scroll.className = "table-scroll";

    var table = document.createElement("table");
    var thead = document.createElement("thead");
    var headRow = document.createElement("tr");
    var tbody = document.createElement("tbody");

    columns.forEach(function (col, index) {
      var th = document.createElement("th");
      if (col.num) th.className = "num";
      if (sortable) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.innerHTML = esc(col.label) + '<span class="sort-ind" aria-hidden="true"></span>';
        btn.addEventListener("click", function () {
          if (state.sort === index) {
            state.dir = state.dir === "asc" ? "desc" : "asc";
          } else {
            state.sort = index;
            state.dir = col.num ? "desc" : "asc";
          }
          render();
        });
        th.appendChild(btn);
      } else {
        th.textContent = col.label;
      }
      headRow.appendChild(th);
    });

    thead.appendChild(headRow);
    table.appendChild(thead);
    table.appendChild(tbody);
    scroll.appendChild(table);

    var caption = document.createElement("p");
    caption.className = "table-caption";
    caption.textContent = spec.caption || "";

    container.appendChild(tools);
    container.appendChild(scroll);
    if (spec.caption) container.appendChild(caption);

    function display(row, col) {
      if (col.render) return col.render(row);
      if (col.format) return esc(col.format(row));
      var value = col.value ? col.value(row) : row[col.key];
      return esc(value);
    }

    function searchText(row) {
      return columns.map(function (col) {
        var value = col.value ? col.value(row) : row[col.key];
        return value === null || value === undefined ? "" : String(value);
      }).join(" ").toLowerCase();
    }

    function currentRows() {
      var filtered = rows;
      if (state.query) {
        var q = state.query.toLowerCase().trim();
        filtered = rows.filter(function (row) { return searchText(row).indexOf(q) !== -1; });
      }
      if (state.sort >= 0 && columns[state.sort]) {
        var col = columns[state.sort];
        var sorted = filtered.slice();
        sorted.sort(function (a, b) {
          var av = col.value ? col.value(a) : a[col.key];
          var bv = col.value ? col.value(b) : b[col.key];
          return compare(av, bv) * (state.dir === "asc" ? 1 : -1);
        });
        return sorted;
      }
      return filtered;
    }

    function render() {
      var data = currentRows();
      tbody.innerHTML = "";

      if (!data.length) {
        var tr = document.createElement("tr");
        var td = document.createElement("td");
        td.colSpan = columns.length;
        td.className = "table-empty";
        td.textContent = "No hay filas que coincidan con la búsqueda.";
        tr.appendChild(td);
        tbody.appendChild(tr);
      } else {
        data.forEach(function (row) {
          var tr = document.createElement("tr");
          columns.forEach(function (col, index) {
            var td = document.createElement("td");
            if (col.num) td.className = "num";
            if (col.render) {
              td.innerHTML = col.render(row);
            } else {
              td.innerHTML = display(row, col);
            }
            tr.appendChild(td);
          });
          tbody.appendChild(tr);
        });
      }

      Array.prototype.forEach.call(headRow.children, function (th, index) {
        var ind = th.querySelector(".sort-ind");
        if (!ind) return;
        ind.textContent = state.sort === index ? (state.dir === "asc" ? "\u25b2" : "\u25bc") : "";
        th.setAttribute("aria-sort", state.sort === index ? (state.dir === "asc" ? "ascending" : "descending") : "none");
      });
    }

    if (search) {
      search.addEventListener("input", function () {
        state.query = search.value;
        render();
      });
    }

    csvBtn.addEventListener("click", function () {
      downloadCsv(spec.csvName || "datos-censo-2022", columns, currentRows());
    });

    render();
    return { render: render, rows: rows };
  }

  window.Tables = { create: create, downloadCsv: downloadCsv };
})();
