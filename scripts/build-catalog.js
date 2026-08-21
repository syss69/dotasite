const fs = require("fs");

const CDN = "https://community.cloudflare.steamstatic.com/economy/image/";

let raw = fs.readFileSync("tmp-unique.json", "utf8");
if (raw.charCodeAt(0) === 0xfeff) raw = raw.slice(1);
const pool = JSON.parse(raw);

function img(icon) {
  return CDN + icon;
}

function rarityFromType(type) {
  const t = (type || "").toLowerCase();
  if (t.includes("arcana")) return { id: "arcana", name: "Arcana", color: "#ade55c" };
  if (t.includes("immortal")) return { id: "immortal", name: "Immortal", color: "#e4ae33" };
  if (t.includes("legendary")) return { id: "legendary", name: "Legendary", color: "#d32ce6" };
  if (t.includes("mythical")) return { id: "mythical", name: "Mythical", color: "#8847ff" };
  if (t.includes("rare")) return { id: "rare", name: "Rare", color: "#4b69ff" };
  if (t.includes("uncommon")) return { id: "uncommon", name: "Uncommon", color: "#5e98d9" };
  if (t.includes("common")) return { id: "common", name: "Common", color: "#b0c3d9" };
  return { id: "rare", name: "Rare", color: "#4b69ff" };
}

function heroFromTypeOrName(type, name) {
  const heroes = [
    "Pudge",
    "Invoker",
    "Juggernaut",
    "Anti-Mage",
    "Phantom Assassin",
    "Shadow Fiend",
    "Crystal Maiden",
    "Terrorblade",
    "Monkey King",
    "Queen of Pain",
    "Wraith King",
    "Lina",
    "Zeus",
    "Rubick",
    "IO",
  ];
  for (const h of heroes) {
    if (name.includes(h) || type.includes(h)) return h;
  }
  // slot-ish from type: "Immortal weapon" → Weapon
  const m = type.match(/\b(weapon|head|arms|back|shoulder|belt|armor|neck|tail|misc|bundle|treasure|wearable|announcer|pin|sticker)\b/i);
  if (m) return m[1].charAt(0).toUpperCase() + m[1].slice(1).toLowerCase();
  return "Cosmetic";
}

function toItem(row, isRare = false) {
  const rarity = rarityFromType(row.type);
  return {
    id: row.hash,
    name: row.name,
    marketHashName: row.hash,
    hero: heroFromTypeOrName(row.type, row.name),
    image: img(row.icon),
    rarity: rarity.id,
    rarityName: rarity.name,
    rarityColor: rarity.color,
    priceUsd: Math.max(0.03, Number(row.price) || 0.1),
    isRare,
  };
}

function pick(filterFn, n) {
  return pool.filter(filterFn).slice(0, n).map((r) => toItem(r));
}

function byName(name) {
  return pool.find((p) => p.name === name || p.hash === name);
}

const treasuresMarket = pool.filter((p) => /treasure|chest|carafe|charm/i.test(p.type) || /Treasure|Chest|Carafe/i.test(p.name));
const cosmetics = pool.filter((p) => !/treasure|chest|carafe|charm|sticker|loading screen/i.test(p.type));
const arcana = cosmetics.filter((p) => /arcana/i.test(p.type));
const immortal = cosmetics.filter((p) => /immortal/i.test(p.type));
const mythical = cosmetics.filter((p) => /mythical/i.test(p.type));
const rare = cosmetics.filter((p) => /rare/i.test(p.type));
const uncommon = cosmetics.filter((p) => /uncommon/i.test(p.type));
const legendary = cosmetics.filter((p) => /legendary/i.test(p.type));

function fillFrom(sources, n) {
  const out = [];
  const seen = new Set();
  for (const src of sources) {
    for (const row of src) {
      if (seen.has(row.hash)) continue;
      seen.add(row.hash);
      out.push(toItem(row, /arcana|immortal/i.test(row.type)));
      if (out.length >= n) return out;
    }
  }
  return out;
}

function treasureFromMarket(row, section, date, contentSources, count = 12) {
  const items = fillFrom(contentSources, count);
  // ensure at least something
  if (items.length < 6) {
    items.push(...fillFrom([cosmetics], 12 - items.length));
  }
  return {
    id: `treasure-${row.hash.replace(/\s+/g, "-").toLowerCase().slice(0, 48)}`,
    slug: row.hash
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, ""),
    name: row.name,
    image: img(row.icon),
    priceUsd: Math.max(0.5, Number(row.price) || 1),
    section,
    firstSaleDate: date,
    items,
  };
}

const named = (substr) => treasuresMarket.find((t) => t.name.includes(substr));

const official = [];
const defs = [
  [named("Immortal Treasure II 2022"), "current", "2022-08-15", [immortal, mythical, rare]],
  [named("Immortal Treasure I 2022"), "current", "2022-08-01", [immortal, mythical, uncommon]],
  [named("Crownfall Treasure I"), "current", "2024-02-20", [mythical, rare, uncommon, immortal]],
  [named("Trust of the Benefactor 2022"), "battlepass", "2022-08-20", [immortal, arcana, mythical]],
  [named("Trust of the Benefactor 2020"), "battlepass", "2020-08-20", [immortal, mythical, legendary]],
  [named("Trove Carafe 2019"), "battlepass", "2019-08-25", [immortal, mythical, rare]],
  [named("The International 2021 Lineage Treasure"), "battlepass", "2021-08-10", [mythical, rare, uncommon]],
  [named("Immortal Treasure II 2018"), "classic", "2018-08-15", [immortal, mythical, rare]],
  [named("Immortal Treasure I 2019"), "classic", "2019-08-10", [immortal, rare, uncommon]],
  [named("Immortal Treasure III 2020"), "classic", "2020-08-20", [immortal, mythical]],
  [named("Immortal Treasure II 2020"), "classic", "2020-08-15", [immortal, mythical, rare]],
  [named("Winter 2017 Treasure II"), "classic", "2017-12-20", [mythical, rare, uncommon]],
  [named("Treasure of the Eternal Alliance"), "classic", "2018-05-01", [uncommon, rare, mythical]],
  [named("Dead Reckoning Chest"), "classic", "2015-10-01", [rare, uncommon, mythical]],
  [named("Frostivus 2023 Treasure Chest"), "current", "2023-12-15", [rare, uncommon, mythical]],
  [named("Hallowed Chest of the Diretide"), "classic", "2020-10-31", [rare, uncommon]],
];

for (const [row, section, date, sources] of defs) {
  if (!row) continue;
  official.push(treasureFromMarket(row, section, date, sources, 14));
}

// Featured custom packs with curated contents
function pack(id, slug, name, priceUsd, coverFrom, filterSources, count) {
  const cover = byName(coverFrom) || treasuresMarket[0] || pool[0];
  const items = fillFrom(filterSources, count);
  return {
    id,
    slug,
    name,
    image: img(cover.icon),
    priceUsd,
    section: "featured",
    firstSaleDate: null,
    items,
  };
}

const pudgeItems = pool.filter((p) => /pudge/i.test(p.name));
const invokerItems = pool.filter((p) => /invoker|magus cypher/i.test(p.name));
const juggItems = pool.filter((p) => /juggernaut|bladeform|fiery soul/i.test(p.name));

const featured = [
  pack("custom-bust-lite", "bust-lite", "Bust Lite", 0.99, "Chest of Endless Days", [uncommon, rare], 18),
  pack("custom-bust-mid", "bust-mid", "Bust Mid", 4.99, "Winter 2017 Treasure II", [rare, mythical, uncommon], 16),
  pack("custom-arcana-vault", "arcana-vault", "Arcana Vault", 24.99, "Trust of the Benefactor 2022", [arcana, immortal], 12),
  pack("custom-immortal-rush", "immortal-rush", "Immortal Rush", 9.99, "Immortal Treasure II 2022", [immortal, mythical], 16),
  pack("custom-pudge-cache", "pudge-cache", "Pudge Cache", 3.99, "Immortal Treasure I 2019", [pudgeItems, rare, mythical], 14),
  pack(
    "custom-invoker-tome",
    "invoker-tome",
    "Invoker Tome",
    7.99,
    "Trust of the Benefactor 2020",
    [invokerItems, arcana, mythical],
    12,
  ),
  pack(
    "custom-jugg-edge",
    "jugg-edge",
    "Jugg Edge",
    6.99,
    "Immortal Treasure II 2018",
    [juggItems, mythical, rare],
    14,
  ),
  pack("custom-fifty-fifty", "fifty-fifty", "Fifty-Fifty", 14.99, "Trove Carafe 2019", [uncommon, arcana, immortal], 14),
  pack("custom-power-surge", "power-surge", "Power Surge", 19.99, "Crownfall Treasure I", [mythical, legendary, immortal], 16),
  pack("custom-mystery-cache", "mystery-cache", "Mystery Cache", 12.99, "The International 2021 Lineage Treasure", [rare, mythical, immortal], 18),
];

const catalog = {
  treasures: [...featured, ...official],
};

fs.mkdirSync("src/data", { recursive: true });
fs.writeFileSync("src/data/treasures.json", JSON.stringify(catalog, null, 2));
console.log(
  "wrote treasures",
  catalog.treasures.length,
  "items total",
  catalog.treasures.reduce((s, t) => s + t.items.length, 0),
);
