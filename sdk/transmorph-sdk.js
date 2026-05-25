(function (global) {
  var raceColors = {
    Human: ["#b6a17f", "#ead7b0"],
    Dwarf: ["#9b6f4b", "#d6a56c"],
    NightElf: ["#5461a8", "#a68cea"],
    Gnome: ["#9aa9b8", "#e2d0b0"],
    Draenei: ["#486dae", "#85b7ff"],
    Orc: ["#4c8a42", "#95c46f"],
    Undead: ["#7b8290", "#d5d6cf"],
    Tauren: ["#6f513a", "#b98a5a"],
    Troll: ["#2f8a83", "#85d5c9"],
    BloodElf: ["#c09368", "#f0d0a1"]
  };

  var classColors = {
    DEATHKNIGHT: "#c41f3b",
    DRUID: "#ff7d0a",
    HUNTER: "#abd473",
    MAGE: "#69ccf0",
    PALADIN: "#f58cba",
    PRIEST: "#ffffff",
    ROGUE: "#fff569",
    SHAMAN: "#0070de",
    WARLOCK: "#9482c9",
    WARRIOR: "#c79c6e"
  };

  var imageCache = {};

  function createState(seed) {
    return {
      profiles: clone(seed.profiles || []),
      classes: seed.classes || {},
      races: seed.races || {},
      slots: seed.slots || [],
      sets: clone(seed.sets || []),
      items: clone(seed.items || [])
    };
  }

  function slotsToItemIds(profile, slots) {
    var ids = [];
    for (var i = 0; i < slots.length; i++) {
      var id = profile.slots[slots[i].key];
      if (id) ids.push(id);
    }
    return ids;
  }

  function findItem(items, id) {
    id = String(id || "");
    for (var i = 0; i < items.length; i++) {
      if (String(items[i].id) === id) return items[i];
    }
    return null;
  }

  function findSet(sets, id) {
    for (var i = 0; i < sets.length; i++) {
      if (sets[i].id === id) return sets[i];
    }
    return null;
  }

  function emptySlots(slots) {
    var out = {};
    for (var i = 0; i < slots.length; i++) out[slots[i].key] = "";
    return out;
  }

  function exportCode(profile, slots) {
    var values = ["TM2", profile.name, profile.className, profile.faction, profile.race, profile.gender];
    for (var i = 0; i < slots.length; i++) values.push(profile.slots[slots[i].key] || "");
    return values.join(":");
  }

  function importCode(target, code, slots) {
    var parts = String(code || "").split(":");
    if (parts[0] !== "TM2" || parts.length < 6 + slots.length) return false;
    target.name = parts[1] || target.name;
    target.className = parts[2] || target.className;
    target.faction = parts[3] || target.faction;
    target.race = parts[4] || target.race;
    target.gender = parts[5] || target.gender;
    target.setId = "";
    target.slots = emptySlots(slots);
    for (var i = 0; i < slots.length; i++) target.slots[slots[i].key] = parts[6 + i] || "";
    return true;
  }

  function validateProfile(profile, classes, slots, items) {
    var messages = [];
    var classDef = classes[profile.className];
    if (!classDef) return [{ type: "bad", text: "Clase no reconocida." }];

    var validRaces = profile.faction === "Horde" ? classDef.hordeRaces : classDef.allianceRaces;
    if (indexOf(validRaces, profile.race) < 0) {
      messages.push({ type: "bad", text: "La raza no corresponde a esa clase/faccion en 3.3.5." });
    }

    var main = findItem(items, profile.slots.main);
    var off = findItem(items, profile.slots.off);
    if (main && main.weaponType && indexOf(classDef.weapons, main.weaponType) < 0) {
      messages.push({ type: "bad", text: "Arma principal no permitida para la clase." });
    }
    if (off && off.weaponType && indexOf(classDef.weapons, off.weaponType) < 0) {
      messages.push({ type: "bad", text: "Offhand no permitido para la clase." });
    }
    if (main && main.weaponType && main.weaponType.indexOf("2H_") === 0 && off) {
      messages.push({ type: "bad", text: "Arma de dos manos no puede llevar offhand." });
    }
    if (!messages.length) messages.push({ type: "ok", text: "Apariencia valida en modo realista basico." });
    return messages;
  }

  function renderCharacterCanvas(canvas, profile, equippedItems) {
    var ctx = canvas.getContext("2d");
    var w = canvas.width = canvas.clientWidth * devicePixelRatio;
    var h = canvas.height = canvas.clientHeight * devicePixelRatio;
    ctx.scale(devicePixelRatio, devicePixelRatio);
    var cw = canvas.clientWidth;
    var ch = canvas.clientHeight;
    ctx.clearRect(0, 0, cw, ch);

    drawBackground(ctx, cw, ch);

    var race = raceColors[profile.race] || ["#777", "#ccc"];
    var classColor = classColors[profile.className] || "#ffd100";
    var cx = cw / 2;
    var top = Math.max(62, ch * .12);
    var scale = Math.min(cw / 420, ch / 520);

    ctx.save();
    ctx.translate(cx, top);
    ctx.scale(scale, scale);

    drawWeapon(ctx, equippedItems.main, -132, 88, classColor, canvas, profile, equippedItems);
    drawWeapon(ctx, equippedItems.off, 126, 102, "#8fb5d8", canvas, profile, equippedItems);
    drawLegs(ctx, race, equippedItems.legs, classColor, canvas, profile, equippedItems);
    drawBody(ctx, race, equippedItems.chest, classColor, canvas, profile, equippedItems);
    drawShoulders(ctx, equippedItems.shoulder, classColor, canvas, profile, equippedItems);
    drawArms(ctx, race, equippedItems.hands, classColor, canvas, profile, equippedItems);
    drawHead(ctx, race, equippedItems.head, classColor, canvas, profile, equippedItems);
    drawFeet(ctx, equippedItems.feet, classColor, canvas, profile, equippedItems);
    drawTabard(ctx, equippedItems.tabard, canvas, profile, equippedItems);

    ctx.restore();

    ctx.fillStyle = "rgba(0,0,0,.45)";
    ctx.fillRect(0, ch - 34, cw, 34);
    ctx.fillStyle = "#fff0ad";
    ctx.font = "13px Segoe UI";
    ctx.textAlign = "center";
    ctx.fillText(profile.race + " " + profile.gender + " - " + profile.className, cw / 2, ch - 13);
  }

  function drawBackground(ctx, w, h) {
    var bg = ctx.createRadialGradient(w / 2, h * .33, 20, w / 2, h * .38, Math.max(w, h) * .7);
    bg.addColorStop(0, "#1d7188");
    bg.addColorStop(.55, "#071820");
    bg.addColorStop(1, "#030506");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "rgba(255,209,0,.12)";
    for (var i = 0; i < 9; i++) {
      ctx.beginPath();
      ctx.arc(w / 2, h * .52, 70 + i * 30, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  function drawHead(ctx, race, item, classColor, canvas, profile, equippedItems) {
    ctx.fillStyle = race[1];
    roundRect(ctx, -34, -24, 68, 72, 26, true);
    if (item) {
      fillWithItem(ctx, item, -49, -40, 98, 48, 12, classColor, canvas, profile, equippedItems);
      ctx.fillStyle = "#111";
      roundRect(ctx, -28, -18, 56, 18, 7, true);
    }
  }

  function drawBody(ctx, race, item, classColor, canvas, profile, equippedItems) {
    var g = ctx.createLinearGradient(0, 55, 0, 205);
    g.addColorStop(0, item ? classColor : race[0]);
    g.addColorStop(1, "#20242b");
    ctx.fillStyle = g;
    roundRect(ctx, -58, 52, 116, 160, 34, true);
    if (item) {
      ctx.save();
      roundClip(ctx, -49, 66, 98, 132, 24);
      drawItemTexture(ctx, item, -58, 54, 116, 160, .62, canvas, profile, equippedItems);
      ctx.restore();
    }
    ctx.strokeStyle = "rgba(255,255,255,.35)";
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  function drawShoulders(ctx, item, classColor, canvas, profile, equippedItems) {
    if (!item) return;
    fillWithItem(ctx, item, -122, 46, 68, 54, 16, classColor, canvas, profile, equippedItems);
    fillWithItem(ctx, item, 54, 46, 68, 54, 16, classColor, canvas, profile, equippedItems);
    ctx.fillStyle = "rgba(255,209,0,.45)";
    ctx.beginPath(); ctx.arc(-88, 62, 22, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(88, 62, 22, 0, Math.PI * 2); ctx.fill();
  }

  function drawArms(ctx, race, item, classColor, canvas, profile, equippedItems) {
    ctx.fillStyle = item ? classColor : race[0];
    roundRect(ctx, -105, 98, 34, 118, 18, true);
    roundRect(ctx, 71, 98, 34, 118, 18, true);
    if (item) {
      drawItemTexture(ctx, item, -105, 98, 34, 118, .45, canvas, profile, equippedItems);
      drawItemTexture(ctx, item, 71, 98, 34, 118, .45, canvas, profile, equippedItems);
    }
  }

  function drawLegs(ctx, race, item, classColor, canvas, profile, equippedItems) {
    ctx.fillStyle = item ? shade(classColor, -.35) : "#252931";
    roundRect(ctx, -48, 198, 40, 120, 16, true);
    roundRect(ctx, 8, 198, 40, 120, 16, true);
    if (item) {
      drawItemTexture(ctx, item, -48, 198, 40, 120, .5, canvas, profile, equippedItems);
      drawItemTexture(ctx, item, 8, 198, 40, 120, .5, canvas, profile, equippedItems);
    }
  }

  function drawFeet(ctx, item, classColor, canvas, profile, equippedItems) {
    ctx.fillStyle = item ? classColor : "#1c1d20";
    roundRect(ctx, -60, 306, 58, 26, 10, true);
    roundRect(ctx, 2, 306, 58, 26, 10, true);
    if (item) {
      drawItemTexture(ctx, item, -60, 306, 58, 26, .5, canvas, profile, equippedItems);
      drawItemTexture(ctx, item, 2, 306, 58, 26, .5, canvas, profile, equippedItems);
    }
  }

  function drawTabard(ctx, item, canvas, profile, equippedItems) {
    if (!item) return;
    ctx.fillStyle = "rgba(255,209,0,.72)";
    roundRect(ctx, -32, 104, 64, 92, 8, true);
    ctx.fillStyle = "rgba(80,20,30,.82)";
    roundRect(ctx, -20, 116, 40, 62, 8, true);
    drawItemTexture(ctx, item, -28, 108, 56, 82, .5, canvas, profile, equippedItems);
  }

  function drawWeapon(ctx, item, x, y, color, canvas, profile, equippedItems) {
    if (!item) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(x < 0 ? -.35 : .35);
    ctx.fillStyle = color || "#ddd";
    roundRect(ctx, -10, -20, 20, 190, 10, true);
    drawItemTexture(ctx, item, -18, -32, 36, 206, .72, canvas, profile, equippedItems);
    ctx.fillStyle = "rgba(255,255,255,.55)";
    roundRect(ctx, -16, -44, 32, 32, 8, true);
    ctx.restore();
  }

  function fillWithItem(ctx, item, x, y, w, h, r, fallback, canvas, profile, equippedItems) {
    ctx.fillStyle = fallback;
    roundRect(ctx, x, y, w, h, r, true);
    ctx.save();
    roundClip(ctx, x, y, w, h, r);
    drawItemTexture(ctx, item, x, y, w, h, .68, canvas, profile, equippedItems);
    ctx.restore();
  }

  function drawItemTexture(ctx, item, x, y, w, h, alpha, canvas, profile, equippedItems) {
    var img = getItemImage(item, canvas, profile, equippedItems);
    if (!img || !img.complete || !img.naturalWidth) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.drawImage(img, x, y, w, h);
    ctx.globalAlpha = alpha * .48;
    ctx.drawImage(img, x + w * .18, y + h * .08, w * .64, h * .84);
    ctx.restore();
  }

  function getItemImage(item, canvas, profile, equippedItems) {
    if (!item || !item.icon || !global.TransmorphWowhead) return null;
    var url = global.TransmorphWowhead.iconUrl(item.icon);
    if (!imageCache[url]) {
      var img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = function () { renderCharacterCanvas(canvas, profile, equippedItems); };
      img.src = url;
      imageCache[url] = img;
    }
    return imageCache[url];
  }

  function roundClip(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.clip();
  }

  function roundRect(ctx, x, y, w, h, r, fill) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    if (fill) ctx.fill();
  }

  function shade(hex, amount) {
    var n = parseInt(hex.slice(1), 16);
    var r = Math.max(0, Math.min(255, (n >> 16) + amount * 255));
    var g = Math.max(0, Math.min(255, ((n >> 8) & 255) + amount * 255));
    var b = Math.max(0, Math.min(255, (n & 255) + amount * 255));
    return "rgb(" + (r | 0) + "," + (g | 0) + "," + (b | 0) + ")";
  }

  function indexOf(list, value) {
    for (var i = 0; i < list.length; i++) if (list[i] === value) return i;
    return -1;
  }

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  global.TransmorphSDK = {
    createState: createState,
    slotsToItemIds: slotsToItemIds,
    findItem: findItem,
    findSet: findSet,
    emptySlots: emptySlots,
    exportCode: exportCode,
    importCode: importCode,
    validateProfile: validateProfile,
    renderCharacterCanvas: renderCharacterCanvas
  };
})(window);
