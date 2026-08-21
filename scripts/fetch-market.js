const fs = require("fs");
const { execFileSync } = require("child_process");

const queries = [
  "Immortal weapon",
  "Immortal head",
  "Immortal arms",
  "Mythical Wearable",
  "Rare Wearable",
  "Uncommon Wearable",
  "Persona",
  "Arcana",
  "Immortal Treasure",
  "Treasure of",
  "Crownfall Treasure",
  "Trove Carafe",
  "Pudge",
  "Invoker",
  "Juggernaut",
];

const uniq = new Map();

function add(list) {
  for (const i of list) {
    if (i && i.icon && i.hash && !uniq.has(i.hash)) uniq.set(i.hash, i);
  }
}

try {
  let raw = fs.readFileSync("tmp-unique.json", "utf8");
  if (raw.charCodeAt(0) === 0xfeff) raw = raw.slice(1);
  add(JSON.parse(raw));
} catch {
  /* empty */
}

function sleep(ms) {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
}

for (const q of queries) {
  const url =
    "https://steamcommunity.com/market/search/render/?appid=570&norender=1&count=25&query=" +
    encodeURIComponent(q);
  try {
    execFileSync("curl.exe", ["-sL", url, "-o", "tmp-q.json"], { stdio: "ignore" });
    const j = JSON.parse(fs.readFileSync("tmp-q.json", "utf8"));
    const mapped = (j.results || []).map((r) => ({
      name: r.name,
      hash: r.hash_name,
      price: (r.sell_price || 0) / 100,
      type: (r.asset_description && r.asset_description.type) || "",
      icon: (r.asset_description && r.asset_description.icon_url) || "",
    }));
    add(mapped);
    console.log(q, mapped.length, "total", uniq.size);
  } catch (e) {
    console.log("fail", q, e.message);
  }
  sleep(350);
}

fs.writeFileSync("tmp-unique.json", JSON.stringify([...uniq.values()], null, 2));
console.log("done", uniq.size);
