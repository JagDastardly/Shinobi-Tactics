function (data, info) {
  "use strict";
  /* Takes the place of the browser's storage. What is here was read from the player's files when the page was opened. Whatever the
     game writes goes to the launcher at once, and the game waits until it is on the disk.
     If that does not work, because a cloud folder holds on to a file or the disk is full, the page keeps what it has, says so at the
     top, and tries again every few seconds. The game is not told: it would take it for a full browser and throw its spare copies away */
  var own = Object.assign(Object.create(null), data), late = Object.create(null), bar = null, why = "", older = false;
  function send(k, v) {
    var x = new XMLHttpRequest(); x.open("POST", "store", false); x.setRequestHeader("Content-Type", "application/json");
    try { x.send(JSON.stringify({ k: k, v: v, p: info.page })); } catch (e) { why = "The launcher does not answer. If this stays, save your life as a file under More, Lives and saves, and start the launcher again."; return false; }
    if (x.status === 204) return true; if (x.status === 409) { older = true; return true; } why = x.responseText || "The file could not be written."; return false;
  }
  function tell() {
    var any = Object.keys(late).length > 0; if (!any && !older) { if (bar) { bar.remove(); bar = null; } return; }
    if (!document.body) { setTimeout(tell, 300); return; }
    if (!bar) { bar = document.createElement("div"); bar.id = "launcher-late"; bar.setAttribute("role", "alert"); bar.style.cssText = "position:fixed;left:50%;top:10px;transform:translateX(-50%);z-index:2147483000;max-width:640px;background:#fbf1d8;color:#4a2c30;border:2px solid #b0452f;border-radius:8px;padding:12px 18px;font:15px/1.45 Georgia,serif;box-shadow:0 6px 22px rgba(0,0,0,.45)"; document.body.appendChild(bar); }
    bar.textContent = older ? "This window no longer saves, because this life or your points were changed in another window after this one was opened. Close this window and go on in the other one." : "Not saved yet. Please leave this window open. " + why;
  }
  function write(k, v) { if (send(k, v)) delete late[k]; else late[k] = 1; tell(); }
  setInterval(function () { var l = Object.keys(late); for (var i = 0; i < l.length; i++) { write(l[i], l[i] in own ? own[l[i]] : null); if (late[l[i]]) break; } }, 3000);
  window.addEventListener("beforeunload", function (e) { if (Object.keys(late).length) { e.preventDefault(); e.returnValue = ""; } });
  var api = {
    getItem: function (k) { k = String(k); return k in own ? own[k] : null; },
    setItem: function (k, v) { k = String(k); v = String(v); if (own[k] === v) return; own[k] = v; write(k, v); },
    removeItem: function (k) { k = String(k); if (!(k in own)) return; delete own[k]; write(k, null); },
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
  /* as long as this line is open, the launcher knows that somebody is here, and a page that is closed says goodbye */
  new EventSource(info.home + "api/live?page=" + info.id);
  window.addEventListener("pagehide", function () { navigator.sendBeacon(info.home + "api/bye?page=" + info.id); });
  window.addEventListener("pageshow", function (e) { if (e.persisted) location.reload(); });
}
