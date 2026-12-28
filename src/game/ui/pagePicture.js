/* A picture of the page as it is right now, made by the page itself for a report (ui/report.jsx).
   Everything that can be seen is copied into one SVG with its styles, and the SVG is drawn on a canvas. Nothing leaves the computer, and no permission is needed.
   Where a browser cannot do it, there is no picture, and the report goes on without one. */
import PLAIN from "../../../style.css";

const wait = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error("too slow")), ms))]);
const load = (src) => new Promise((yes, no) => { const im = new Image(); im.onload = () => yes(im); im.onerror = () => no(new Error("cannot be drawn")); im.src = src; });
/* every rule of the page. The sheet that comes as a file cannot be read when the game was opened from a folder, so it is part of the game as text */
const rules = () => PLAIN + "\n" + [...document.querySelectorAll("style")].map((s) => { try { return [...s.sheet.cssRules].map((r) => r.cssText).join("\n"); } catch (e) { return s.textContent || ""; } }).join("\n");
/* a copy knows nothing about what was drawn on a canvas, how far a list is scrolled, and what stands in a field */
function copy(skip) {
  const root = document.getElementById("root") || document.body, out = root.cloneNode(true), A = [...root.querySelectorAll("*")], B = [...out.querySelectorAll("*")];
  A.forEach((a, i) => {
    const b = B[i]; if (!b) return;
    if (a.tagName === "CANVAS") { const im = document.createElement("img"); try { im.src = a.toDataURL("image/webp", 0.75); } catch (e) { /* stays empty */ } [...a.attributes].forEach((x) => { if (!["width", "height"].includes(x.name)) im.setAttribute(x.name, x.value); }); const r = a.getBoundingClientRect(); im.style.width = r.width + "px"; im.style.height = r.height + "px"; b.replaceWith(im); return; }
    if (a.tagName === "TEXTAREA") b.textContent = a.value; if (a.tagName === "INPUT") { b.setAttribute("value", a.value); if (a.checked) b.setAttribute("checked", ""); } if (a.tagName === "SELECT") [...b.options].forEach((o, k) => { if (k === a.selectedIndex) o.setAttribute("selected", ""); else o.removeAttribute("selected"); });
    if ((a.scrollTop > 2 || a.scrollLeft > 2) && a.offsetParent !== null) [...b.children].forEach((k) => { k.style.transform = "translate(" + -a.scrollLeft + "px," + -a.scrollTop + "px)"; });
  });
  out.querySelectorAll("script, iframe, audio, video" + (skip ? ", " + skip : "")).forEach((e) => e.remove()); return out;
}
/* w: how wide the picture is at the most. skip: what should not be on it, such as the report itself. It gives { url, w, h } or null */
export async function pagePicture({ w = 1280, skip = "", ms = 3500 } = {}) {
  try {
    const W = window.innerWidth, H = window.innerHeight, k = Math.min(1, w / W), html = document.documentElement, st = window.getComputedStyle(document.body), box = document.createElement("div");
    box.setAttribute("xmlns", "http://www.w3.org/1999/xhtml"); box.className = document.body.className; box.style.cssText = `position:relative;width:${W}px;height:${H}px;overflow:hidden;background:${st.backgroundColor};color:${st.color};font:${st.font};` + (html.getAttribute("style") || "");
    const page = document.createElement("div"); page.style.cssText = `position:absolute;left:0;top:${-window.scrollY}px;width:${html.clientWidth}px`; page.appendChild(copy(skip));
    const s = document.createElement("style"); s.textContent = rules() + "\n*,*::before,*::after{animation:none!important;transition:none!important}"; box.appendChild(s); box.appendChild(page);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><foreignObject x="0" y="0" width="100%" height="100%">${new XMLSerializer().serializeToString(box)}</foreignObject></svg>`;
    const im = await wait(load("data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg)), ms), c = document.createElement("canvas"); c.width = Math.round(W * k); c.height = Math.round(H * k);
    const x = c.getContext("2d"); x.fillStyle = st.backgroundColor && !/, 0\)$/.test(st.backgroundColor) ? st.backgroundColor : "#05060a"; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height);
    const url = c.toDataURL("image/jpeg", 0.82); return url.length > 4000 ? { url, w: c.width, h: c.height } : null;
  } catch (e) { return null; }
}
