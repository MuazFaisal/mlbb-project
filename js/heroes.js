// MLBB hero database used by the advisor.
// Edit freely after balance patches. Format per hero:
//   name | lanes (gold, exp, mid, jungle, roam) | role | damage type (phys / magic) | tags
//
// Tags describe what the hero DOES (used to pick counters, items and tactics):
//   heal      lots of healing / lifesteal / regen        shield   gives itself or team shields
//   burst     kills fast in one combo                    crit     crit-based damage
//   aspd      basic-attack / attack-speed damage         tank     very high HP / defense
//   cc        lots of crowd control (stun, knock-up)     dash     very mobile, many dashes
//   poke      long range, damages from far away          late     scales hard into late game
//   early     strong in the first minutes                immobile few escapes, easy to catch
//   dive      jumps onto the backline                    engage   starts team fights
//   elusive   untargetable / CC-immune moments
// Counter tags (what the hero is GOOD AGAINST):
//   antiDash  stops or punishes dashes                   antiTank % HP / true damage, shreds tanks
//   antiHeal  built-in heal/shield reduction             antiPoke blocks projectiles
//   cleanse   removes CC from allies

const HERO_DATA = `
Layla|gold|Marksman|phys|poke late immobile
Miya|gold|Marksman|phys|aspd late immobile
Bruno|gold|Marksman|phys|crit burst
Clint|gold|Marksman|phys|early burst
Moskov|gold|Marksman|phys|aspd late
Karrie|gold|Marksman|phys|aspd antiTank
Irithel|gold|Marksman|phys|aspd crit
Hanabi|gold|Marksman|phys|late shield immobile
Claude|gold|Marksman|phys|aspd dash late
Kimmy|gold|Marksman|phys|poke
Granger|gold,jungle|Marksman|phys|burst crit early
Wanwan|gold|Marksman|phys|aspd dash elusive late
Popol and Kupa|gold|Marksman|phys|cc early
Brody|gold|Marksman|phys|burst early
Beatrix|gold|Marksman|phys|burst poke
Natan|gold|Marksman|magic|aspd dash late
Melissa|gold|Marksman|phys|aspd early
Yi Sun-shin|gold,jungle|Marksman|phys|poke late
Lesley|gold,jungle|Marksman|phys|crit poke burst
Roger|gold,jungle|Marksman|phys|burst
Ixia|gold|Marksman|phys|aspd heal late immobile
Harith|gold,mid|Mage|magic|dash shield
Balmond|exp,jungle|Fighter|phys|heal early
Alucard|exp,jungle|Fighter|phys|heal dash
Zilong|exp|Fighter|phys|aspd dive
Freya|exp|Fighter|phys|aspd shield
Chou|exp,roam|Fighter|phys|cc dash elusive antiDash
Sun|exp|Fighter|phys|aspd late
Alpha|exp,jungle|Fighter|phys|heal antiTank
Ruby|exp|Fighter|phys|heal cc
Hilda|exp,roam|Fighter|phys|early tank
Lapu-Lapu|exp|Fighter|phys|burst
Argus|exp|Fighter|phys|late elusive
Jawhead|exp,roam|Fighter|phys|cc dive
Martis|exp,jungle|Fighter|phys|early burst dash
Aldous|exp|Fighter|phys|late burst
Leomord|exp,jungle|Fighter|phys|dive late
Thamuz|exp|Fighter|phys|heal antiTank
Minsitthar|exp,roam|Fighter|phys|cc antiDash
Badang|exp|Fighter|phys|cc burst
Guinevere|exp|Fighter|magic|burst cc dash
Terizla|exp|Fighter|phys|cc tank
X.Borg|exp|Fighter|phys|poke antiTank
Dyrroth|exp|Fighter|phys|burst early antiTank
Masha|exp|Fighter|phys|tank antiTank
Silvanna|exp|Fighter|magic|cc
Yu Zhong|exp|Fighter|phys|heal dive
Khaleed|exp|Fighter|phys|heal
Paquito|exp|Fighter|phys|burst dash
Phoveus|exp|Fighter|magic|heal antiDash
Aulus|exp|Fighter|phys|late
Yin|exp,jungle|Fighter|phys|burst
Cici|exp|Fighter|phys|dash heal elusive
Esmeralda|exp|Tank|magic|shield heal antiTank
Benedetta|exp|Assassin|phys|elusive dash burst
Arlott|exp|Fighter|phys|dash cc burst
Lukas|exp|Fighter|phys|heal tank cc
Gatotkaca|exp,roam|Tank|magic|tank cc engage
Uranus|exp|Tank|magic|heal tank
Edith|exp,roam|Tank|phys|tank cc
Barats|exp,jungle|Tank|phys|tank cc heal
Alice|exp,jungle|Mage|magic|heal tank dive
Saber|jungle|Assassin|phys|burst antiDash
Karina|jungle|Assassin|magic|burst
Fanny|jungle|Assassin|phys|dash elusive burst
Hayabusa|jungle|Assassin|phys|dash elusive burst
Natalia|jungle,roam|Assassin|phys|burst dive
Lancelot|jungle|Assassin|phys|dash elusive burst
Helcurt|jungle|Assassin|phys|burst dive
Gusion|jungle,mid|Assassin|magic|burst dash
Hanzo|jungle|Assassin|phys|late
Ling|jungle|Assassin|phys|dash elusive late crit
Aamon|jungle|Assassin|magic|burst elusive
Joy|jungle|Assassin|magic|dash elusive
Nolan|jungle|Assassin|phys|burst dash
Harley|jungle,mid|Assassin|magic|burst
Fredrinn|jungle,exp|Tank|phys|tank heal cc
Baxia|jungle,roam|Tank|magic|tank antiHeal
Akai|jungle,roam|Tank|phys|tank cc
Bane|jungle,exp|Fighter|phys|early poke
Selena|mid,roam|Mage|magic|burst cc poke
Eudora|mid|Mage|magic|burst cc immobile
Aurora|mid|Mage|magic|burst cc immobile
Vexana|mid|Mage|magic|burst cc immobile
Nana|mid,roam|Mage|magic|cc poke
Cyclops|mid|Mage|magic|burst early
Lylia|mid|Mage|magic|poke
Pharsa|mid|Mage|magic|poke
Odette|mid|Mage|magic|burst cc immobile
Lunox|mid|Mage|magic|burst antiTank
Kagura|mid|Mage|magic|burst dash
Kadita|mid,roam|Mage|magic|burst cc
Cecilion|mid|Mage|magic|late poke antiTank
Luo Yi|mid|Mage|magic|cc poke
Yve|mid|Mage|magic|poke cc
Valir|mid|Mage|magic|poke cc
Xavier|mid|Mage|magic|poke cc
Novaria|mid|Mage|magic|poke
Zhask|mid|Mage|magic|poke
Chang'e|mid|Mage|magic|poke immobile
Valentina|mid|Mage|magic|elusive shield
Vale|mid|Mage|magic|burst cc
Gord|mid|Mage|magic|poke immobile
Zhuxin|mid|Mage|magic|cc
Faramis|mid,roam|Support|magic|heal
Tigreal|roam|Tank|phys|tank cc engage
Franco|roam|Tank|phys|tank cc antiDash
Johnson|roam|Tank|phys|tank cc engage
Minotaur|roam|Tank|phys|tank cc heal engage
Lolita|roam|Tank|phys|tank cc antiPoke
Grock|roam|Tank|phys|tank cc
Hylos|roam|Tank|magic|tank cc heal
Belerick|roam|Tank|magic|tank cc
Khufra|roam|Tank|phys|tank cc antiDash
Atlas|roam|Tank|magic|tank cc engage
Carmilla|roam|Support|magic|cc tank
Gloo|roam,exp|Tank|magic|tank cc heal
Chip|roam|Support|phys|engage
Kaja|roam|Support|magic|cc antiDash
Estes|roam|Support|magic|heal
Angela|roam|Support|magic|heal shield
Rafaela|roam|Support|magic|heal
Floryn|roam|Support|magic|heal
Mathilda|roam|Support|magic|dash shield
Diggie|roam|Support|magic|cleanse
Hirara|jungle|Assassin|phys|burst dash elusive
Julian|jungle|Assassin|magic|burst dash cc elusive
Kalea|roam|Support|phys|cc engage heal
Marcel|roam|Support|phys|tank cc engage
Obsidia|gold|Marksman|phys|burst dash
Sora|exp|Fighter|phys|burst dash cc elusive
Suyou|jungle|Assassin|phys|burst dash
Zetian|mid|Mage|magic|burst cc poke
`;

const HEROES = HERO_DATA.trim().split("\n").map((line) => {
  const [name, lanes, role, dmg, tags] = line.split("|").map((s) => s.trim());
  return { name, lanes: lanes.split(","), role, dmg, tags: tags ? tags.split(/\s+/) : [] };
});

// Well-known specific counters (enemy -> heroes that beat them).
// These add on top of the tag-based scoring.
const HARD_COUNTERS = {
  "Fanny": ["Saber", "Kaja", "Khufra", "Franco", "Minsitthar", "Phoveus"],
  "Ling": ["Saber", "Khufra", "Minsitthar", "Phoveus", "Kaja"],
  "Lancelot": ["Saber", "Kaja", "Chou", "Khufra"],
  "Hayabusa": ["Saber", "Kaja", "Chou", "Franco"],
  "Wanwan": ["Minsitthar", "Khufra", "Saber", "Kaja"],
  "Esmeralda": ["Baxia", "Karrie", "Dyrroth"],
  "Estes": ["Baxia", "Saber", "Helcurt"],
  "Uranus": ["Baxia", "Karrie", "Dyrroth", "Lunox"],
  "Alucard": ["Baxia", "Chou", "Saber"],
  "Benedetta": ["Minsitthar", "Khufra", "Kaja"],
  "Joy": ["Minsitthar", "Khufra", "Phoveus", "Kaja"],
  "Paquito": ["Minsitthar", "Phoveus", "Khufra"],
  "Pharsa": ["Lolita", "Saber", "Hayabusa"],
  "Layla": ["Saber", "Natalia", "Helcurt", "Lolita"],
  "Miya": ["Saber", "Natalia", "Helcurt", "Karina"],
  "Eudora": ["Saber", "Natalia", "Gusion"],
  "Moskov": ["Saber", "Natalia", "Lancelot"],
  "Cecilion": ["Saber", "Helcurt", "Natalia", "Gusion"],
  "Atlas": ["Diggie", "Valentina"],
  "Tigreal": ["Diggie", "Valentina"],
  "Franco": ["Diggie", "Lolita"],
  "Kaja": ["Diggie", "Valentina"],
};

// Default core builds. The last 1-2 slots should be swapped for counter items.
const CORE_BUILDS = {
  "Marksman-phys": ["Swift Boots", "Windtalker", "Berserker's Fury", "Haas's Claws", "Blade of Despair", "Malefic Gun"],
  "Marksman-magic": ["Swift Boots", "Glowing Wand", "Holy Crystal", "Genius Wand", "Blood Wings", "Divine Glaive"],
  "Fighter-phys": ["Warrior Boots", "War Axe", "Hunter Strike", "Queen's Wings", "Malefic Roar", "Oracle"],
  "Fighter-magic": ["Warrior Boots", "Starlium Scythe", "Concentrated Energy", "Oracle", "Radiant Armor", "Immortality"],
  "Assassin-phys": ["Jungle boots (Retribution)", "Hunter Strike", "Blade of the Heptaseas", "Blade of Despair", "Malefic Roar", "Immortality"],
  "Assassin-magic": ["Jungle boots (Retribution)", "Concentrated Energy", "Holy Crystal", "Genius Wand", "Divine Glaive", "Immortality"],
  "Mage-magic": ["Arcane Boots", "Enchanted Talisman", "Lightning Truncheon", "Genius Wand", "Holy Crystal", "Divine Glaive"],
  "Tank-phys": ["Roam boots", "Dominance Ice", "Antique Cuirass", "Athena's Shield", "Oracle", "Immortality"],
  "Tank-magic": ["Roam boots", "Cursed Helmet", "Dominance Ice", "Athena's Shield", "Oracle", "Immortality"],
  "Support-magic": ["Roam boots", "Fleeting Time", "Enchanted Talisman", "Oracle", "Athena's Shield", "Immortality"],
  "Support-phys": ["Roam boots", "Dominance Ice", "Antique Cuirass", "Athena's Shield", "Oracle", "Immortality"],
};

// Builds for your main heroes (override the role default above).
const HERO_BUILDS = {
  "Freya": ["Warrior Boots", "Corrosion Scythe", "War Axe", "Golden Staff", "Queen's Wings", "Malefic Roar"],
  "Esmeralda": ["Warrior Boots", "Feather of Heaven", "Starlium Scythe", "Concentrated Energy", "Athena's Shield", "Antique Cuirass"],
  "Tigreal": ["Roam boots", "Dominance Ice", "Antique Cuirass", "Athena's Shield", "Guardian Helmet", "Immortality"],
  "Atlas": ["Roam boots", "Fleeting Time", "Dominance Ice", "Athena's Shield", "Antique Cuirass", "Immortality"],
};

// Quick tips for your main heroes.
const HERO_TIPS = {
  "Freya": "Stack Sacred Orbs before you fight. Jump on the marksman or mage with skill 1, then ult for the extra attack speed.",
  "Esmeralda": "Steal enemy shields with your passive. Fight long trades — you win them. Weak to anti-heal (Baxia, Dominance Ice, Sea Halberd).",
  "Tigreal": "Ult only when 3+ enemies are close together. Flicker + ult from a bush is your best engage. Stay alive for the next fight.",
  "Atlas": "Ult from a bush or behind a wall. Tell your team before you go in. Save Flicker to reach the backline.",
};

// Starting hero pool (you can change it in the My heroes tab).
const DEFAULT_POOL = ["Freya", "Esmeralda", "Tigreal", "Atlas"];

// ---------- Merge downloaded hero snapshot (js/hero-snapshot.js) ----------
// Adds heroes missing from HERO_DATA (new releases) and the in-game counter lists.
const SNAP_COUNTERS = {}; // hero -> heroes that counter it
const HERO_IDS = {};      // hero name -> game hero ID (used for live stats)
if (typeof HERO_SNAPSHOT !== "undefined") {
  const have = new Set(HEROES.map((h) => h.name));
  HERO_SNAPSHOT.heroes.forEach((s) => {
    HERO_IDS[s.name] = s.id;
    SNAP_COUNTERS[s.name] = s.counteredBy;
    if (!have.has(s.name)) {
      const role = s.roles[0] || "Fighter";
      HEROES.push({ name: s.name, lanes: s.lanes.length ? s.lanes : ["exp"], role,
        dmg: ["Mage", "Support"].includes(role) ? "magic" : "phys", tags: [], newHero: true });
    }
  });
  HEROES.sort((a, b) => a.name.localeCompare(b.name));
}
const HERO_BY_ID = Object.fromEntries(Object.entries(HERO_IDS).map(([n, id]) => [id, n]));
const countersOf = (enemy) => [...new Set([...(HARD_COUNTERS[enemy] || []), ...(SNAP_COUNTERS[enemy] || [])])];
