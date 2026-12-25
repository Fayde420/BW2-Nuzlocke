// Kern der Solo-Seite (Nuzlocke mit einem Spieler).
//
// Datenmodell je Run (nach normalizeRun):
//   encounters[]  { route, id, name, status, note, pid, pid2, nick }
//   deadPids      { <pid>: { species, nick, level, diedAt } }
//   autoTeam      Live-Daten, schreibt nur die Bridge
//   log           Begegnungen und K.o. laut Bridge (siehe tracker-core.js)
const SOLO = SITE.players[0].slot;

function getPlayers() { return SITE.players; }
function emptyEncounter(route) { return { route, id: '', name: '', status: 'uncaught', note: '' }; }

function normalizeSite(d) {
  d.deadPids = Object.fromEntries(Object.entries(d.deadPids || {}).filter(([, m]) => m).map(([pid, m]) => [pid, cleanMon(m)]));
  // Spitznamen alter Runs liegen noch in der frueheren Team-Liste "pokemon".
  const old = Object.values(d.pokemon || {}).filter(p => p && p.nick);
  d.encounters.forEach(e => {
    if (e.nick || !e.id) return;
    const p = old.find(x => x.pid && e.pid ? x.pid === e.pid : Number(x.id) === e.id);
    if (p) e.nick = p.nick;
  });
  return d;
}

function renderHeader() {
  document.getElementById('death-num').textContent = Object.keys(data.deadPids).length;
  document.getElementById('run-subtitle').textContent = (_runsMeta[currentRunId] || {}).name || 'Pokémon Schwarz 2';
  renderPiTabs();
  renderRunBanner();
}

// ══ AUTOMATIK ══ (laeuft nur im aktiven Run, siehe autoEnabled)
function runAutomation() {
  clearRevived();
  fillStarter();
  bookEncounters({
    taken: enc => !!enc.id,
    // Dupes-Regel: gesperrt ist die Entwicklungsreihe jedes eingetragenen Encounters.
    isDupe: species => data.encounters.some(e => e.id && evoFamily(species).has(e.id)),
    book: (upd, enc, c) => {
      putEncounter(upd, enc, { id: c.species, name: pokeName(c.species), pid: c.pid, pid2: c.pid2, status: 'uncaught' });
      markRouteDone(upd, enc.route);           // die eine Begegnung der Route ist verbraucht
    },
    after: watchCatch,
  });
  watchCatch();
  trackDeaths();
  autoTickBadges();
  persistNicknames();
}

function starterChosen() { return data.encounters.some(e => e.id); }

// Starter = das erste Pokemon im Team, solange der Spielstand noch am Anfang ist
// (sonst landet beim Anlegen eines neuen Runs das alte Team darin).
function fillStarter() {
  const at = liveOf(SOLO), starter = at && at.team[0];
  const route = data.routes.find(r => r.method === 'Starter');
  const enc = route && data.encounters.find(e => e.route === route.name);
  if (!starter || !starter.pid || !enc || enc.id || monsOf(SOLO).some(m => m.level > 15)) return;
  const upd = putEncounter({}, enc, { id: starter.species, name: pokeName(starter.species), pid: starter.pid, status: 'caught' });
  markRouteDone(upd, enc.route);
  runUpdate(upd);
}

// Gefangen = die PID der Begegnung taucht in Team oder Box auf.
function watchCatch() {
  const mons = monsOf(SOLO), upd = {};
  for (const enc of data.encounters) {
    if (enc.status === 'caught' || !enc.pid) continue;
    const hit = mons.find(m => m.pid === enc.pid);
    const partner = !hit && enc.pid2 && mons.find(m => m.pid === enc.pid2);
    if (hit) putEncounter(upd, enc, { status: 'caught' });
    // Doppelkampf: stattdessen den Partner gefangen
    else if (partner) putEncounter(upd, enc, { id: partner.species, name: pokeName(partner.species), pid: partner.pid, status: 'caught' });
  }
  runUpdate(upd);
}

// Einmal K.o. bleibt tot, auch nach dem Heilen (Nuzlocke-Regel).
function trackDeaths() {
  const upd = {};
  for (const [pid, m] of faintedMons(SOLO)) {
    if (data.deadPids[pid]) continue;
    data.deadPids[pid] = upd[`deadPids/${pid}`] =
      { species: m.species, nick: m.nick || null, level: m.level || null, diedAt: m.at || serverNow() };
  }
  runUpdate(upd);
}

// Spitznamen stehen nur in den Live-Daten. Solange sie dort sind, am Encounter
// festhalten — sonst zeigt ein alter Run spaeter nur noch den Art-Namen.
function persistNicknames() {
  const mons = monsOf(SOLO).filter(m => m.pid), upd = {};
  const known = new Set(data.encounters.map(e => e.pid).filter(Boolean));
  for (const enc of data.encounters) {
    if (!enc.id || enc.status !== 'caught') continue;
    let m = enc.pid && mons.find(x => x.pid === enc.pid);
    if (!enc.pid) {                            // von Hand eingetragen: PID nachschlagen
      const same = mons.filter(x => evoFamily(enc.id).has(x.species) && !known.has(x.pid));
      if (same.length === 1) { m = same[0]; known.add(m.pid); putEncounter(upd, enc, { pid: m.pid }); }
    }
    if (m && m.nick && enc.nick !== m.nick) putEncounter(upd, enc, { nick: m.nick });
  }
  runUpdate(upd);
}

function revivePokemon(pid) {
  const m = data.deadPids[pid];
  if (!m || !confirm(`${m.nick || pokeName(m.species)} wiederbeleben? (Entfernt die Tot-Markierung — nur bei Fehleingabe.)`)) return;
  delete data.deadPids[pid];
  const upd = { [`deadPids/${pid}`]: null };
  putRevived(upd, SOLO, pid);
  runUpdate(upd);
  render();
}

// ══ TEAM & BOX ══
function renderTeamTab() {
  const $ = id => document.getElementById(id);
  const at = liveOf(SOLO);
  $('team-empty').style.display = at ? 'none' : 'block';
  $('autotracker-panel').style.display = at ? 'block' : 'none';
  if (at) {
    $('auto-map').innerHTML = mapLabel(at);
    $('auto-age').innerHTML = ageTag(SOLO);
    rebuild($('auto-grid'), at.team.map((m, i) => monCard(m, 'team', i)).join('')
      || '<div class="empty">Kein Team.</div>');
    $('auto-box').style.display = at.box.length ? 'block' : 'none';
    $('auto-box-count').textContent = at.box.length;
    rebuild($('auto-box-grid'), at.box.map((m, i) => monCard(m, 'box', i)).join(''));
  }
  const dead = Object.entries(data.deadPids).sort((a, b) => (b[1].diedAt || 0) - (a[1].diedAt || 0));
  $('graveyard-panel').style.display = dead.length ? 'block' : 'none';
  $('graveyard-count').textContent = dead.length;
  rebuild($('graveyard-grid'), dead.map(([pid, m]) => `
    <div class="mon-card dead" style="cursor:default;">
      <img class="sprite" src="${spriteUrl(m.species)}" alt="">
      <b class="cut">${esc(m.nick || pokeName(m.species))}</b>
      <small class="muted">Lv. ${m.level ?? '?'}${num(m.diedAt) ? ' · ' + new Date(num(m.diedAt)).toLocaleDateString('de-DE') : ''}</small>
      ${reviveButton(pid)}
    </div>`).join(''));
}

function reviveButton(pid) {
  return `<button class="btn small" onclick="event.stopPropagation();revivePokemon(${jsArg(pid)})" title="Tot-Markierung entfernen (nur bei Fehleingabe)" style="margin-top:6px;">${icon('undo')} Wiederbeleben</button>`;
}

function monCard(m, source, i) {
  const name = pokeName(m.species), marked = !!data.deadPids[m.pid], dead = marked || hpInfo(m).ko;
  return `
    <div class="mon-card ${dead ? 'dead' : ''}" onclick="showLiveDetail('${SOLO}','${source}',${i})">
      <div class="top"><span>${source === 'team' ? i + 1 : `Box ${m.box ?? '?'}-${m.slot ?? '?'}`}</span><span class="lv">Lv. ${m.level ?? '?'}</span></div>
      <img class="sprite" src="${spriteUrl(formOf(m))}" alt="">
      <b class="cut">${esc(m.nick || name)}</b>
      <small class="muted">${m.nick ? esc(name) : '&nbsp;'}</small>
      <div class="types">${typeBadges(monTypes(formOf(m)), true)}</div>
      ${hpBar(m)}
      ${marked ? reviveButton(m.pid) : ''}
    </div>`;
}

// ══ ENCOUNTER ══
function renderEncounters() {
  rebuild(document.getElementById('encounter-body'), data.encounters.map((enc, i) => `
    <tr class="enc ${enc.status === 'caught' ? 'caught' : ''} ${enc.name ? '' : 'none'}">
      <td class="place" onclick="this.parentElement.classList.toggle('open')">${enc.route === 'Eventura City' ? 'Starter' : esc(enc.route)}</td>
      <td class="player"><div class="enc-mon" style="--c:var(--text);">
          ${enc.id ? `<img class="sprite xs" src="${spriteUrl(enc.id)}" alt="" loading="lazy">` : ''}
          <input type="text" placeholder="Pokémon…" aria-label="Pokémon" value="${esc(enc.name)}" autocomplete="off"
            onfocus="pokeDrop(this, id => pickEncounter(this, ${i}, id))" oninput="this.onfocus()"
            onkeydown="if(event.key==='Enter')this.blur()" onblur="closePokeDrop()" onchange="typeEncounter(${i}, this.value)">
          ${enc.nick ? `<span class="cut" title="Spitzname" style="color:var(--accent);max-width:130px;">„${esc(enc.nick)}“</span>` : ''}
        </div></td>
      <td class="state">${statusSelect(i, enc.status)}</td>
      <td><input type="text" value="${esc(enc.note)}" placeholder="Notiz…" aria-label="Notiz" oninput="noteEncounter(${i}, this.value)"></td>
    </tr>`).join(''));
}

// Korrektur von Hand: was sich der Tracker zur alten Begegnung gemerkt hat, muss weg.
function setEncounterMon(i, id, name) {
  const enc = data.encounters[i];
  const upd = putEncounter({}, enc, { id: id || '', name, pid: null, pid2: null, nick: null });
  if (id) markRouteDone(upd, enc.route);
  runUpdate(upd);
  render();
}
function pickEncounter(input, i, id) {
  if (!id) return;
  input.value = pokeName(id);
  if (data.encounters[i].id !== id) setEncounterMon(i, id, pokeName(id));
  input.blur();
}
function typeEncounter(i, text) {
  text = text.trim();
  if (text === (data.encounters[i].name || '')) return;
  const id = matchPokemon(text);
  setEncounterMon(i, id, id ? pokeName(id) : text);
}
function noteEncounter(i, text) {
  const enc = data.encounters[i];
  enc.note = text;
  writeSoon(`encounters/${enc._k}/note`, text, { [`encounters/${enc._k}/route`]: enc.route });
}
function setEncounterStatus(i, status) {
  // "Nicht gefangen" muss halten: ohne PID setzt der Tracker es nicht zurueck.
  runUpdate(putEncounter({}, data.encounters[i], status === 'caught' ? { status } : { status, pid: null, pid2: null }));
  render();
}

function jumpToEncounter(id) {
  if (!id) return;
  document.getElementById('enc-search').value = pokeName(id);
  highlightEncounters(data.encounters.map(e => evoFamily(id).has(e.id)), pokeName(id));
}

// ══ ANZEIGE ══
function renderSite() {
  renderHeader();
  renderEncounters();
  renderRoutes();
  renderGyms();
  renderTeamTab();
  refreshPiEnemy();
  renderItems();
  renderStarters();
}

startWhenUnlocked(startTracker);
