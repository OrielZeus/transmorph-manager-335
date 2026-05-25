(function () {
  var state = {
    profiles: clone(window.TRANSMORPH_PROFILES || []),
    classes: window.TRANSMORPH_CLASSES || {},
    races: window.TRANSMORPH_RACES || {},
    slots: window.TRANSMORPH_SLOTS || [],
    sets: clone(window.TRANSMORPH_SETS || []),
    items: clone(window.TRANSMORPH_ITEMS || []),
    activeProfileId: "",
    tab: "sets",
    selectedSlot: ""
  };

  function byId(id) { return document.getElementById(id); }
  function clone(value) { return JSON.parse(JSON.stringify(value)); }
  function iconUrl(icon) { return icon ? "https://wow.zamimg.com/images/wow/icons/large/" + icon + ".jpg" : ""; }
  function itemUrl(id) { return id ? "https://www.wowhead.com/wotlk/item=" + id : "#"; }
  function setUrl(id) { return id ? "https://www.wowhead.com/wotlk/item-set=" + id : "https://www.wowhead.com/wotlk/database"; }

  function currentProfile() {
    for (var i = 0; i < state.profiles.length; i++) {
      if (state.profiles[i].id === state.activeProfileId) return state.profiles[i];
    }
    return state.profiles[0] || null;
  }

  function findItem(id) {
    id = String(id || "");
    for (var i = 0; i < state.items.length; i++) {
      if (String(state.items[i].id) === id) return state.items[i];
    }
    return null;
  }

  function findSet(id) {
    for (var i = 0; i < state.sets.length; i++) {
      if (state.sets[i].id === id) return state.sets[i];
    }
    return null;
  }

  function setupStaticControls() {
    fillClassSelect(byId("classSelect"), false);
    fillClassSelect(byId("classFilter"), true);
    var slotFilter = byId("slotFilter");
    slotFilter.innerHTML = '<option value="">Todos</option>';
    for (var i = 0; i < state.slots.length; i++) {
      slotFilter.options.add(new Option(state.slots[i].label, state.slots[i].key));
    }
  }

  function fillClassSelect(select, includeAll) {
    select.innerHTML = includeAll ? '<option value="">Todas</option>' : "";
    for (var key in state.classes) {
      if (state.classes.hasOwnProperty(key)) {
        select.options.add(new Option(state.classes[key].label, key));
      }
    }
  }

  function validRacesFor(profile) {
    var classDef = state.classes[profile.className] || state.classes.PALADIN;
    return profile.faction === "Horde" ? classDef.hordeRaces : classDef.allianceRaces;
  }

  function updateRaceSelect() {
    var profile = currentProfile();
    var raceSelect = byId("raceSelect");
    var races = validRacesFor(profile);
    raceSelect.innerHTML = "";
    for (var i = 0; i < races.length; i++) raceSelect.options.add(new Option(races[i], races[i]));
    if (indexOf(races, profile.race) < 0) profile.race = races[0] || "";
    raceSelect.value = profile.race;
  }

  function renderProfiles() {
    var list = byId("profileList");
    list.innerHTML = "";
    for (var i = 0; i < state.profiles.length; i++) {
      var p = state.profiles[i];
      var btn = document.createElement("button");
      btn.className = "profile-card" + (p.id === state.activeProfileId ? " active" : "");
      btn.setAttribute("data-id", p.id);
      btn.innerHTML = "<strong>" + esc(p.name) + "</strong><span>" + classLabel(p.className) + " - " + esc(p.race) + " - " + esc(p.gender) + "</span>";
      btn.onclick = function () {
        state.activeProfileId = this.getAttribute("data-id");
        renderAll();
      };
      list.appendChild(btn);
    }
  }

  function renderProfileHeader() {
    var p = currentProfile();
    byId("profileTitle").innerText = p.name;
    byId("profileName").value = p.name;
    byId("classSelect").value = p.className;
    byId("factionSelect").value = p.faction;
    updateRaceSelect();
    byId("genderSelect").value = p.gender;
  }

  function renderLibrary() {
    var list = byId("libraryList");
    var p = currentProfile();
    var classFilter = byId("classFilter").value;
    var slotFilter = byId("slotFilter").value;
    var search = String(byId("searchBox").value || "").toLowerCase();
    list.innerHTML = "";

    if (state.tab === "sets") {
      for (var i = 0; i < state.sets.length; i++) {
        var set = state.sets[i];
        if (classFilter && set.className !== classFilter) continue;
        if (search && set.name.toLowerCase().indexOf(search) < 0) continue;
        list.appendChild(setEntry(set, p.setId === set.id));
      }
    } else {
      for (var j = 0; j < state.items.length; j++) {
        var item = state.items[j];
        if (classFilter && item.className !== classFilter && item.className !== "ANY") continue;
        if (slotFilter && item.slot !== slotFilter) continue;
        if (search && item.name.toLowerCase().indexOf(search) < 0 && String(item.id).indexOf(search) < 0) continue;
        list.appendChild(itemEntry(item));
      }
    }
  }

  function setEntry(set, active) {
    var firstItem = firstItemInSet(set);
    var div = document.createElement("div");
    div.className = "entry" + (active ? " active" : "");
    div.setAttribute("data-set-id", set.id);
    div.innerHTML = '<div class="entry-icon" style="background-image:url(' + iconUrl(firstItem ? firstItem.icon : "") + ')"></div>' +
      '<div><strong>' + esc(set.name) + '</strong><span>' + esc(set.source) + '</span><span>' + classLabel(set.className) + '</span></div>';
    div.onclick = function () { applySet(this.getAttribute("data-set-id")); };
    return div;
  }

  function itemEntry(item) {
    var div = document.createElement("div");
    div.className = "entry";
    div.setAttribute("data-item-id", item.id);
    div.innerHTML = '<div class="entry-icon" style="background-image:url(' + iconUrl(item.icon) + ')"></div>' +
      '<div><strong class="q' + item.quality + '">' + esc(item.name) + '</strong><span>ID ' + item.id + ' - ' + slotLabel(item.slot) + '</span><span>' + classLabel(item.className) + '</span></div>';
    div.onclick = function () { equipItem(this.getAttribute("data-item-id")); };
    return div;
  }

  function renderSlots() {
    var p = currentProfile();
    var list = byId("slotList");
    list.innerHTML = "";
    for (var i = 0; i < state.slots.length; i++) {
      var slot = state.slots[i];
      var item = findItem(p.slots[slot.key]);
      var row = document.createElement("div");
      row.className = "slot";
      row.setAttribute("data-slot", slot.key);
      row.innerHTML =
        '<div class="slot-icon" style="background-image:url(' + iconUrl(item ? item.icon : "") + ')"></div>' +
        '<div><div class="slot-name">' + slot.label + '</div><div class="slot-item">' + esc(item ? item.name : "Vacio") + '</div></div>' +
        '<button title="Quitar">x</button>';
      row.onclick = function () {
        state.selectedSlot = this.getAttribute("data-slot");
        byId("slotFilter").value = state.selectedSlot;
        state.tab = "items";
        updateTabs();
        renderLibrary();
      };
      row.getElementsByTagName("button")[0].onclick = removeSlotHandler(slot.key);
      list.appendChild(row);
    }
  }

  function removeSlotHandler(slotKey) {
    return function (event) {
      if (event && event.cancelBubble !== undefined) event.cancelBubble = true;
      var p = currentProfile();
      p.slots[slotKey] = "";
      p.setId = "";
      renderAll();
    };
  }

  function renderViewer() {
    var p = currentProfile();
    var set = findSet(p.setId);
    byId("setName").innerText = set ? set.name : "Set personalizado";
    byId("setSource").innerText = set ? set.source : "Creado manualmente";
    byId("modelRace").innerText = p.race + " " + classLabel(p.className);

    var wowheadLink = byId("wowheadLink");
    wowheadLink.href = set ? setUrl(set.itemSetId) : compareUrl(p);

    var frame = byId("wowheadFrame");
    frame.src = compareUrl(p);
    byId("codeBox").value = exportCode(p);
    renderValidation();
  }

  function firstItemInSet(set) {
    for (var i = 0; i < state.slots.length; i++) {
      var id = set.slots[state.slots[i].key];
      var item = findItem(id);
      if (item) return item;
    }
    return null;
  }

  function compareUrl(profile) {
    var ids = [];
    for (var i = 0; i < state.slots.length; i++) {
      var id = profile.slots[state.slots[i].key];
      if (id) ids.push(id);
    }
    if (!ids.length) return "about:blank";
    return "https://www.wowhead.com/wotlk/compare?items=" + ids.join(":");
  }

  function applySet(setId) {
    var p = currentProfile();
    var set = findSet(setId);
    if (!set) return;
    p.setId = set.id;
    p.className = set.className;
    p.slots = emptySlots();
    for (var key in set.slots) {
      if (set.slots.hasOwnProperty(key)) p.slots[key] = set.slots[key];
    }
    renderAll();
  }

  function equipItem(itemId) {
    var p = currentProfile();
    var item = findItem(itemId);
    if (!item) return;
    var slot = state.selectedSlot || item.slot;
    if (slot !== item.slot && item.slot !== "main") slot = item.slot;
    p.slots[slot] = item.id;
    p.setId = "";
    renderAll();
  }

  function syncHeaderToProfile() {
    var p = currentProfile();
    p.name = byId("profileName").value || "Sin nombre";
    p.className = byId("classSelect").value;
    p.faction = byId("factionSelect").value;
    updateRaceSelect();
    p.race = byId("raceSelect").value;
    p.gender = byId("genderSelect").value;
    renderProfiles();
    renderViewer();
    renderLibrary();
  }

  function exportCode(p) {
    var values = ["TM2", p.name, p.className, p.faction, p.race, p.gender];
    for (var i = 0; i < state.slots.length; i++) values.push(p.slots[state.slots[i].key] || "");
    return values.join(":");
  }

  function importCode(code) {
    var parts = String(code || "").split(":");
    if (parts[0] !== "TM2" || parts.length < 6 + state.slots.length) {
      alert("Codigo invalido. Debe iniciar con TM2.");
      return;
    }
    var p = currentProfile();
    p.name = parts[1] || p.name;
    p.className = parts[2] || "PALADIN";
    p.faction = parts[3] || "Alliance";
    p.race = parts[4] || "Human";
    p.gender = parts[5] || "Male";
    p.setId = "";
    p.slots = emptySlots();
    for (var i = 0; i < state.slots.length; i++) p.slots[state.slots[i].key] = parts[6 + i] || "";
    renderAll();
  }

  function createSetFromProfile() {
    var p = currentProfile();
    var name = prompt("Nombre del nuevo set", p.name + " custom");
    if (!name) return;
    var id = "custom_" + new Date().getTime();
    state.sets.push({
      id: id,
      className: p.className,
      name: name,
      source: "Set creado en Transmorph",
      itemSetId: "",
      slots: clone(p.slots)
    });
    p.setId = id;
    state.tab = "sets";
    updateTabs();
    renderAll();
  }

  function clearSet() {
    var p = currentProfile();
    p.setId = "";
    p.slots = emptySlots();
    renderAll();
  }

  function newProfile() {
    var id = "profile_" + new Date().getTime();
    state.profiles.push({
      id: id,
      name: "Nuevo personaje",
      className: "PALADIN",
      faction: "Alliance",
      race: "Human",
      gender: "Male",
      setId: "",
      slots: emptySlots()
    });
    state.activeProfileId = id;
    renderAll();
  }

  function duplicateProfile() {
    var p = clone(currentProfile());
    p.id = "profile_" + new Date().getTime();
    p.name = p.name + " copia";
    state.profiles.push(p);
    state.activeProfileId = p.id;
    renderAll();
  }

  function emptySlots() {
    var slots = {};
    for (var i = 0; i < state.slots.length; i++) slots[state.slots[i].key] = "";
    return slots;
  }

  function validateProfile(p) {
    var messages = [];
    var classDef = state.classes[p.className];
    var races = validRacesFor(p);
    if (!classDef) messages.push({ type: "bad", text: "Clase no reconocida." });
    if (indexOf(races, p.race) < 0) messages.push({ type: "bad", text: "Raza no valida para clase/faccion." });

    var main = findItem(p.slots.main);
    var off = findItem(p.slots.off);
    if (main && main.weaponType && indexOf(classDef.weapons, main.weaponType) < 0) {
      messages.push({ type: "bad", text: "Arma principal no permitida para " + classLabel(p.className) + "." });
    }
    if (off && off.weaponType && indexOf(classDef.weapons, off.weaponType) < 0) {
      messages.push({ type: "bad", text: "Offhand no permitido para " + classLabel(p.className) + "." });
    }
    if (main && main.weaponType && main.weaponType.indexOf("2H_") === 0 && off) {
      messages.push({ type: "bad", text: "Arma de dos manos no puede usarse con offhand." });
    }
    if (!messages.length) messages.push({ type: "ok", text: "Perfil valido en modo realista basico." });
    return messages;
  }

  function renderValidation() {
    var messages = validateProfile(currentProfile());
    var html = "";
    for (var i = 0; i < messages.length; i++) html += '<div class="' + messages[i].type + '">- ' + esc(messages[i].text) + "</div>";
    byId("validationBox").innerHTML = html;
  }

  function updateTabs() {
    byId("tabSets").className = "tab" + (state.tab === "sets" ? " active" : "");
    byId("tabItems").className = "tab" + (state.tab === "items" ? " active" : "");
    byId("slotFilter").style.visibility = state.tab === "items" ? "visible" : "hidden";
  }

  function browseWowFolder() {
    try {
      var shell = new ActiveXObject("Shell.Application");
      var folder = shell.BrowseForFolder(0, "Selecciona la carpeta donde esta Wow.exe", 0, "D:\\Firestorm");
      if (folder) byId("wowPath").value = folder.Self.Path;
    } catch (error) {
      setInstallLog("No se pudo abrir el selector: " + error.message);
    }
  }

  function installToWow() {
    try {
      var fso = new ActiveXObject("Scripting.FileSystemObject");
      var root = projectRoot();
      var wowPath = byId("wowPath").value;
      var addonSource = root + "\\addon\\TransmorphLite";
      var mpqSource = root + "\\mpq\\build\\patch-Transmorph.MPQ";
      var addonTarget = wowPath + "\\Interface\\AddOns\\TransmorphLite";
      var mpqTarget = wowPath + "\\Data\\patch-Transmorph.MPQ";
      if (!wowPath || !fso.FileExists(wowPath + "\\Wow.exe")) {
        setInstallLog("Ruta invalida. Debe contener Wow.exe.");
        return;
      }
      if (fso.FolderExists(addonTarget)) fso.MoveFolder(addonTarget, wowPath + "\\Interface\\AddOns\\TransmorphLite.backup_" + timestamp());
      fso.CopyFolder(addonSource, addonTarget, true);
      var log = "Addon instalado: " + addonTarget;
      if (fso.FileExists(mpqSource)) {
        if (fso.FileExists(mpqTarget)) fso.CopyFile(mpqTarget, mpqTarget + ".backup_" + timestamp(), true);
        fso.CopyFile(mpqSource, mpqTarget, true);
        log += "\nMPQ instalado: " + mpqTarget;
      }
      setInstallLog(log);
    } catch (error) {
      setInstallLog("Error instalando: " + error.message);
    }
  }

  function projectRoot() {
    var path = decodeURIComponent(location.pathname);
    if (path.charAt(0) === "/") path = path.substring(1);
    path = path.replace(/\//g, "\\");
    var fso = new ActiveXObject("Scripting.FileSystemObject");
    return fso.GetParentFolderName(fso.GetParentFolderName(path));
  }

  function setInstallLog(text) { byId("installLog").innerText = text; }

  function timestamp() {
    var d = new Date();
    function pad(v) { return v < 10 ? "0" + v : String(v); }
    return d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + "_" + pad(d.getHours()) + pad(d.getMinutes()) + pad(d.getSeconds());
  }

  function classLabel(key) { return state.classes[key] ? state.classes[key].label : key; }
  function slotLabel(key) {
    for (var i = 0; i < state.slots.length; i++) if (state.slots[i].key === key) return state.slots[i].label;
    return key;
  }
  function indexOf(list, value) {
    for (var i = 0; i < list.length; i++) if (list[i] === value) return i;
    return -1;
  }
  function esc(value) {
    return String(value || "").replace(/[&<>"']/g, function (ch) {
      return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch];
    });
  }

  function bindEvents() {
    byId("tabSets").onclick = function () { state.tab = "sets"; updateTabs(); renderLibrary(); };
    byId("tabItems").onclick = function () { state.tab = "items"; updateTabs(); renderLibrary(); };
    byId("searchBox").onkeyup = renderLibrary;
    byId("classFilter").onchange = renderLibrary;
    byId("slotFilter").onchange = function () { state.selectedSlot = this.value; renderLibrary(); };
    byId("newSetBtn").onclick = createSetFromProfile;
    byId("clearSetBtn").onclick = clearSet;
    byId("newProfileBtn").onclick = newProfile;
    byId("duplicateProfileBtn").onclick = duplicateProfile;
    byId("exportBtn").onclick = function () { byId("codeBox").value = exportCode(currentProfile()); byId("codeBox").select(); };
    byId("importBtn").onclick = function () { importCode(byId("codeBox").value); };
    byId("browseWowBtn").onclick = browseWowFolder;
    byId("installBtn").onclick = installToWow;

    var controls = ["profileName", "classSelect", "factionSelect", "raceSelect", "genderSelect"];
    for (var i = 0; i < controls.length; i++) byId(controls[i]).onchange = syncHeaderToProfile;
  }

  function renderAll() {
    renderProfiles();
    renderProfileHeader();
    updateTabs();
    renderLibrary();
    renderSlots();
    renderViewer();
  }

  window.onload = function () {
    state.activeProfileId = state.profiles.length ? state.profiles[0].id : "";
    setupStaticControls();
    bindEvents();
    renderAll();
  };
})();
