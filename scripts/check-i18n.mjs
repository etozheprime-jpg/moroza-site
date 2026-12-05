// Fails if lt/ru are missing keys present in en (or have extra keys).
import fs from "node:fs";
const load = (l) => JSON.parse(fs.readFileSync(new URL(`../messages/${l}.json`, import.meta.url)));
const flat = (o, p = "") => Object.entries(o).flatMap(([k, v]) =>
  v && typeof v === "object" && !Array.isArray(v) ? flat(v, `${p}${k}.`) : [`${p}${k}`]);
const en = new Set(flat(load("en")));
let bad = 0;
for (const l of ["lt", "ru"]) {
  const keys = new Set(flat(load(l)));
  for (const k of en) if (!keys.has(k)) { console.error(`${l}: missing ${k}`); bad++; }
  for (const k of keys) if (!en.has(k)) { console.error(`${l}: extra ${k}`); bad++; }
}
console.log(bad ? `${bad} problems` : `i18n ok (${en.size} keys)`);
process.exit(bad ? 1 : 0);
