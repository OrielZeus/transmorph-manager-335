(function () {
  var projectRoot = "D:\\Firestorm\\Transmorph";
  var rows = [];
  var slots = [
    ["head", "Cabeza"],
    ["shoulder", "Hombros"],
    ["back", "Espalda"],
    ["chest", "Pecho"],
    ["shirt", "Camisa"],
    ["tabard", "Tabardo"],
    ["wrist", "Munecas"],
    ["hands", "Manos"],
    ["waist", "Cintura"],
    ["legs", "Piernas"],
    ["feet", "Pies"],
    ["main", "Arma principal"],
    ["off", "Offhand / Escudo"],
    ["ranged", "Distancia"]
  ];

  function byId(id) { return document.getElementById(id); }
  function fso() { return new ActiveXObject("Scripting.FileSystemObject"); }
  function shell() { return new ActiveXObject("WScript.Shell"); }

  function log(text) {
    var box = byId("logBox");
    box.value += "[" + new Date().toLocaleTimeString() + "] " + text + "\n";
    box.scrollTop = box.scrollHeight;
    byId("statusLine").innerText = text;
  }

  function readText(path) {
    var file = fso().OpenTextFile(path, 1, false, -2);
    var text = file.ReadAll();
    file.Close();
    return text;
  }

  function writeText(path, text) {
    var file = fso().OpenTextFile(path, 2, true, false);
    file.Write(text);
    file.Close();
  }

  function parseCsv(text) {
    var lines = text.replace(/\r/g, "").split("\n");
    if (!lines.length) return [];
    var header = splitCsvLine(lines[0]);
    var out = [];
    for (var i = 1; i < lines.length; i++) {
      if (!lines[i]) continue;
      var parts = splitCsvLine(lines[i]);
      var row = {};
      for (var h = 0; h < header.length; h++) row[header[h]] = parts[h] || "";
      normalizeRow(row);
      out.push(row);
    }
    return out;
  }

  function splitCsvLine(line) {
    var out = [], value = "", quoted = false;
    for (var i = 0; i < line.length; i++) {
      var ch = line.charAt(i);
      if (ch === '"' && quoted && line.charAt(i + 1) === '"') {
        value += '"';
        i++;
      } else if (ch === '"') {
        quoted = !quoted;
      } else if (ch === "," && !quoted) {
        out.push(value);
        value = "";
      } else {
        value += ch;
      }
    }
    out.push(value);
    return out;
  }

  function normalizeRow(row) {
    row.enabled = asBool(row.enabled);
    row.sourceItemId = row.sourceItemId || "";
    row.sourceName = row.sourceName || "";
    row.sourceUrl = row.sourceUrl || wowheadUrl(row.sourceItemId);
    row.visualItemId = row.visualItemId || "";
    row.visualName = row.visualName || "";
    row.visualUrl = row.visualUrl || wowheadUrl(row.visualItemId);
    row.slot = row.slot || "main";
    row.copyDisplayId = row.copyDisplayId === "" ? true : asBool(row.copyDisplayId);
    row.copyInventoryType = asBool(row.copyInventoryType);
    row.copySheath = asBool(row.copySheath);
    row.note = row.note || "";
  }

  function asBool(value) {
    value = String(value).toLowerCase();
    return value === "true" || value === "1" || value === "yes" || value === "on";
  }

  function toCsv() {
    var header = ["enabled", "sourceItemId", "sourceName", "sourceUrl", "visualItemId", "visualName", "visualUrl", "slot", "copyDisplayId", "copyInventoryType", "copySheath", "note"];
    var lines = [header.join(",")];
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i];
      lines.push([
        r.enabled,
        r.sourceItemId,
        csvEscape(r.sourceName),
        csvEscape(r.sourceUrl || wowheadUrl(r.sourceItemId)),
        r.visualItemId,
        csvEscape(r.visualName),
        csvEscape(r.visualUrl || wowheadUrl(r.visualItemId)),
        r.slot,
        r.copyDisplayId,
        r.copyInventoryType,
        r.copySheath,
        csvEscape(r.note)
      ].join(","));
    }
    return lines.join("\r\n");
  }

  function csvEscape(value) {
    value = String(value || "");
    if (value.indexOf(",") >= 0 || value.indexOf('"') >= 0 || value.indexOf("\n") >= 0) return '"' + value.replace(/"/g, '""') + '"';
    return value;
  }

  function loadCsv() {
    try {
      rows = parseCsv(readText(byId("csvPath").value));
      render();
      log("CSV cargado: " + rows.length + " fila(s).");
    } catch (error) {
      log("Error cargando CSV: " + error.message);
    }
  }

  function saveCsv() {
    try {
      syncFromInputs();
      backupCsv();
      writeText(byId("csvPath").value, toCsv());
      log("CSV guardado con backup.");
    } catch (error) {
      log("Error guardando CSV: " + error.message);
    }
  }

  function backupCsv() {
    var path = byId("csvPath").value;
    if (!fso().FileExists(path)) return;
    var stateDir = projectRoot + "\\install_state";
    var backupDir = stateDir + "\\csv_backups";
    if (!fso().FolderExists(stateDir)) fso().CreateFolder(stateDir);
    if (!fso().FolderExists(backupDir)) fso().CreateFolder(backupDir);
    fso().CopyFile(path, backupDir + "\\replacements_" + timestamp() + ".csv", true);
  }

  function render() {
    var body = byId("rows");
    body.innerHTML = "";
    for (var i = 0; i < rows.length; i++) body.appendChild(renderRow(rows[i], i));
  }

  function renderRow(row, index) {
    var tr = document.createElement("tr");
    tr.innerHTML =
      td(check("enabled", row.enabled, index)) +
      td(input("sourceItemId", row.sourceItemId, index)) +
      td(input("sourceName", row.sourceName, index)) +
      td(urlInput("sourceUrl", row.sourceUrl, index)) +
      td(input("visualItemId", row.visualItemId, index)) +
      td(input("visualName", row.visualName, index)) +
      td(urlInput("visualUrl", row.visualUrl, index)) +
      td(slotSelect("slot", row.slot, index)) +
      td(check("copyDisplayId", row.copyDisplayId, index)) +
      td(check("copyInventoryType", row.copyInventoryType, index)) +
      td(check("copySheath", row.copySheath, index)) +
      td(input("note", row.note, index)) +
      td('<button data-delete="' + index + '">x</button>');
    return tr;
  }

  function td(html) { return "<td>" + html + "</td>"; }
  function input(field, value, index) { return '<input data-index="' + index + '" data-field="' + field + '" value="' + esc(value) + '" />'; }
  function check(field, value, index) { return '<input type="checkbox" data-index="' + index + '" data-field="' + field + '"' + (value ? " checked" : "") + " />"; }
  function urlInput(field, value, index) {
    return '<div class="url-cell"><input data-index="' + index + '" data-field="' + field + '" value="' + esc(value) + '" /><button data-open-url="' + index + '" data-url-field="' + field + '">Ver</button></div>';
  }
  function slotSelect(field, value, index) {
    var html = '<select data-index="' + index + '" data-field="' + field + '">';
    for (var i = 0; i < slots.length; i++) html += '<option value="' + slots[i][0] + '"' + (slots[i][0] === value ? " selected" : "") + ">" + slots[i][1] + "</option>";
    return html + "</select>";
  }
  function esc(value) {
    return String(value || "").replace(/[&<>"']/g, function (ch) { return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]; });
  }

  function syncFromInputs() {
    var inputs = document.getElementsByTagName("input");
    for (var i = 0; i < inputs.length; i++) {
      var index = inputs[i].getAttribute("data-index");
      var field = inputs[i].getAttribute("data-field");
      if (index === null || !field) continue;
      rows[index][field] = inputs[i].type === "checkbox" ? inputs[i].checked : inputs[i].value;
    }
    var selects = document.getElementsByTagName("select");
    for (var s = 0; s < selects.length; s++) {
      var selectIndex = selects[s].getAttribute("data-index");
      var selectField = selects[s].getAttribute("data-field");
      if (selectIndex === null || !selectField) continue;
      rows[selectIndex][selectField] = selects[s].value;
    }
  }

  function addRow(row) {
    rows.push(row);
    render();
    log("Fila agregada.");
  }

  function runAction(action, clearCache) {
    saveCsv();
    var command = 'powershell -ExecutionPolicy Bypass -File "' + projectRoot + '\\tools\\Update-Transmorph.ps1" -Action ' + action +
      ' -WowPath "' + byId("wowPath").value + '" -ReplacementsCsv "' + byId("csvPath").value + '"';
    if (clearCache) command += " -ClearCache";
    log("Ejecutando: " + action + "...");
    var exitCode = shell().Run(command, 0, true);
    if (exitCode === 0) log("Accion completada: " + action);
    else log("La accion termino con error: " + action + " (codigo " + exitCode + ")");
  }

  function browseWow() {
    try {
      var folder = new ActiveXObject("Shell.Application").BrowseForFolder(0, "Selecciona la carpeta de WoW", 0, "D:\\Firestorm");
      if (folder) byId("wowPath").value = folder.Self.Path;
    } catch (error) {
      log("No se pudo abrir selector: " + error.message);
    }
  }

  function wowheadUrl(id) {
    id = String(id || "").replace(/\D/g, "");
    return id ? "https://www.wowhead.com/wotlk/item=" + id : "";
  }

  function timestamp() {
    var d = new Date();
    function pad(v) { return v < 10 ? "0" + v : String(v); }
    return d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + "_" + pad(d.getHours()) + pad(d.getMinutes()) + pad(d.getSeconds());
  }

  function openUrl(url) { if (url) shell().Run('"' + url + '"', 1, false); }

  function fillSlotSelect(select) {
    select.innerHTML = "";
    for (var i = 0; i < slots.length; i++) {
      var option = document.createElement("option");
      option.value = slots[i][0];
      option.innerText = slots[i][1];
      select.appendChild(option);
    }
    select.value = "main";
  }

  function bind() {
    byId("browseWowBtn").onclick = browseWow;
    byId("loadCsvBtn").onclick = loadCsv;
    byId("saveCsvBtn").onclick = saveCsv;
    byId("buildBtn").onclick = function () { runAction("build", false); };
    byId("updateBtn").onclick = function () { runAction("update", true); };
    byId("cacheBtn").onclick = function () { runAction("install", true); };
    byId("rollbackBtn").onclick = function () { runAction("rollback", true); };
    byId("disableBtn").onclick = function () { runAction("disable", true); };
    byId("statusBtn").onclick = function () { runAction("status", false); };
    byId("enableAllBtn").onclick = function () { for (var i = 0; i < rows.length; i++) rows[i].enabled = true; render(); };
    byId("disableAllBtn").onclick = function () { for (var i = 0; i < rows.length; i++) rows[i].enabled = false; render(); };
    byId("openBackupBtn").onclick = function () { shell().Run('explorer "' + projectRoot + '\\install_state\\csv_backups"', 1, false); };
    byId("addRowBtn").onclick = function () {
      addRow({
        enabled: true,
        sourceItemId: byId("newSource").value,
        sourceName: byId("newSourceName").value,
        sourceUrl: wowheadUrl(byId("newSource").value),
        visualItemId: byId("newVisual").value,
        visualName: byId("newVisualName").value,
        visualUrl: wowheadUrl(byId("newVisual").value),
        slot: byId("newSlot").value,
        copyDisplayId: true,
        copyInventoryType: false,
        copySheath: false,
        note: byId("newNote").value
      });
    };
    byId("swapExampleBtn").onclick = function () {
      rows = [
        { enabled: true, sourceItemId: "10797", sourceName: "Sopla Fuego", sourceUrl: wowheadUrl("10797"), visualItemId: "12535", visualName: "Regla de Forja Maldita", visualUrl: wowheadUrl("12535"), slot: "main", copyDisplayId: true, copyInventoryType: false, copySheath: false, note: "Sopla Fuego usa display de Regla de forja maldita" },
        { enabled: true, sourceItemId: "12535", sourceName: "Regla de Forja Maldita", sourceUrl: wowheadUrl("12535"), visualItemId: "10797", visualName: "Sopla Fuego", visualUrl: wowheadUrl("10797"), slot: "main", copyDisplayId: true, copyInventoryType: false, copySheath: false, note: "Regla de forja maldita usa display de Sopla Fuego" }
      ];
      render();
      log("Ejemplo swap cargado.");
    };
    byId("frostExampleBtn").onclick = function () {
      rows = [
        { enabled: true, sourceItemId: "10797", sourceName: "Sopla Fuego", sourceUrl: wowheadUrl("10797"), visualItemId: "36942", visualName: "Frostmourne", visualUrl: wowheadUrl("36942"), slot: "main", copyDisplayId: true, copyInventoryType: false, copySheath: false, note: "Sopla Fuego usa visual grafico de Frostmourne" },
        { enabled: true, sourceItemId: "12535", sourceName: "Regla de Forja Maldita", sourceUrl: wowheadUrl("12535"), visualItemId: "36942", visualName: "Frostmourne", visualUrl: wowheadUrl("36942"), slot: "main", copyDisplayId: true, copyInventoryType: false, copySheath: false, note: "Regla de forja maldita usa visual grafico de Frostmourne" }
      ];
      render();
      log("Ejemplo Frostmourne cargado.");
    };
    byId("rows").onclick = function (event) {
      var index = event.target.getAttribute("data-delete");
      if (index !== null) {
        rows.splice(index, 1);
        render();
        log("Fila eliminada.");
        return;
      }
      var urlIndex = event.target.getAttribute("data-open-url");
      var urlField = event.target.getAttribute("data-url-field");
      if (urlIndex !== null && urlField) {
        syncFromInputs();
        openUrl(rows[urlIndex][urlField]);
      }
    };
  }

  fillSlotSelect(byId("newSlot"));
  bind();
  loadCsv();
})();
