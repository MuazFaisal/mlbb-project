// Advisor logic: hero picks, items, battle spells and tactics from the draft.

const byName = Object.fromEntries(HEROES.map((h) => [h.name, h]));

function countTags(heroes) {
  const c = { phys: 0, magic: 0 };
  heroes.forEach((h) => {
    c[h.dmg]++;
    h.tags.forEach((t) => (c[t] = (c[t] || 0) + 1));
    c["role:" + h.role] = (c["role:" + h.role] || 0) + 1;
  });
  return c;
}
const n = (c, t) => c[t] || 0;

// ---------- Hero picks ----------
function recommendHeroes({ enemies, allies, lane, myPool, live = {} }) {
  const e = countTags(enemies);
  const a = countTags(allies);
  const taken = new Set([...enemies, ...allies].map((h) => h.name));
  const enemyBackline = enemies.filter((h) => ["Marksman", "Mage", "Support"].includes(h.role));
  const immobileBack = enemyBackline.filter((h) => h.tags.includes("immobile")).length;

  const results = HEROES.filter((h) => h.lanes.includes(lane) && !taken.has(h.name)).map((h) => {
    let score = 0;
    const why = [];
    const add = (pts, text) => { score += pts; why.push(text); };
    const has = (t) => h.tags.includes(t);

    enemies.forEach((en) => {
      const manual = (HARD_COUNTERS[en.name] || []).includes(h.name);
      const game = (SNAP_COUNTERS[en.name] || []).includes(h.name);
      if (manual || game) add(manual && game ? 5 : manual ? 4 : 3, `counters ${en.name}`);
      const inc = (live[en.name] || {})[h.name];
      if (inc > 0) add(Math.min(5, Math.max(1, Math.round(inc * 100))), `+${(inc * 100).toFixed(1)}% win rate vs ${en.name}`);
    });
    if (n(e, "dash") + n(e, "elusive") >= 2 && has("antiDash")) add(3, "stops their dashes");
    if (n(e, "heal") + n(e, "shield") >= 2 && has("antiHeal")) add(3, "cuts their heals/shields");
    if (n(e, "poke") >= 2 && has("antiPoke")) add(3, "blocks their poke");
    if (n(e, "poke") >= 2 && (has("engage") || has("dive"))) add(2, "can jump on their poke");
    if (n(e, "cc") >= 3 && has("cleanse")) add(3, "cleanses their CC");
    if (n(e, "cc") >= 3 && has("elusive")) add(2, "can dodge their CC");
    if (n(e, "tank") >= 2 && has("antiTank")) add(3, "shreds their tanks");
    if (immobileBack >= 1 && (has("burst") || has("dive")) && ["Assassin", "Fighter"].includes(h.role))
      add(2, "can catch their immobile backline");
    if (n(e, "late") >= 2 && has("early")) add(2, "wins early before they scale");
    if (n(e, "early") >= 2 && has("late")) add(1, "outscales their early game");
    if (n(e, "dive") + n(e, "role:Assassin") >= 2 && (has("cc") || has("shield"))) add(1, "peels their divers");
    if (n(e, "dive") + n(e, "role:Assassin") >= 2 && has("immobile")) add(-2, "easy target for their divers");

    // Team needs
    if (allies.length) {
      if (h.dmg === "magic" && a.magic === 0 && a.phys >= 2) add(1, "team needs magic damage");
      if (h.dmg === "phys" && a.phys === 0 && a.magic >= 2) add(1, "team needs physical damage");
      if (has("tank") && n(a, "tank") === 0) add(1, "team needs a frontline");
    }
    if (myPool.has(h.name)) add(2, "in your hero pool");
    return { hero: h, score, why };
  });

  results.sort((x, y) => y.score - x.score || x.hero.name.localeCompare(y.hero.name));
  // Top 6, plus your own heroes for this lane so you always see how they match up
  const top = results.slice(0, 6);
  results.slice(6).forEach((r) => { if (myPool.has(r.hero.name)) top.push(r); });
  return top;
}

// ---------- Items ----------
function recommendItems({ me, enemies, lane }) {
  const e = countTags(enemies);
  const role = me.role;
  const key = `${role}-${me.dmg}`;
  const core = [...(HERO_BUILDS[me.name] || CORE_BUILDS[key] || CORE_BUILDS[`${role}-phys`] || CORE_BUILDS["Fighter-phys"])];
  const counters = [];
  const add = (item, why) => { if (!counters.find((c) => c.item === item)) counters.push({ item, why }); };
  const isTanky = ["Tank", "Support"].includes(role) || me.tags.includes("tank");
  const isCarry = ["Marksman", "Mage", "Assassin"].includes(role);

  // Anti-heal
  if (n(e, "heal") + n(e, "shield") >= 1) {
    if (isTanky) add("Dominance Ice", "cuts their healing and shields");
    else if (me.dmg === "magic") add("Necklace of Durance", "cuts their healing (anti-heal)");
    else add("Sea Halberd", "cuts their healing (anti-heal)");
  }
  // Their tanks / defense
  if (n(e, "tank") >= 2) {
    if (me.dmg === "magic") { add("Divine Glaive", "magic penetration vs tanks"); add("Glowing Wand", "% HP burn vs tanks"); }
    else if (role === "Marksman") { add("Malefic Gun", "armor penetration vs tanks"); add("Demon Hunter Sword", "% HP damage vs tanks"); }
    else add("Malefic Roar", "armor penetration vs tanks");
  }
  // Defense vs their damage mix
  if (e.magic >= 2) {
    add("Athena's Shield", `${e.magic} magic damage heroes on their team`);
    if (n(e, "burst") >= 1 && !isTanky && me.dmg === "magic") add("Winter Crown", "freeze yourself to dodge their burst");
    if (isTanky && e.magic >= 3) add("Radiant Armor", "high magic defense vs sustained magic damage");
  }
  if (e.phys >= 3) {
    if (isTanky || role === "Fighter") add("Antique Cuirass", "cuts their physical attack");
    if (role === "Marksman") add("Wind of Nature", "blocks physical burst for 2 seconds");
    if (role === "Fighter" || role === "Assassin") add("Queen's Wings", "survive physical burst");
  }
  if (n(e, "crit") + n(e, "aspd") >= 2) {
    if (isTanky || role === "Fighter") add("Blade Armor", "reflects damage, cuts crit");
    if (isTanky) add("Dominance Ice", "slows their attack speed");
    if (role === "Marksman") add("Wind of Nature", "blocks their marksman burst");
  }
  if ((n(e, "burst") >= 2 || n(e, "role:Assassin") >= 2) && isCarry) add("Immortality", "revive vs their burst / assassins");

  // Boots
  let bootIdx = core.findIndex((i) => /Boots|boots/.test(i));
  // Lane-aware boots: roam/jungle boots only in their lane
  if (bootIdx >= 0 && lane === "roam" && !/Roam/.test(core[bootIdx])) core[bootIdx] = "Roam boots";
  else if (bootIdx >= 0 && lane === "jungle" && !/Jungle/.test(core[bootIdx])) core[bootIdx] = "Jungle boots (Retribution)";
  else if (bootIdx >= 0 && !["roam", "jungle"].includes(lane) && /Roam|Jungle/.test(core[bootIdx])) core[bootIdx] = "Warrior Boots";
  if (bootIdx >= 0 && !/Jungle|Roam/.test(core[bootIdx])) {
    if (n(e, "cc") >= 3 || e.magic >= 3) core[bootIdx] = "Tough Boots";
    else if (e.phys >= 4) core[bootIdx] = "Warrior Boots";
  }

  // Swap the last core slots for the top counters
  const swaps = counters.filter((c) => !core.includes(c.item)).slice(0, 2);
  const final = [...core];
  swaps.forEach((s, i) => (final[final.length - 1 - i] = s.item));
  return { final, counters, core };
}

// ---------- Battle spells ----------
function recommendSpells({ me, lane, enemies }) {
  const e = countTags(enemies);
  const s = [];
  if (lane === "jungle") s.push(["Retribution", "needed to farm the jungle"]);
  const divers = n(e, "dive") + n(e, "role:Assassin");
  if (n(e, "cc") >= 3 && ["Marksman", "Mage", "Assassin"].includes(me.role)) s.push(["Purify", "their team has a lot of CC"]);
  if (lane === "gold" && divers >= 2) s.push(["Aegis", "survive their divers"]);
  if (lane === "exp") s.push(["Vengeance", "punishes them for focusing you"], ["Petrify", "extra CC when you engage"]);
  if (lane === "roam") s.push(["Flicker", "start or save fights"], ["Petrify", "extra team-fight CC"]);
  if (lane === "mid") s.push(["Flicker", "escape or reposition"], ["Flameshot", "knock back divers, finish kills"]);
  if (lane === "gold") s.push(["Flicker", "escape"], ["Inspire", "more damage in fights"]);
  const seen = new Set();
  return s.filter(([name]) => !seen.has(name) && seen.add(name)).slice(0, 3);
}

// ---------- Tactics ----------
function recommendTactics({ enemies, allies, me }) {
  const e = countTags(enemies);
  const a = countTags(allies.concat(me ? [me] : []));
  const t = [];
  const divers = n(e, "dive") + n(e, "role:Assassin");

  if (n(e, "late") >= 2) t.push(["End early", "They scale late. Invade their jungle, take the Turtles, group at 8–10 min and push towers."]);
  if (n(e, "early") >= 2) t.push(["Survive the early game", "They are strong early. Play safe for 5–6 min, ward bushes, farm, and fight after your core items."]);
  if (divers >= 2) t.push(["Protect the backline", "They have divers. Marksman and mage stay behind the tank. Never face-check bushes. Keep Flicker / Aegis up."]);
  if (n(e, "poke") >= 2) t.push(["Hard engage", "They poke from far away. Don't stand in long sieges — flank through the bushes and jump on them."]);
  if (n(e, "heal") >= 2) t.push(["Anti-heal on 2+ players", "They heal a lot. At least two players buy anti-heal. Burst one target at a time."]);
  if (n(e, "cc") >= 3) t.push(["Spread out", "Heavy CC team. Don't clump up vs big AoE ults. Carries consider Purify or Tough Boots."]);
  if (n(e, "tank") >= 2) t.push(["Ignore the tanks", "They are tanky. Kite the tanks, focus damage on their marksman / mage, build % HP and penetration."]);
  if (enemies.length >= 4 && n(e, "tank") === 0 && n(e, "role:Tank") === 0) t.push(["They have no frontline", "No tank on their side. Engage first and kill squishies fast."]);
  const immobile = enemies.filter((h) => h.tags.includes("immobile")).map((h) => h.name);
  if (immobile.length) t.push(["Pick off immobile heroes", `${immobile.join(", ")} ${immobile.length>1?"have":"has"} weak escapes. Gank them in their lane and focus them in fights.`]);
  const dashers = enemies.filter((h) => h.tags.includes("dash") || h.tags.includes("elusive")).map((h) => h.name);
  if (dashers.length >= 2) t.push(["Save CC for the dashers", `Hold your stun for ${dashers.join(", ")} after their dash, not before.`]);

  // Ally checks
  if (allies.length + (me ? 1 : 0) >= 3) {
    if (n(a, "tank") === 0) t.push(["Your team has no tank", "Play together and avoid 5v5 face-to-face fights. Pick fights at objectives with vision."]);
    if (a.magic === 0) t.push(["Your team has no magic damage", "Enemy will stack armor. Carries need penetration items."]);
    if (a.phys === 0) t.push(["Your team has no physical damage", "Enemy will stack magic defense. Use magic penetration items."]);
  }
  if (!t.length) t.push(["Standard plan", "Farm safely, rotate for Turtle at 2:00, Lord after 8:00. Win fights with vision and numbers."]);
  return t;
}
