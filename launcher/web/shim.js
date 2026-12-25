function (data, info) {
  "use strict";
  /* Takes the place of the browser's storage. What is here was read from the player's files when the page was opened. Whatever the
     game writes goes to the launcher at once, and the game waits for the answer: if a file cannot be written, the game hears about it
     the way a full browser would tell it, and shows its own warning. */
  var own = Object.assign(Object.create(null), data);
  function send(k, v) {
    var x = new XMLHttpRequest(); x.open("POST", "store", false); x.setRequestHeader("Content-Type", "application/json");
    try { x.send(JSON.stringify({ k: k, v: v })); } catch (e) { throw new DOMException("The launcher does not answer", "QuotaExceededError"); }
    if (x.status !== 204) throw new DOMException(x.responseText || "The file could not be written", "QuotaExceededError");
  }
  var api = {
    getItem: function (k) { k = String(k); return k in own ? own[k] : null; },
    setItem: function (k, v) { k = String(k); v = String(v); if (own[k] === v) return; send(k, v); own[k] = v; },
    removeItem: function (k) { k = String(k); if (!(k in own)) return; send(k, null); delete own[k]; },
    clear: function () { Object.keys(own).forEach(api.removeItem); },
    key: function (i) { var l = Object.keys(own); return i < l.length ? l[i] : null; }
  };
  var fake = new Proxy({}, {
    get: function (t, k) { return k === "length" ? Object.keys(own).length : typeof k === "string" && api[k] ? api[k] : typeof k === "string" && k in own ? own[k] : undefined; },
    set: function (t, k, v) { api.setItem(k, v); return true; }, deleteProperty: function (t, k) { api.removeItem(k); return true; }, has: function (t, k) { return k in api || k in own; },
    ownKeys: function () { return Object.keys(own); }, getOwnPropertyDescriptor: function (t, k) { return k in own ? { value: own[k], enumerable: true, configurable: true, writable: true } : undefined; }
  });
  Object.defineProperty(window, "localStorage", { configurable: true, value: fake });
  window.SHINOBI_LAUNCHER = info;
  /* as long as this line is open, the launcher knows that somebody is here */
  new EventSource(info.home + "api/live");
}
