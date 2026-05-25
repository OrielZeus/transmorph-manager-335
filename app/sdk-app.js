(function () {
  var sdk = window.TransmorphSDK;
  var wh = window.TransmorphWowhead;
  var state = sdk.createState({
    profiles: window.TRANSMORPH_PROFILES,
    classes: window.TRANSMORPH_CLASSES,
    races: window.TRANSMORPH_RACES,
    slots: window.TRANSMORPH_SLOTS,
    sets: window.TRANSMORPH_SETS,
    items: window.TRANSMORPH_ITEMS
  });
  var activeProfileId = state.profiles[0].id;
  var tab = "sets";
  var selectedSlot = "";

  function byId(id) { return document.getElementById(id); }
  function profile() {
    for (var i = 0; i < state.profiles.length; i++) if (state.profiles[i].id === activeProfileId) return state.profiles[i];
    return state.profiles[0];
  }
  function classLabel(key) { return state.classes[key] ? state.classes[key].label : key; }
  function slotLabel(key) {
    for (var i = 0; i < state.slots.length; i++) if (state.slots[i].key === key) return state.slots[i].label;
    return key;
  }
  function esc(value) {
    return String(value || "").replace(/[&<>"']/g, function (ch) {
      return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch];
    });
  }

  function setupControls() {
    fillClass(byId("classSelect"), false);
    fillClass(byId("classFilter"), true);
    byId("slotFilter").innerHTML = '<option value="">Todos</option>';
    for (var i = 0; i < state.slots.length; i++) byId("slotFilter").options.add(new Option(state.slots[i].label, state.slots[i].key));
  }

  function fillClass(select, all) {
    select.innerHTML = all ? '<option value="">Todas</option>' : "";
    for (var key in state.classes) if (state.classes.hasOwnProperty(key)) select.options.add(new Option(state.classes[key].label, key));
  }

  function updateRaces() {
    var p = profile();
    var classDef = state.classes[p.className];
    var races = p.faction === "Horde" ? classDef.hordeRaces : classDef.allianceRaces;
    byId("raceSelect").innerHTML = "";
    for (var i = 0; i < races.length; i++) byId("raceSelect").options.add(new Option(races[i], races[i]));
    if (races.join("|").indexOf(p.race) < 0) p.race = races[0];
    byId("raceSelect").value = p.race;
  }

  function renderProfiles() {
    var list = byId("profileList");
    list.innerHTML = "";
    for (var i = 0; i < state.profiles.length; i++) {
      var p = state.profiles[i];
      var b = document.createElement("button");
      b.className = "profile-card" + (p.id === activeProfileId ? " active" : "");
      b.setAttribute("data-id", p.id);
      b.innerHTML = "<strong>" + esc(p.name) + "</strong><span>" + classLabel(p.className) + " - " + esc(p.race) + "</span>";
      b.onclick = function () { activeProfileId = this.getAttribute("data-id"); render(); };
      list.appendChild(b);
    }
  }

  function renderHeader() {
    var p = profile();
    byId("profileTitle").innerText = p.name;
    byId("profileName").value = p.name;
    byId("classSelect").value = p.className;
    byId("factionSelect").value = p.faction;
    updateRaces();
    byId("genderSelect").value = p.gender;
  }

  function renderLibrary() {
    byId("tabSets").className = "tab" + (tab === "sets" ? " active" : "");
    byId("tabItems").className = "tab" + (tab === "items" ? " active" : "");
    byId("slotFilter").style.visibility = tab === "items" ? "visible" : "hidden";
    var list = byId("libraryList");
    var p = profile();
    var q = byId("searchBox").value.toLowerCase();
    var cf = byId("classFilter").value;
    var sf = byId("slotFilter").value;
    list.innerHTML = "";

    if (tab === "sets") {
      for (var i = 0; i < state.sets.length; i++) {
        var set = state.sets[i];
        if (cf && set.className !== cf) continue;
        if (q && set.name.toLowerCase().indexOf(q) < 0) continue;
        var first = firstSetItem(set);
        var div = document.createElement("div");
        div.className = "entry" + (p.setId === set.id ? " active" : "");
        div.setAttribute("data-id", set.id);
        div.setAttribute("draggable", "true");
        div.innerHTML = '<div class="entry-icon" style="background-image:url(' + wh.iconUrl(first ? first.icon : "") + ')"></div><div><strong>' + esc(set.name) + '</strong><span>' + esc(set.source) + '</span><span>' + classLabel(set.className) + '</span></div>';
        div.onclick = function () { applySet(this.getAttribute("data-id")); };
        div.ondragstart = function (event) {
          event.dataTransfer.setData("text/transmorph-set", this.getAttribute("data-id"));
          event.dataTransfer.effectAllowed = "copy";
        };
        list.appendChild(div);
      }
    } else {
      for (var j = 0; j < state.items.length; j++) {
        var item = state.items[j];
        if (cf && item.className !== cf && item.className !== "ANY") continue;
        if (sf && item.slot !== sf) continue;
        if (q && item.name.toLowerCase().indexOf(q) < 0 && String(item.id).indexOf(q) < 0) continue;
        list.appendChild(itemEntry(item));
      }
    }
  }

  function itemEntry(item) {
    var div = document.createElement("div");
    div.className = "entry";
    div.setAttribute("data-id", item.id);
    div.setAttribute("draggable", "true");
    div.setAttribute("title", "Arrastra este objeto hacia un slot del equipo");
    div.innerHTML = '<div class="entry-icon" style="background-image:url(' + wh.iconUrl(item.icon) + ')"></div><div><strong class="q' + item.quality + '">' + esc(item.name) + '</strong><span>ID ' + item.id + ' - ' + slotLabel(item.slot) + '</span><span>' + classLabel(item.className) + '</span></div>';
    div.onclick = function () { equip(this.getAttribute("data-id")); };
    div.ondragstart = function (event) {
      event.dataTransfer.setData("text/transmorph-item", this.getAttribute("data-id"));
      event.dataTransfer.effectAllowed = "copy";
    };
    return div;
  }

  function firstSetItem(set) {
    for (var i = 0; i < state.slots.length; i++) {
      var item = sdk.findItem(state.items, set.slots[state.slots[i].key]);
      if (item) return item;
    }
    return null;
  }

  function renderSlots() {
    var p = profile();
    var list = byId("slotList");
    list.innerHTML = "";
    for (var i = 0; i < state.slots.length; i++) {
      var slot = state.slots[i];
      var item = sdk.findItem(state.items, p.slots[slot.key]);
      var row = document.createElement("div");
      row.className = "slot";
      row.setAttribute("data-slot", slot.key);
      row.setAttribute("title", "Haz clic para filtrar o suelta aqui un objeto");
      row.innerHTML = '<div class="slot-icon" style="background-image:url(' + wh.iconUrl(item ? item.icon : "") + ')"></div><div><div class="slot-name">' + esc(slot.label) + '</div><div class="slot-item">' + esc(item ? item.name : "Vacio") + '</div></div><button>x</button>';
      row.onclick = function () { selectedSlot = this.getAttribute("data-slot"); tab = "items"; byId("slotFilter").value = selectedSlot; renderLibrary(); };
      row.ondragover = function (event) {
        event.preventDefault();
        this.className = "slot drag-over";
      };
      row.ondragleave = function () {
        this.className = "slot";
      };
      row.ondrop = function (event) {
        event.preventDefault();
        this.className = "slot";
        dropOnSlot(this.getAttribute("data-slot"), event);
      };
      row.getElementsByTagName("button")[0].onclick = clearSlot(slot.key);
      list.appendChild(row);
    }
  }

  function clearSlot(key) {
    return function (event) {
      event.stopPropagation();
      profile().slots[key] = "";
      profile().setId = "";
      render();
    };
  }

  function renderViewer() {
    var p = profile();
    var set = sdk.findSet(state.sets, p.setId);
    byId("setName").innerText = set ? set.name : "Set personalizado";
    byId("setSource").innerText = set ? set.source : "Combinacion local";
    byId("wowheadLink").href = set && set.itemSetId ? wh.itemSetUrl(set.itemSetId) : wh.compareUrl(sdk.slotsToItemIds(p, state.slots));

    var equipped = {};
    for (var i = 0; i < state.slots.length; i++) {
      equipped[state.slots[i].key] = sdk.findItem(state.items, p.slots[state.slots[i].key]);
    }
    sdk.renderCharacterCanvas(byId("characterCanvas"), p, equipped);

    byId("codeBox").value = sdk.exportCode(p, state.slots);
    var messages = sdk.validateProfile(p, state.classes, state.slots, state.items);
    var html = "";
    for (var j = 0; j < messages.length; j++) html += '<div class="' + messages[j].type + '">- ' + esc(messages[j].text) + "</div>";
    byId("validationBox").innerHTML = html;
  }

  function applySet(id) {
    var p = profile();
    var set = sdk.findSet(state.sets, id);
    p.setId = set.id;
    p.className = set.className;
    p.slots = sdk.emptySlots(state.slots);
    for (var key in set.slots) if (set.slots.hasOwnProperty(key)) p.slots[key] = set.slots[key];
    render();
  }

  function equip(id) {
    var item = sdk.findItem(state.items, id);
    var p = profile();
    p.slots[selectedSlot || item.slot] = item.id;
    p.setId = "";
    render();
  }

  function equipToSlot(id, slotKey) {
    var item = sdk.findItem(state.items, id);
    if (!item) return;
    var p = profile();
    if (item.slot !== slotKey && !(slotKey === "main" && item.slot === "off") && !(slotKey === "off" && item.slot === "main")) {
      selectedSlot = item.slot;
      p.slots[item.slot] = item.id;
    } else {
      selectedSlot = slotKey;
      p.slots[slotKey] = item.id;
    }
    p.setId = "";
    render();
  }

  function dropOnSlot(slotKey, event) {
    var itemId = event.dataTransfer.getData("text/transmorph-item");
    var setId = event.dataTransfer.getData("text/transmorph-set");
    if (itemId) equipToSlot(itemId, slotKey);
    if (setId) applySet(setId);
  }

  function syncProfile() {
    var p = profile();
    p.name = byId("profileName").value || "Sin nombre";
    p.className = byId("classSelect").value;
    p.faction = byId("factionSelect").value;
    updateRaces();
    p.race = byId("raceSelect").value;
    p.gender = byId("genderSelect").value;
    render();
  }

  function newProfile() {
    var p = { id: "profile_" + Date.now(), name: "Nuevo personaje", className: "PALADIN", faction: "Alliance", race: "Human", gender: "Male", setId: "", slots: sdk.emptySlots(state.slots) };
    state.profiles.push(p);
    activeProfileId = p.id;
    render();
  }

  function duplicateProfile() {
    var p = JSON.parse(JSON.stringify(profile()));
    p.id = "profile_" + Date.now();
    p.name += " copia";
    state.profiles.push(p);
    activeProfileId = p.id;
    render();
  }

  function createSet() {
    var name = prompt("Nombre del set", profile().name + " custom");
    if (!name) return;
    var set = { id: "custom_" + Date.now(), className: profile().className, name: name, source: "Creado en Transmorph", itemSetId: "", slots: JSON.parse(JSON.stringify(profile().slots)) };
    state.sets.push(set);
    profile().setId = set.id;
    tab = "sets";
    render();
  }

  function render() {
    renderProfiles();
    renderHeader();
    renderLibrary();
    renderSlots();
    renderViewer();
  }

  function bind() {
    byId("tabSets").onclick = function () { tab = "sets"; renderLibrary(); };
    byId("tabItems").onclick = function () { tab = "items"; renderLibrary(); };
    byId("searchBox").onkeyup = renderLibrary;
    byId("classFilter").onchange = renderLibrary;
    byId("slotFilter").onchange = function () { selectedSlot = this.value; renderLibrary(); };
    byId("newProfileBtn").onclick = newProfile;
    byId("duplicateProfileBtn").onclick = duplicateProfile;
    byId("newSetBtn").onclick = createSet;
    byId("clearSetBtn").onclick = function () { profile().slots = sdk.emptySlots(state.slots); profile().setId = ""; render(); };
    byId("exportBtn").onclick = function () { byId("codeBox").select(); document.execCommand("copy"); };
    byId("importBtn").onclick = function () { if (!sdk.importCode(profile(), byId("codeBox").value, state.slots)) alert("Codigo invalido"); render(); };
    var ids = ["profileName", "classSelect", "factionSelect", "raceSelect", "genderSelect"];
    for (var i = 0; i < ids.length; i++) byId(ids[i]).onchange = syncProfile;
    window.onresize = renderViewer;

    byId("characterCanvas").ondragover = function (event) { event.preventDefault(); };
    byId("characterCanvas").ondrop = function (event) {
      event.preventDefault();
      var setId = event.dataTransfer.getData("text/transmorph-set");
      var itemId = event.dataTransfer.getData("text/transmorph-item");
      if (setId) applySet(setId);
      if (itemId) equip(itemId);
    };
  }

  setupControls();
  bind();
  render();
})();
