// 把 content/ 內由 Decap CMS 編輯的檔案合併成 public/data.json，前台只讀這一個檔
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const read = (p) => JSON.parse(readFileSync(join(root, p), "utf8"));

const dir = "content/events";
const events = readdirSync(join(root, dir))
  .filter((f) => f.endsWith(".json"))
  .map((f) => {
    const e = read(join(dir, f));
    return {
      id: f.replace(/\.json$/, ""),
      ...e,
      types: e.types || [],
      goals: e.goals || [],
      materials: e.materials || [],
      images: (e.images || []).filter((i) => i && i.url),
    };
  })
  .sort((a, b) => (a.order ?? 9999) - (b.order ?? 9999) || String(b.date || "").localeCompare(String(a.date || "")));

const options = read("content/settings/options.json");
const catalog = read("content/settings/catalog.json").items || [];

writeFileSync(
  join(root, "public/data.json"),
  JSON.stringify({ ...options, catalog, events, builtAt: new Date().toISOString() })
);
console.log(`data.json：${events.length} 個活動`);
