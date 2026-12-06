var BASE_URL = (function () {
    var raw = (typeof CONFIG_URL !== "undefined") ? CONFIG_URL : "";
    // Accept "khotruyenchu.fun", "https://khotruyenchu.fun/" or a quoted value.
    raw = String(raw).replace(/"/g, "").trim().replace(/^https?:\/\//i, "").replace(/\/+$/, "");
    return "https://" + (raw || "khotruyenchu.fun");
})();
