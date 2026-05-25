(function (global) {
  var WOTLK_BASE = "https://www.wowhead.com/wotlk";
  var ICON_BASE = "https://wow.zamimg.com/images/wow/icons/large";

  function itemUrl(id) {
    return WOTLK_BASE + "/item=" + encodeURIComponent(id);
  }

  function itemSetUrl(id) {
    return WOTLK_BASE + "/item-set=" + encodeURIComponent(id);
  }

  function compareUrl(itemIds) {
    var ids = compact(itemIds);
    return ids.length ? WOTLK_BASE + "/compare?items=" + ids.join(":") : WOTLK_BASE + "/dressing-room";
  }

  function dressingRoomUrl(profile, itemIds) {
    var ids = compact(itemIds);
    var url = WOTLK_BASE + "/dressing-room";
    if (ids.length) url += "#compare?items=" + ids.join(":");
    return url;
  }

  function iconUrl(iconName) {
    return iconName ? ICON_BASE + "/" + String(iconName).toLowerCase() + ".jpg" : "";
  }

  function tooltipScriptUrl() {
    return "https://wow.zamimg.com/js/tooltips.js";
  }

  function compact(values) {
    var out = [];
    for (var i = 0; i < values.length; i++) {
      if (values[i]) out.push(values[i]);
    }
    return out;
  }

  global.TransmorphWowhead = {
    itemUrl: itemUrl,
    itemSetUrl: itemSetUrl,
    compareUrl: compareUrl,
    dressingRoomUrl: dressingRoomUrl,
    iconUrl: iconUrl,
    tooltipScriptUrl: tooltipScriptUrl
  };
})(window);
