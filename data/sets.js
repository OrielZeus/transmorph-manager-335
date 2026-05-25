window.TRANSMORPH_SLOTS = [
  { key: "head", label: "Cabeza" },
  { key: "shoulder", label: "Hombros" },
  { key: "back", label: "Espalda" },
  { key: "chest", label: "Pecho" },
  { key: "shirt", label: "Camisa" },
  { key: "tabard", label: "Tabardo" },
  { key: "wrist", label: "Munecas" },
  { key: "hands", label: "Manos" },
  { key: "waist", label: "Cintura" },
  { key: "legs", label: "Piernas" },
  { key: "feet", label: "Pies" },
  { key: "main", label: "Arma" },
  { key: "off", label: "Offhand" },
  { key: "ranged", label: "Distancia" }
];

window.TRANSMORPH_ITEMS = [
  { id: 30989, slot: "head", className: "PALADIN", name: "Lightbringer War-Helm", icon: "inv_helmet_96", quality: 4 },
  { id: 30996, slot: "shoulder", className: "PALADIN", name: "Lightbringer Shoulderbraces", icon: "inv_shoulder_62", quality: 4 },
  { id: 30991, slot: "chest", className: "PALADIN", name: "Lightbringer Breastplate", icon: "inv_chest_plate10", quality: 4 },
  { id: 30985, slot: "hands", className: "PALADIN", name: "Lightbringer Gauntlets", icon: "inv_gauntlets_29", quality: 4 },
  { id: 30993, slot: "legs", className: "PALADIN", name: "Lightbringer Greaves", icon: "inv_pants_plate_17", quality: 4 },
  { id: 32243, slot: "feet", className: "PALADIN", name: "Pearl Inlaid Boots", icon: "inv_boots_plate_06", quality: 4 },
  { id: 5976, slot: "tabard", className: "ANY", name: "Guild Tabard", icon: "inv_shirt_guildtabard_01", quality: 1 },
  { id: 32837, slot: "main", className: "PALADIN", name: "Warglaive of Azzinoth", icon: "inv_weapon_glave_01", quality: 5, weaponType: "1H_SWORD" },
  { id: 32262, slot: "main", className: "PALADIN", name: "Syphon of the Nathrezim", icon: "inv_sword_2h_blacksmithing_03", quality: 4, weaponType: "2H_SWORD" },

  { id: 40546, slot: "head", className: "WARRIOR", name: "Valorous Dreadnaught Helmet", icon: "inv_helmet_134", quality: 4 },
  { id: 40548, slot: "shoulder", className: "WARRIOR", name: "Valorous Dreadnaught Shoulderplates", icon: "inv_shoulder_89", quality: 4 },
  { id: 40544, slot: "chest", className: "WARRIOR", name: "Valorous Dreadnaught Battleplate", icon: "inv_chest_plate_24", quality: 4 },
  { id: 40545, slot: "hands", className: "WARRIOR", name: "Valorous Dreadnaught Gauntlets", icon: "inv_gauntlets_61", quality: 4 },
  { id: 40547, slot: "legs", className: "WARRIOR", name: "Valorous Dreadnaught Legplates", icon: "inv_pants_plate_30", quality: 4 },
  { id: 40491, slot: "feet", className: "WARRIOR", name: "Hateful Gladiator's Greaves of Triumph", icon: "inv_boots_plate_22", quality: 4 },
  { id: 40402, slot: "main", className: "WARRIOR", name: "Last Laugh", icon: "inv_axe_78", quality: 4, weaponType: "1H_AXE" },
  { id: 40400, slot: "off", className: "WARRIOR", name: "Wall of Terror", icon: "inv_shield_60", quality: 4, weaponType: "SHIELD" },

  { id: 40456, slot: "head", className: "PRIEST", name: "Valorous Crown of Faith", icon: "inv_helmet_138", quality: 4 },
  { id: 40459, slot: "shoulder", className: "PRIEST", name: "Valorous Shoulderpads of Faith", icon: "inv_shoulder_85", quality: 4 },
  { id: 40449, slot: "chest", className: "PRIEST", name: "Valorous Robe of Faith", icon: "inv_chest_cloth_63", quality: 4 },
  { id: 40454, slot: "hands", className: "PRIEST", name: "Valorous Gloves of Faith", icon: "inv_gauntlets_63", quality: 4 },
  { id: 40457, slot: "legs", className: "PRIEST", name: "Valorous Leggings of Faith", icon: "inv_pants_cloth_25", quality: 4 },
  { id: 40751, slot: "feet", className: "PRIEST", name: "Slippers of the Holy Light", icon: "inv_boots_cloth_22", quality: 4 },
  { id: 40395, slot: "main", className: "PRIEST", name: "Torch of Holy Fire", icon: "inv_mace_80", quality: 4, weaponType: "1H_MACE" },
  { id: 40192, slot: "off", className: "PRIEST", name: "Accursed Spine", icon: "inv_offhand_naxxramas_03", quality: 4, weaponType: "OFFHAND" }
];

window.TRANSMORPH_SETS = [
  {
    id: "paladin_lightbringer",
    className: "PALADIN",
    name: "Lightbringer Battlegear",
    source: "Tier 6 - Black Temple / Hyjal",
    itemSetId: 680,
    slots: {
      head: 30989,
      shoulder: 30996,
      chest: 30991,
      hands: 30985,
      legs: 30993,
      feet: 32243,
      tabard: 5976,
      main: 32262
    }
  },
  {
    id: "warrior_dreadnaught",
    className: "WARRIOR",
    name: "Valorous Dreadnaught",
    source: "Tier 7 - Naxxramas",
    itemSetId: 818,
    slots: {
      head: 40546,
      shoulder: 40548,
      chest: 40544,
      hands: 40545,
      legs: 40547,
      feet: 40491,
      main: 40402,
      off: 40400
    }
  },
  {
    id: "priest_faith",
    className: "PRIEST",
    name: "Valorous Faith",
    source: "Tier 7 - Naxxramas",
    itemSetId: 807,
    slots: {
      head: 40456,
      shoulder: 40459,
      chest: 40449,
      hands: 40454,
      legs: 40457,
      feet: 40751,
      main: 40395,
      off: 40192
    }
  }
];
