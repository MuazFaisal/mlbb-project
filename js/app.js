// UI: draft board, results, match log, hero pool. Data is saved on this phone only (localStorage).

const LANES = [["gold", "Gold"], ["exp", "EXP"], ["mid", "Mid"], ["jungle", "Jungle"], ["roam", "Roam"]];
const ROLES = ["All", "Tank", "Fighter", "Assassin", "Mage", "Marksman", "Support"];
const MAX = { enemy: 5, ally: 4, me: 1 };

const store = {
  get(k, d) { try { const v = localStorage.getItem("mlbb:" + k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem("mlbb:" + k, JSON.stringify(v)); } catch {} },
};

const state = {
  lane: store.get("lane", "gold"),
  side: "enemy",
  role: "All",
  draft: { enemy: [], ally: [], me: [] },
  pool: new Set(store.get("pool", DEFAULT_POOL)),
  log: store.get("log", []),
  rank: store.get("rank", "mythic"),
  live: store.get("live", {}), // enemy -> { t, rank, data: { counterName: winRateIncrease } }
  liveStatus: {},              // enemy -> "ok" | "fail" | "loading"
};

// ---------- Live stats (Rone Arena API) ----------
const API_BASES = ["https://arena.rone.dev/api", "https://arena.fastapicloud.dev/api"];
const DAY = 24 * 3600 * 1000;
function liveFor(enemies) {
  const out = {};
  enemies.forEach((n) => { const c = state.live[n]; if (c && c.rank === state.rank) out[n] = c.data; });
  return out;
}
async function fetchLive(name) {
  const c = state.live[name];
  if (c && c.rank === state.rank && Date.now() - c.t < DAY) { state.liveStatus[name] = "ok"; return; }
  const id = HERO_IDS[name];
  if (!id || state.liveStatus[name] === "loading") return;
  state.liveStatus[name] = "loading"; renderLiveStatus();
  for (const base of API_BASES) {
    try {
      const r = await fetch(`${base}/heroes/${id}/counters?rank=${state.rank}&days=7&size=1`);
      const j = await r.json();
      const rec = j && j.code === 0 && j.data.records[0];
      if (!rec) continue;
      const data = {};
      (rec.data.sub_hero || []).forEach((x) => { const n = HERO_BY_ID[x.heroid]; if (n) data[n] = x.increase_win_rate; });
      state.live[name] = { t: Date.now(), rank: state.rank, data };
      store.set("live", state.live);
      state.liveStatus[name] = "ok";
      renderResults();
      return;
    } catch {}
  }
  state.liveStatus[name] = c ? "ok" : "fail"; // keep older saved data if we have it
  renderResults();
}
function renderLiveStatus() {
  const box = document.getElementById("liveStatus"); if (!box) return;
  const en = state.draft.enemy;
  if (!en.length) { box.textContent = ""; return; }
  const ok = en.filter((n) => state.liveStatus[n] === "ok").length;
  const loading = en.some((n) => state.liveStatus[n] === "loading");
  const fail = en.filter((n) => state.liveStatus[n] === "fail");
  box.textContent = loading ? "Loading live win rates…"
    : `Live win rates (${state.rank}, last 7 days): ${ok}/${en.length} heroes` + (fail.length ? ` — not available now for ${fail.join(", ")} (API busy, try again later)` : "");
}

const $ = (s) => document.querySelector(s);
const el = (tag, attrs = {}, html = "") => Object.assign(document.createElement(tag), attrs, html ? { innerHTML: html } : {});
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

// ---------- Tabs ----------
document.querySelectorAll("nav button").forEach((b) =>
  b.addEventListener("click", () => {
    document.querySelectorAll("nav button").forEach((x) => x.classList.toggle("on", x === b));
    document.querySelectorAll("section.tab").forEach((s) => s.classList.toggle("on", s.id === "tab-" + b.dataset.tab));
    if (b.dataset.tab === "log") renderLog();
    if (b.dataset.tab === "pool") renderPool();
  })
);

// ---------- Draft board ----------
function renderLanes() {
  const box = $("#lanes"); box.innerHTML = "";
  LANES.forEach(([k, label]) => {
    const b = el("button", { className: "chip" + (state.lane === k ? " on" : ""), textContent: label });
    b.onclick = () => { state.lane = k; store.set("lane", k); renderLanes(); renderResults(); };
    box.append(b);
  });
}
function renderRank() {
  const sel = document.getElementById("rank");
  sel.value = state.rank;
  sel.onchange = () => { state.rank = sel.value; store.set("rank", sel.value); state.liveStatus = {}; renderResults(); };
}
function renderRoles() {
  const box = $("#roles"); box.innerHTML = "";
  ROLES.forEach((r) => {
    const b = el("button", { className: "chip" + (state.role === r ? " on" : ""), textContent: r });
    b.onclick = () => { state.role = r; renderRoles(); renderGrid(); };
    box.append(b);
  });
}
document.querySelectorAll(".slots .lbl").forEach((l) =>
  l.addEventListener("click", () => { state.side = l.dataset.side; renderSlots(); })
);

function renderSlots() {
  document.querySelectorAll(".slots .lbl").forEach((l) => l.classList.toggle("on", l.dataset.side === state.side));
  ["enemy", "ally", "me"].forEach((side) => {
    const row = $("#row-" + side); row.innerHTML = "";
    const list = state.draft[side];
    if (!list.length) row.append(el("span", { className: "empty", textContent: side === "me" ? "Your hero (optional)" : `0 / ${MAX[side]}` }));
    list.forEach((name) => {
      const p = el("button", { className: "pill " + side, textContent: name });
      p.onclick = () => { state.draft[side] = list.filter((x) => x !== name); refresh(); };
      row.append(p);
    });
  });
}

function usedNames() { return new Set([...state.draft.enemy, ...state.draft.ally, ...state.draft.me]); }

function renderGrid() {
  const q = $("#search").value.trim().toLowerCase();
  const used = usedNames();
  const grid = $("#grid"); grid.innerHTML = "";
  HEROES.filter((h) => (state.role === "All" || h.role === state.role) && h.name.toLowerCase().includes(q)).forEach((h) => {
    const b = el("button", { className: "hero" + (used.has(h.name) ? " used" : "") + (state.pool.has(h.name) ? " pool" : "") }, `${esc(h.name)}<small>${h.role}${h.newHero ? " · new" : ""}</small>`);
    b.onclick = () => addHero(h.name);
    grid.append(b);
  });
}

function addHero(name) {
  if (usedNames().has(name)) return;
  const side = state.side;
  if (side === "me") state.draft.me = [name];
  else {
    if (state.draft[side].length >= MAX[side]) return;
    state.draft[side].push(name);
    if (state.draft[side].length >= MAX[side] && side === "enemy") state.side = "ally";
  }
  $("#search").value = "";
  refresh();
}
$("#search").addEventListener("input", renderGrid);
$("#reset").onclick = () => { state.draft = { enemy: [], ally: [], me: [] }; state.side = "enemy"; refresh(); };

// ---------- Results ----------
function renderResults() {
  const box = $("#results"); box.innerHTML = "";
  const enemies = state.draft.enemy.map((n) => byName[n]);
  const allies = state.draft.ally.map((n) => byName[n]);
  const me = state.draft.me.length ? byName[state.draft.me[0]] : null;
  const laneLabel = LANES.find((l) => l[0] === state.lane)[1];

  state.draft.enemy.forEach((n) => { if (!state.liveStatus[n]) fetchLive(n); });
  if (enemies.length) { box.append(el("p", { id: "liveStatus", className: "muted", style: "margin:0 0 8px" })); renderLiveStatus(); }

  if (!enemies.length && !me) {
    box.append(el("div", { className: "card" }, `<p class="muted">Add the enemy heroes as they get picked. Suggestions show up here.</p>`));
    return;
  }

  // Picks
  if (!me && enemies.length) {
    const picks = recommendHeroes({ enemies, allies, lane: state.lane, myPool: state.pool, live: liveFor(state.draft.enemy) });
    const c = el("div", { className: "card" }, `<h2>Best picks for ${laneLabel}</h2>`);
    picks.forEach((p) => {
      const row = el("div", { className: "pick" },
        `<div class="sc">${p.score > 0 ? "+" + p.score : p.score}</div>
         <div><b>${esc(p.hero.name)}</b><div class="why">${p.why.length ? esc(p.why.join(" · ")) : "solid pick for this lane"}</div></div>`);
      const btn = el("button", { className: "btn", textContent: "Pick" });
      btn.onclick = () => { state.draft.me = [p.hero.name]; refresh(); };
      row.append(btn);
      c.append(row);
    });
    box.append(c);
  }

  if (me) {
    const it = recommendItems({ me, enemies, lane: state.lane });
    const counterSet = new Set(it.counters.map((x) => x.item));
    const c = el("div", { className: "card" }, `<h2>Build for ${esc(me.name)}</h2>`);
    const ol = el("ol", { className: "items" });
    it.final.forEach((i) => ol.append(el("li", { className: counterSet.has(i) ? "counter" : "", textContent: i })));
    c.append(ol);
    if (HERO_TIPS[me.name]) c.append(el("p", { style: "margin:10px 0 0" }, `<b>Tip:</b> ${esc(HERO_TIPS[me.name])}`));
    if (it.counters.length) {
      c.append(el("p", { className: "muted", style: "margin:10px 0 4px" }, "Gold border = counter item already put in your build. Other counter items you can swap in:"));
      const ul = el("ul", { className: "plain" });
      it.counters.forEach((x) => ul.append(el("li", {}, `<b>${esc(x.item)}</b> — <span class="muted">${esc(x.why)}</span>`)));
      c.append(ul);
    }
    box.append(c);

    const sp = recommendSpells({ me, lane: state.lane, enemies });
    const s = el("div", { className: "card" }, `<h2>Battle spell</h2>`);
    const ul = el("ul", { className: "plain" });
    sp.forEach(([name, why]) => ul.append(el("li", {}, `<b>${name}</b> — <span class="muted">${why}</span>`)));
    s.append(ul);
    box.append(s);
  }

  if (enemies.length) {
    const tc = el("div", { className: "card" }, `<h2>Game plan</h2>`);
    recommendTactics({ enemies, allies, me }).forEach(([title, text]) =>
      tc.append(el("div", { className: "tactic" }, `<b>${esc(title)}</b><div>${esc(text)}</div>`)));
    box.append(tc);
  }

  if (me && enemies.length) {
    const save = el("div", { className: "card" }, `<h2>After the match</h2><textarea id="note" placeholder="Note (optional): what worked, what didn't"></textarea>`);
    const acts = el("div", { className: "actions" });
    const w = el("button", { className: "btn win", textContent: "Save as WIN" });
    const l = el("button", { className: "btn lose", textContent: "Save as LOSS" });
    w.onclick = () => saveMatch(true); l.onclick = () => saveMatch(false);
    acts.append(w, l); save.append(acts);
    box.append(save);
  }
}

function saveMatch(win) {
  state.log.unshift({
    date: new Date().toISOString(), lane: state.lane, hero: state.draft.me[0],
    enemies: [...state.draft.enemy], allies: [...state.draft.ally], win, note: ($("#note") || {}).value || "",
  });
  store.set("log", state.log);
  state.draft = { enemy: [], ally: [], me: [] }; state.side = "enemy";
  refresh();
  alert(win ? "Saved: WIN 🎉" : "Saved: LOSS. Check Match log for patterns.");
}

// ---------- Log ----------
const pct = (w, t) => (t ? Math.round((w / t) * 100) + "%" : "–");
function renderLog() {
  const log = state.log;
  const wins = log.filter((m) => m.win).length;
  $("#stats").innerHTML = `<div class="stat"><b>${log.length}</b>matches</div><div class="stat"><b class="w">${wins}</b>wins</div><div class="stat"><b>${pct(wins, log.length)}</b>win rate</div>`;

  const agg = (keyFn) => {
    const m = {};
    log.forEach((x) => [].concat(keyFn(x)).forEach((k) => { m[k] = m[k] || { w: 0, t: 0 }; m[k].t++; if (x.win) m[k].w++; }));
    return m;
  };
  const heroes = Object.entries(agg((x) => x.hero)).sort((a, b) => b[1].t - a[1].t);
  $("#byHero").innerHTML = heroes.length
    ? `<table><tr><th>Hero</th><th>Games</th><th>Win rate</th></tr>${heroes.map(([h, s]) => `<tr><td>${esc(h)}</td><td>${s.t}</td><td>${pct(s.w, s.t)}</td></tr>`).join("")}</table>`
    : `<p class="muted">No matches saved yet.</p>`;

  const foes = Object.entries(agg((x) => x.enemies)).map(([h, s]) => [h, s, s.t - s.w]).filter((x) => x[2] > 0).sort((a, b) => b[2] - a[2]).slice(0, 8);
  $("#nemesis").innerHTML = foes.length
    ? `<table><tr><th>Enemy</th><th>Losses</th><th>Faced</th><th>Counters</th></tr>${foes.map(([h, s, l]) => `<tr><td>${esc(h)}</td><td class="l">${l}</td><td>${s.t}</td><td class="muted">${esc(countersOf(h).slice(0, 3).join(", ") || "–")}</td></tr>`).join("")}</table>`
    : `<p class="muted">No losses yet.</p>`;

  const box = $("#matches"); box.innerHTML = "";
  if (!log.length) box.append(el("p", { className: "muted", textContent: "Save a match from the Draft tab." }));
  log.slice(0, 50).forEach((m, i) => {
    const d = new Date(m.date);
    const row = el("div", { className: "tactic" },
      `<span class="${m.win ? "w" : "l"}">${m.win ? "WIN" : "LOSS"}</span> · <b>${esc(m.hero)}</b> <span class="muted">(${m.lane}) ${d.toLocaleDateString()} ${d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
       <div class="muted">vs ${esc(m.enemies.join(", "))}</div>${m.note ? `<div>${esc(m.note)}</div>` : ""}`);
    const del = el("button", { className: "btn", textContent: "Delete", style: "margin-top:4px" });
    del.onclick = () => { if (confirm("Delete this match?")) { state.log.splice(i, 1); store.set("log", state.log); renderLog(); } };
    row.append(del);
    box.append(row);
  });
}
$("#export").onclick = () => {
  const blob = new Blob([JSON.stringify({ log: state.log, pool: [...state.pool] }, null, 2)], { type: "application/json" });
  const a = el("a", { href: URL.createObjectURL(blob), download: `mlbb-backup-${new Date().toISOString().slice(0, 10)}.json` });
  a.click();
};
$("#import").onchange = async (ev) => {
  const f = ev.target.files[0]; if (!f) return;
  try {
    const data = JSON.parse(await f.text());
    if (Array.isArray(data.log)) state.log = data.log;
    if (Array.isArray(data.pool)) state.pool = new Set(data.pool);
    store.set("log", state.log); store.set("pool", [...state.pool]);
    renderLog(); alert("Backup loaded.");
  } catch { alert("That file is not a valid backup."); }
};

// ---------- Pool ----------
function renderPool() {
  const q = $("#poolSearch").value.trim().toLowerCase();
  const grid = $("#poolGrid"); grid.innerHTML = "";
  HEROES.filter((h) => h.name.toLowerCase().includes(q)).forEach((h) => {
    const b = el("button", { className: "hero" + (state.pool.has(h.name) ? " pool" : "") }, `${esc(h.name)}<small>${state.pool.has(h.name) ? "★ in pool" : h.role}</small>`);
    b.onclick = () => { state.pool.has(h.name) ? state.pool.delete(h.name) : state.pool.add(h.name); store.set("pool", [...state.pool]); renderPool(); };
    grid.append(b);
  });
}
$("#poolSearch").addEventListener("input", renderPool);

function refresh() { renderSlots(); renderGrid(); renderResults(); }
renderLanes(); renderRank(); renderRoles(); refresh();
