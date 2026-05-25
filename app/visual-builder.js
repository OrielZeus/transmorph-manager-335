(function () {
  var rows = [];

  function byId(id) { return document.getElementById(id); }

  function defaultRows() {
    return [{
      enabled: true,
      sourceItemId: "10797",
      visualItemId: "36942",
      slot: "main",
      copyDisplayId: true,
      copyInventoryType: true,
      copySheath: true,
      note: "Sopla Fuego se ve como Frostmourne"
    }];
  }

  function addRow(row) {
    rows.push(row);
    render();
  }

  function render() {
    var body = byId("rows");
    body.innerHTML = "";
    for (var i = 0; i < rows.length; i++) {
      body.appendChild(renderRow(rows[i], i));
    }
    byId("csvOutput").value = toCsv(rows);
  }

  function renderRow(row, index) {
    var tr = document.createElement("tr");
    tr.innerHTML =
      cell(checkbox("enabled", row.enabled, index)) +
      cell(input("sourceItemId", row.sourceItemId, index)) +
      cell(input("visualItemId", row.visualItemId, index)) +
      cell(input("slot", row.slot, index)) +
      cell(checkbox("copyDisplayId", row.copyDisplayId, index)) +
      cell(checkbox("copyInventoryType", row.copyInventoryType, index)) +
      cell(checkbox("copySheath", row.copySheath, index)) +
      cell(input("note", row.note, index));
    return tr;
  }

  function cell(html) {
    return "<td>" + html + "</td>";
  }

  function input(field, value, index) {
    return '<input data-index="' + index + '" data-field="' + field + '" value="' + esc(value) + '" />';
  }

  function checkbox(field, value, index) {
    return '<input type="checkbox" data-index="' + index + '" data-field="' + field + '"' + (value ? " checked" : "") + " />";
  }

  function syncFromTable(event) {
    var target = event.target;
    var index = target.getAttribute("data-index");
    var field = target.getAttribute("data-field");
    if (index === null || !field) return;
    if (target.type === "checkbox") rows[index][field] = target.checked;
    else rows[index][field] = target.value;
    byId("csvOutput").value = toCsv(rows);
  }

  function toCsv(items) {
    var header = "enabled,sourceItemId,visualItemId,slot,copyDisplayId,copyInventoryType,copySheath,note";
    var lines = [header];
    for (var i = 0; i < items.length; i++) {
      var row = items[i];
      lines.push([
        row.enabled,
        row.sourceItemId,
        row.visualItemId,
        row.slot,
        row.copyDisplayId,
        row.copyInventoryType,
        row.copySheath,
        csvEscape(row.note)
      ].join(","));
    }
    return lines.join("\n");
  }

  function csvEscape(value) {
    value = String(value || "");
    if (value.indexOf(",") >= 0 || value.indexOf('"') >= 0 || value.indexOf("\n") >= 0) {
      return '"' + value.replace(/"/g, '""') + '"';
    }
    return value;
  }

  function esc(value) {
    return String(value || "").replace(/[&<>"']/g, function (ch) {
      return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch];
    });
  }

  function bind() {
    byId("rows").onchange = syncFromTable;
    byId("rows").onkeyup = syncFromTable;
    byId("loadDefaultBtn").onclick = function () { rows = defaultRows(); render(); };
    byId("addFrostBtn").onclick = function () { addRow(defaultRows()[0]); };
    byId("clearBtn").onclick = function () { rows = []; render(); };
    byId("enableAllBtn").onclick = function () { for (var i = 0; i < rows.length; i++) rows[i].enabled = true; render(); };
    byId("disableAllBtn").onclick = function () { for (var i = 0; i < rows.length; i++) rows[i].enabled = false; render(); };
    byId("addRowBtn").onclick = function () {
      addRow({
        enabled: true,
        sourceItemId: byId("sourceItemId").value,
        visualItemId: byId("visualItemId").value,
        slot: byId("slot").value,
        copyDisplayId: true,
        copyInventoryType: true,
        copySheath: true,
        note: byId("note").value
      });
    };
    byId("exportCsvBtn").onclick = function () {
      byId("csvOutput").select();
      document.execCommand("copy");
    };
  }

  rows = defaultRows();
  bind();
  render();
})();
