/* Grades. The rules count from 0 to 100; people see a letter and how far along it they are */
export const GRADES = [["F", 0], ["D", 15], ["C", 30], ["B", 45], ["A", 60], ["S", 75], ["SS", 88], ["SSS", 96]];
export const GRADE_COL = ["#8b8f98", "#9aa88c", "#6fb58a", "#5aa6d6", "#b48ae0", "#e8b64c", "#f08a4b", "#ff5d6c"];
export const gradeIdx = (n) => { let i = 0; GRADES.forEach(([, a], j) => { if (n >= a) i = j; }); return i; };
/* what is asked for against what there is. Two numbers with the same letter would read as if it were met already */
export const lacks = (want, have) => (grade(want) === grade(have) ? "high in " + grade(want) + ", and yours is still low in it" : grade(want) + ", and yours is " + grade(have));
export const grade = (n) => GRADES[gradeIdx(n || 0)][0];
/* how dangerous somebody in the Bingo Book is. The same letters as everywhere else, from C to S */
export const tierOf = (n) => (n >= 75 ? "S" : n >= 60 ? "A" : n >= 45 ? "B" : "C");
/* the last point inside a grade */
export const gradeTop = (i) => (i >= GRADES.length - 1 ? 100 : GRADES[i + 1][1] - 1);
/* 0 to 1: how far through its grade */
export const gradeAt = (n) => { const i = gradeIdx(n), a = GRADES[i][1], b = gradeTop(i); return Math.max(0, Math.min(1, (n - a) / Math.max(1, b - a))); };
/* where a number stands across all the grades, for a bar that gives each the same room */
export const gradeSpan = (n) => ((gradeIdx(n) + gradeAt(n)) / GRADES.length) * 100;
/* two levels next to each other, in words */
export const against = (you, them) => { const d = them - you; return d > 18 ? "far above you" : d > 6 ? "above you" : d > -6 ? "about your level" : d > -18 ? "below you" : "far below you"; };
export const ARROWS = (n) => (n >= 8 ? "↑↑↑" : n >= 4 ? "↑↑" : "↑");
/* "+4 Speed" in anything the game says becomes "Speed ↑↑" */
const STATS = "Ninjutsu|Taijutsu|Genjutsu|Chakra|Control|Speed|Strength|Intellect";
const UP = new RegExp("\\+(\\d+) (" + STATS + ")\\b", "g"), DOWN = new RegExp("[-−](\\d+) (" + STATS + ")\\b", "g");
export const softGains = (t) => (typeof t === "string" && /\d/.test(t) ? t.replace(UP, (_, n, s) => s + " " + ARROWS(+n)).replace(DOWN, (_, n, s) => s + " ↓") : t);
