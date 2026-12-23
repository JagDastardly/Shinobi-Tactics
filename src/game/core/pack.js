/* Folding a save small. A life is mostly the same words again and again, so pairs that have been seen before are
   written as one character (LZW). About a fifth of the size. Only used on lives nobody is playing: see save.js. */
const MARK = "~st1~";
const chr = (n) => String.fromCharCode(n + 32 < 0xd800 ? n + 32 : n + 32 + 0x800); const num = (c) => (c < 0xd800 ? c - 32 : c - 32 - 0x800); const TOP = 63000;
export const isPacked = (s) => typeof s === "string" && s.startsWith(MARK);
/* everything becomes bytes first, so that no letter is special */
const bytes = (s) => new TextEncoder().encode(s);
export function pack(s) {
  const b = bytes(s), dict = new Map(); let next = 256, w = -1; const out = [];
  for (let i = 0; i < b.length; i++) { if (w < 0) { w = b[i]; continue; } const k = w * 256 + b[i]; const c = dict.get(k); if (c !== undefined) { w = c; continue; } out.push(chr(w)); if (next < TOP) dict.set(k, next++); w = b[i]; }
  if (w >= 0) out.push(chr(w)); return MARK + out.join("");
}
export function unpack(s) {
  if (!isPacked(s)) return s; const pre = [], last = []; let next = 256, prev = -1; const out = []; const put = (code) => { const t = []; let c = code; while (c >= 256) { t.push(last[c]); c = pre[c]; } t.push(c); for (let i = t.length - 1; i >= 0; i--) out.push(t[i]); return c; };
  for (let i = MARK.length; i < s.length; i++) { const code = num(s.charCodeAt(i)); if (prev < 0) { put(code); prev = code; continue; } let first; if (code < next) { first = put(code); if (next < TOP) { pre[next] = prev; last[next] = first; next += 1; } } else { let c = prev; while (c >= 256) c = pre[c]; first = c; pre[next] = prev; last[next] = first; next += 1; put(code); } prev = code; }
  return new TextDecoder().decode(new Uint8Array(out));
}
