// ===================== UI =====================
const SELF_HTML = '<!DOCTYPE html>\n' + document.documentElement.outerHTML;
const GROUPS = { main: Object.assign({ name: 'main' }, PARAMS.main), lab: Object.assign({ name: 'lab' }, PARAMS.lab) };
const GM = makeGroup(GROUPS.main), GL = makeGroup(GROUPS.lab);
const groupOf = R => R.group.name === 'lab' ? GL : makeGroup(R.group);
const KEY = 'vote-demo-state-v1';
const tick = () => new Promise(r => setTimeout(r, 0));
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const short = h => h ? h.slice(0, 10) + '…' : '';

let APP = { phase: 'setup', st: null, blobs: {}, R: null, booth: { screen: 'idle' }, unlocked: {} };
let EMBEDDED = null;
try { const el = $('embedded-record'); const t = el && el.textContent.trim(); if (t && t !== 'null') EMBEDDED = JSON.parse(t); } catch (e) { console.warn(e); }

function save() {
  if (EMBEDDED) return;
  try { const { booth, unlocked, ...rest } = APP; localStorage.setItem(KEY, JSON.stringify({ ...rest, booth: { screen: booth.screen === 'mark' ? 'mark' : 'idle' } })); }
  catch (e) { toast('Could not save state in the browser: ' + e.message + '. Download the election record so as not to lose data.'); }
}
function load() { try { const s = localStorage.getItem(KEY); if (s) { APP = { ...APP, ...JSON.parse(s), unlocked: {} }; } } catch (e) { } }
function toast(msg) { const t = $('toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 5000); }
function download(name, text, type = 'application/json') { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000); }

// ---------- protecting a key share with a password (own scheme on SHA-256, no dependencies) ----------
function kdf(pw, saltHex) { let k = SHA256(concatBytes([hexToBytes(saltHex), utf8(pw)])); for (let i = 0; i < 20000; i++) k = SHA256(k); return k; }
function xor32(a, b) { const o = new Uint8Array(32); for (let i = 0; i < 32; i++) o[i] = a[i] ^ b[i]; return o; }
function lockShare(shareHex, pw) { const s = new Uint8Array(16); crypto.getRandomValues(s); const salt = bytesToHex(s); const k = kdf(pw, salt);
  const ct = bytesToHex(xor32(hexToBytes(shareHex.padStart(64, '0')), SHA256(concatBytes([k, utf8('enc')])))); const tag = sha256hex(concatBytes([k, utf8('mac'), hexToBytes(ct)])).slice(0, 16); return { salt, ct, tag }; }
function unlockShare(blob, pw) { const k = kdf(pw, blob.salt); if (sha256hex(concatBytes([k, utf8('mac'), hexToBytes(blob.ct)])).slice(0, 16) !== blob.tag) return null;
  return bytesToHex(xor32(hexToBytes(blob.ct), SHA256(concatBytes([k, utf8('enc')])))).replace(/^0+/, '') || '0'; }

// ---------- tabs ----------
const TABS = [
  ['about', 'Leaflet'], ['setup', '1. Setup'], ['booth', '2. Booth'], ['close', '3. Closing'], ['tally', '4. Tally'],
  ['publish', '5. Publication'], ['verify', '6. Verification'], ['lab', '7. Attack lab'], ['materials', 'Materials'],
];
let TAB = 'about';
function renderTabs() {
  const org = !EMBEDDED || document.body.classList.contains('org');
  $('tabs').innerHTML = TABS.filter(([id]) => org || ['about', 'verify', 'lab'].includes(id))
    .map(([id, t]) => `<button class="tab ${TAB === id ? 'on' : ''}" onclick="go('${id}')">${t}</button>`).join('');
  const ph = { setup: 'setup', voting: 'voting in progress', closed: 'station closed', tallied: 'tallied', published: 'published' };
  $('phase').textContent = EMBEDDED ? 'verification mode (election record from a file)' : 'Phase: ' + (ph[APP.phase] || APP.phase);
}
function go(t) { TAB = t; renderTabs(); render(); window.scrollTo(0, 0); }
function render() { const f = { about: rAbout, setup: rSetup, booth: rBooth, close: rClose, tally: rTally, publish: rPublish, verify: rVerify, lab: rLab, materials: rMaterials }[TAB]; $('main').innerHTML = f(); if (f.after) f.after(); }

// ---------- Leaflet ----------
function rAbout() {
  return `<div class="card hero"><h2>Your vote is secret — and it can be checked</h2>
  <p class="big">Your ballot is counted by hand and mixed with the others. The code on the screen does not contain your choice. You do not have to take a receipt, and you may take any receipt from the box at the exit — so nobody can demand your receipt from you. The number on the ballot is invisible and not linked to you.</p></div>
  <div class="grid2">
  <div class="card"><h3>How it works (in one minute)</h3><ol>
   <li>You mark your choice on a <b>paper</b> ballot. The paper is later counted by hand — that is the official result (H).</li>
   <li>The “scanner” reads the ballot and <b>encrypts</b> the choice. A second device — the <b>control module</b> from another manufacturer — re-randomises the ciphertext with its own random numbers, computes the code and watches the buttons. Neither device alone can replace the code or hide your vote in the data.</li>
   <li>You see the <b>code</b> of your ballot and decide: <b>cast</b> it into the ballot box or <b>challenge</b> it. A challenged ballot is opened — anyone can check on their own phone that it contained exactly your choice — and you vote again. The device does not know in advance who will check.</li>
   <li>Encrypted ballots are published. They can be added up <b>without decrypting</b> them one by one. The sum is decrypted by the key holders — any two of three are needed.</li>
   <li>Three numbers are compared: <b>H</b> — hand count of paper, <b>S</b> — scanner count, <b>C</b> — cryptographic result. Witnesses drawn by lot count turnout and photograph the closing report.</li></ol></div>
  <div class="card"><h3>Three levels of verification</h3>
   <p><span class="lvl l1">Level 1</span> without training: find your code, look at a challenged ballot, compare H, S and C, compare the number of ballots with the witness’s count.</p>
   <p><span class="lvl l2">Level 2</span> after a short course: check the addition of ciphertexts by hand with small numbers, recompute the path of your ballot in the record’s tree, compare the report fingerprint with the witness’s photo.</p>
   <p><span class="lvl l3">Level 3</span> expert: full mathematical verification of all proofs — here in the browser and with a separate Python program.</p>
   <p class="note">This is a teaching model of a polling station from the WitnessCount project. The cryptography is real (4,096-bit group, the size used in ElectionGuard), but the “devices” are programs in one browser, and the key ceremony is simplified. <b>Do not use for real elections.</b></p></div></div>`;
}

// ---------- 1. Setup ----------
const DEFAULT_SETUP = { title: 'Club test election', c1: 'Who will chair the club?', c1o: 'Anna Peters\nBoris Ivanov\nVera Smith', c2: 'Adopt the club’s new statute?', c2o: 'Yes\nNo', N: 30, g1: 'Key holder 1', g2: 'Key holder 2', g3: 'Key holder 3', contrib: '', mode: 'honest', rate: 30 };
function rSetup() {
  if (APP.phase !== 'setup') return `<div class="card"><h3>Polling station open</h3><p>Election “${esc(APP.st.manifest.title)}“ is ready. Witnesses drawn by lot: <b>participants no. ${APP.st.lottery.witnesses.join(' and no. ')}</b>.</p>
   <p>Key holders: ${APP.st.ceremony.guardians.map(g => esc(g.name)).join(', ')}. Election public key: <code>${short(APP.st.K)}</code></p>
   ${APP.st.scannerMode !== 'honest' ? `<p class="warn">A teaching backdoor is switched on in the scanner: ${APP.st.scannerMode === 'wrong' ? 'encrypts a different option in ' + Math.round(APP.st.wrongRate * 100) + '% of ballots' : 'hides the vote in the proof'}.</p>` : ''}
   <button onclick="resetAll()" class="danger">Start again (erase everything)</button></div>`;
  const d = APP.setupDraft || DEFAULT_SETUP;
  return `<div class="card"><h3>Election</h3>
   <label>Title <input id="s_title" value="${esc(d.title)}"></label>
   <div class="grid2"><div><label>Question 1 (choose one) <input id="s_c1" value="${esc(d.c1)}"></label><label>Options, one per line <textarea id="s_c1o" rows="4">${esc(d.c1o)}</textarea></label></div>
   <div><label>Question 2 (referendum) <input id="s_c2" value="${esc(d.c2)}"></label><label>Options <textarea id="s_c2o" rows="4">${esc(d.c2o)}</textarea></label></div></div>
   <label>Number of participants (each gets a number from 1 to N — for drawing witnesses) <input id="s_N" type="number" min="3" max="200" value="${d.N}"></label></div>
  <div class="card"><h3>Key holders (any 2 of 3 can decrypt the result)</h3>
   <p class="note">Pass the laptop to each key holder: they enter a name and choose a password. The password protects their key share; without two passwords the result cannot be decrypted. In a real system the key is created on three different computers — here everything happens in one browser (a simplification).</p>
   ${[1, 2, 3].map(i => `<div class="row"><input id="s_g${i}" value="${esc(d['g' + i])}" placeholder="Name"><input id="s_p${i}" type="password" placeholder="Key holder’s password ${i}" autocomplete="new-password"></div>`).join('')}</div>
  <div class="card"><h3>Drawing witnesses</h3><p class="note">Any participant can add a word or number — the final draw depends on all contributions, and nobody can fix it in advance.</p>
   <textarea id="s_contrib" rows="3" placeholder="one contribution per line">${esc(d.contrib)}</textarea></div>
  <details class="card"><summary><b>For attack demonstrations: backdoor in the scanner</b></summary>
   <label><input type="radio" name="s_mode" value="honest" ${d.mode === 'honest' ? 'checked' : ''}> honest scanner</label>
   <label><input type="radio" name="s_mode" value="wrong" ${d.mode === 'wrong' ? 'checked' : ''}> encrypts a different option in <input id="s_rate" type="number" min="1" max="100" value="${d.rate}" style="width:4em">% of ballots (caught with the “Challenge” button)</label>
   <label><input type="radio" name="s_mode" value="leak" ${d.mode === 'leak' ? 'checked' : ''}> hides the vote in the proof (the control module neutralises this)</label></details>
  <div class="card"><button class="primary" onclick="doSetup()">Run the key ceremony and open the station</button>
   <button onclick="quickDemo()">Quick demonstration: simulate voters</button> <input id="q_N" type="number" min="2" max="100" value="12" style="width:4em"> people
   <div id="setupProgress"></div></div>`;
}
function readSetup() {
  const v = id => $(id).value;
  const d = { title: v('s_title'), c1: v('s_c1'), c1o: v('s_c1o'), c2: v('s_c2'), c2o: v('s_c2o'), N: +v('s_N'), g1: v('s_g1'), g2: v('s_g2'), g3: v('s_g3'), contrib: v('s_contrib'),
    mode: (document.querySelector('input[name=s_mode]:checked') || {}).value || 'honest', rate: +v('s_rate') };
  APP.setupDraft = d; return d;
}
function manifestFrom(d) {
  const opts = (txt, pre) => txt.split('\n').map(s => s.trim()).filter(Boolean).map((t, i) => ({ id: pre + (i + 1), title: t }));
  const contests = [{ id: 'C1', title: d.c1.trim(), options: opts(d.c1o, 'C1-') }];
  if (d.c2.trim() && opts(d.c2o, 'C2-').length >= 2) contests.push({ id: 'C2', title: d.c2.trim(), options: opts(d.c2o, 'C2-') });
  return { election_id: 'DEMO-' + new Date().toISOString().slice(0, 10), title: d.title.trim(), precinct: 'Station 1', kit: 'Kit A', contests };
}
async function doSetup() {
  const d = readSetup(); const m = manifestFrom(d);
  if (m.contests[0].options.length < 2) return toast('Question 1 needs at least two options');
  const pws = [1, 2, 3].map(i => $('s_p' + i).value);
  if (pws.some(p => p.length < 3)) return toast('Each key holder must enter a password (at least 3 characters)');
  $('setupProgress').innerHTML = '<p>Key ceremony…</p>'; await tick();
  const contributions = d.contrib.split('\n').map(s => s.trim()).filter(Boolean);
  const st = newElection(GM, GROUPS.main, { manifest: m, participants: Math.max(3, d.N), guardianNames: [d.g1, d.g2, d.g3], contributions, scannerMode: d.mode, wrongRate: d.rate / 100 });
  APP.blobs = {}; st.shares.forEach((s, i) => { APP.blobs[i + 1] = lockShare(s, pws[i]); }); delete st.shares;
  APP.st = st; APP.phase = 'voting'; APP.booth = { screen: 'idle' }; save();
  toast('Station open. Witnesses: participants no. ' + st.lottery.witnesses.join(' and no. ')); go('setup');
}
async function quickDemo() {
  const d = readSetup(); const m = manifestFrom(d); const N = Math.max(2, Math.min(100, +$('q_N').value || 12));
  const box = $('setupProgress');
  const res = await simulateElection(GM, GROUPS.main, { manifest: m, N, challengeRate: 0.15, mode: d.mode, wrongRate: d.rate / 100, contributions: ['quick demonstration'] },
    (i, n) => { box.innerHTML = `<p>Voter voting: ${i} of ${n}…</p><progress value="${i}" max="${n}"></progress>`; }, tick);
  APP.st = res.st; delete APP.st.shares; APP.blobs = {}; APP.R = res.R; APP.phase = 'published'; save();
  toast('Done: simulated ' + N + ' voters; the result was tallied and published'); go('verify');
}
function resetAll() { if (!confirmInline('reset')) return; localStorage.removeItem(KEY); APP = { phase: 'setup', st: null, blobs: {}, R: null, booth: { screen: 'idle' }, unlocked: {} }; go('setup'); }
let _confirm = {};
function confirmInline(k) { if (_confirm[k] && Date.now() - _confirm[k] < 4000) { _confirm[k] = 0; return true; } _confirm[k] = Date.now(); toast('Press again to confirm'); return false; }

// ---------- 2. Booth ----------
let PREP = null, CHOICE = null;
function counters() { const r = APP.st.records; return { issued: APP.st.ballots_issued, cast: r.filter(x => x.state === 'CAST').length, ch: r.filter(x => x.state === 'CHALLENGED').length }; }
function rBooth() {
  if (!APP.st || APP.phase === 'setup') return `<div class="card">First open the station on the “Setup” tab.</div>`;
  if (APP.phase !== 'voting') return `<div class="card">Voting has ended.</div>`;
  const c = counters(), b = APP.booth, m = APP.st.manifest;
  const head = `<div class="card counters"><span>Ballots issued: <b>${c.issued}</b></span><span>Cast: <b>${c.cast}</b></span><span>Challenged: <b>${c.ch}</b></span>
    ${b.screen === 'idle' ? '' : '<span class="muted">in the booth: voter</span>'}</div>`;
  let body = '';
  if (b.screen === 'idle') body = `<div class="card booth"><h2>Booth is free</h2><p>A poll worker hands out a paper ballot and presses the button.</p>
     <button class="primary huge" onclick="issueBallot()">Issue a ballot to the next voter</button></div>`;
  if (b.screen === 'mark') body = `<div class="card booth"><h2>1. Mark your choice on paper. 2. Mark the same here.</h2>
     <p class="note">In a real system the scanner reads the paper itself; here the mark on the screen plays the role of reading.</p>
     ${m.contests.map(ct => `<fieldset><legend>${esc(ct.title)}</legend>${ct.options.map(o => `<label class="opt"><input type="radio" name="b_${ct.id}" value="${o.id}"> ${esc(o.title)}</label>`).join('')}</fieldset>`).join('')}
     <button class="primary huge" id="scanBtn" onclick="scanBallot()">Scan ballot</button><div id="scanInfo"></div></div>`;
  if (b.screen === 'confirm') body = `<div class="card booth"><h2>The scanner read:</h2>
     <ul class="interp">${CHOICE.map(ct => { const mc = m.contests.find(x => x.id === ct.id); const o = ct.options.find(x => x.v); return `<li>${esc(mc.title)} — <b>${esc(mc.options.find(x => x.id === o.id).title)}</b></li>`; }).join('')}</ul>
     <p>Code of the encrypted ballot:</p><div class="code">${fmtCode(code20(PREP.code))}</div>
     <div class="btnrow"><button class="primary huge" onclick="castBallot()">Cast into the ballot box</button>
     <button class="huge" onclick="challengeBallot()">Challenge: check the encryption</button></div>
     <p class="note">If it was read wrongly, press “Challenge”: this ballot will not be counted and you will vote again.</p>
     ${devicePanel()}</div>`;
  if (b.screen === 'receipt') body = `<div class="card booth"><h2>Your ballot is in the box</h2><p>Code (write it on a card if you wish):</p><div class="code">${fmtCode(b.code)}</div>
     <p>At the exit there is an <b>exchange box</b>: you can drop your card and take any other. Checking any code is as useful as checking your own.</p>
     <button class="primary huge" onclick="boothDone()">Done — clear the screen</button></div>`;
  if (b.screen === 'challenged') body = `<div class="card booth"><h2>The ballot was challenged and will not be counted</h2><p>Its code:</p><div class="code">${fmtCode(b.code)}</div>
     <p>The devices revealed their random numbers. After publication, find this code on your phone (“Verification” tab): you will see what was encrypted. If it is not your choice, the device has been caught.</p>
     <button class="primary huge" onclick="APP.booth={screen:'mark'};render()">Vote again</button></div>`;
  return head + body + `<div class="card"><button class="danger" onclick="endVoting()">End voting and go to closing</button></div>`;
}
function devicePanel() {
  return `<details class="devices"><summary>What the two devices did (for the curious)</summary>
   <ol><li><b>Scanner (manufacturer 1)</b> encrypted each option with its own random number r₁ and built a proof “it contains 0 or 1” — one branch is real, the other simulated.</li>
   <li><b>Control module (manufacturer 2)</b>, without knowing the choice, first committed to a random seed, then re-encrypted everything with its number r₂, shifted the “challenges” of both branches by ±ε and re-randomised them with numbers δ — so the scanner cannot hide your vote in the proof, and the module cannot hide its own data either (protocol DP-1b).</li>
   <li>The scanner checked the module’s commitment, answered the final challenge once; the module checked the answer and computed the code.</li></ol>
   <p class="mono">${PREP.contests.map(c => c.selections.map(s => 'α′=' + short(s.alpha) + ' β′=' + short(s.beta) + ' c₀=' + short(s.c0) + ' c₁=' + short(s.c1)).join('<br>')).join('<br>')}</p></details>`;
}
function issueBallot() { APP.st.ballots_issued++; APP.booth = { screen: 'mark' }; save(); render(); }
async function scanBallot() {
  const m = APP.st.manifest; const ch = [];
  for (const ct of m.contests) { const sel = document.querySelector(`input[name=b_${ct.id}]:checked`); if (!sel) return toast('Mark an option in question “' + ct.title + '»'); ch.push({ id: ct.id, options: ct.options.map(o => ({ id: o.id, v: o.id === sel.value ? 1 : 0 })) }); }
  $('scanBtn').disabled = true; $('scanInfo').innerHTML = '<p>Scanner encrypts, control module re-randomises…</p>'; await tick();
  const t0 = performance.now();
  try { PREP = prepareBallot(GM, APP.st, ch); } catch (e) { APP.st.refusals++; save(); toast('Device refusal: ' + e.message); APP.booth = { screen: 'mark' }; return render(); }
  APP.lastBallotMs = Math.round(performance.now() - t0);
  CHOICE = ch; APP.booth = { screen: 'confirm' }; render();
}
function castBallot() { const rec = finishBallot(GM, APP.st, PREP, 'CAST'); APP.booth = { screen: 'receipt', code: code20(rec.code) }; PREP = null; CHOICE = null; save(); render(); }
function challengeBallot() { const rec = finishBallot(GM, APP.st, PREP, 'CHALLENGED'); APP.booth = { screen: 'challenged', code: code20(rec.code) }; PREP = null; save(); render(); }
function boothDone() { APP.booth = { screen: 'idle' }; save(); render(); }
function endVoting() { if (APP.booth.screen !== 'idle') return toast('A voter is in the booth — wait until they finish'); if (!confirmInline('end')) return; APP.phase = 'closed'; save(); go('close'); }

// ---------- 3. Closing ----------
function rClose() {
  if (!APP.st || ['setup', 'voting'].includes(APP.phase)) return `<div class="card">First end voting on the “Booth” tab.</div>`;
  const st = APP.st, m = st.manifest, c = counters();
  if (!st.closing_report) return `<div class="card"><h3>Hand count of paper ballots (H)</h3>
   <p>The commission opens the box, <b>mixes</b> the ballots and counts them aloud in public. Enter the result <b>before</b> printing the report — the scanner’s machine count appears only in the report.</p>
   <p class="note">Ballots issued: ${c.issued}. “Cast” records: ${c.cast}.</p>
   ${m.contests.map(ct => `<fieldset><legend>${esc(ct.title)}</legend>${ct.options.map(o => `<label class="numrow">${esc(o.title)} <input type="number" min="0" id="P_${o.id}" value="0"></label>`).join('')}</fieldset>`).join('')}
   <label class="numrow">Total ballots in the box <input type="number" min="0" id="P_box" value="${c.cast}"></label>
   <button class="primary" onclick="doClose()">Print the station’s closing report</button></div>`;
  const rep = st.closing_report, fp = fingerprint(rep);
  return `<div class="card"><h3>Station closing report (signed by the scanner and the control module)</h3>${reportTable(m, rep.body)}
   <p>Root of the record tree: <code>${short(rep.body.records_root)}</code>. Signatures: scanner <code>${short(rep.sigs.scanner.e)}</code>, module <code>${short(rep.sigs.control.e)}</code></p>
   <p><b>Report fingerprint — witnesses, photograph it:</b></p><div class="code">${fmtCode(fp)}</div>
   <p class="note">If anyone later changes even one record, the fingerprint of the published report will not match the witness’s photo (trigger T4).</p></div>
   <div class="card"><h3>Witnesses drawn by lot: participants no. ${st.lottery.witnesses.join(' and no. ')}</h3>
   ${st.lottery.witnesses.map(w => { const done = st.witness_statements.find(x => x.witness === w); return done ? `<p>Witness no. ${w}: accepted (turnout by their count ${done.turnout_count}, fingerprint ${fmtCode(done.report_fingerprint)})</p>` :
     `<div class="witness"><b>Witness no. ${w}</b> <label><input type="checkbox" id="w_o${w}" checked> was at opening</label> <label><input type="checkbox" id="w_c${w}" checked> was at closing</label>
      <label class="numrow">My turnout count (how many people voted by my count) <input type="number" id="w_t${w}" min="0"></label>
      <label>Fingerprint from the photo <input id="w_f${w}" value="${fmtCode(fp)}"></label><button onclick="addWitness(${w})">Submit statement</button></div>`; }).join('')}
   <p class="note">If a witness did not come, simply do not submit their statement: the station will remain “unwitnessed”, and this will be announced.</p>
   <button class="primary" onclick="go('tally')">Go to the tally</button></div>`;
}
function reportTable(m, body, K) {
  return `<table class="t3"><tr><th>Option</th><th>H (hand)</th><th>S (scanner)</th>${K ? '<th>C (crypto)</th>' : ''}</tr>${m.contests.map(ct => `<tr class="sub"><td colspan="${K ? 4 : 3}">${esc(ct.title)}</td></tr>` + ct.options.map(o => {
    const P = body.manual_P[ct.id][o.id], S = body.scanner_S[ct.id][o.id], k = K ? K[ct.id][o.id] : null; const bad = P !== S || (K && S !== k);
    return `<tr class="${bad ? 'bad' : ''}"><td>${esc(o.title)}</td><td>${P}</td><td>${S}</td>${K ? `<td>${k}</td>` : ''}</tr>`; }).join('')).join('')}</table>
    <p>Records cast: <b>${body.counters.cast}</b>, challenged: ${body.counters.challenged}, device refusals: ${body.counters.refusals || 0}, ballots in the box: <b>${body.ballots_in_box}</b></p>`;
}
function doClose() {
  const m = APP.st.manifest, P = {};
  for (const ct of m.contests) { P[ct.id] = {}; for (const o of ct.options) P[ct.id][o.id] = Math.max(0, parseInt($('P_' + o.id).value || '0', 10)); }
  closePrecinct(GM, APP.st, P, Math.max(0, parseInt($('P_box').value || '0', 10))); save(); render();
}
function addWitness(w) {
  const t = $('w_t' + w).value; if (t === '') return toast('The witness must enter their turnout count');
  APP.st.witness_statements.push({ witness: w, present_open: $('w_o' + w).checked, present_close: $('w_c' + w).checked, turnout_count: parseInt(t, 10), report_fingerprint: $('w_f' + w).value.replace(/\s+/g, '').toUpperCase() });
  save(); render();
}

// ---------- 4. Tally ----------
function rTally() {
  const st = APP.st;
  if (!st || !st.closing_report) return `<div class="card">First close the station and print the closing report.</div>`;
  if (!st.tally) return `<div class="card"><h3>Key holders: any two of three are needed</h3><p class="note">Each key holder enters their password. Their key share decrypts only the <b>sum</b> of votes — individual ballots stay encrypted.</p>
    ${st.ceremony.guardians.map(g => APP.unlocked[g.index] ? `<p>✓ ${esc(g.name)}: share unlocked</p>` : `<div class="row"><span>${esc(g.name)}</span><input type="password" id="t_p${g.index}" placeholder="password"><button onclick="unlockG(${g.index})">Unlock</button></div>`).join('')}
    <button class="primary" ${Object.keys(APP.unlocked).length >= 2 ? '' : 'disabled'} onclick="doTally()">Add up the encrypted ballots and decrypt the sum</button><div id="tallyProgress"></div></div>`;
  const K = {}; for (const c of st.tally.contests) { K[c.id] = {}; for (const o of c.options) K[c.id][o.id] = o.result; }
  const R = APP.R || buildRecord(GM, st);
  return `<div class="card"><h3>Three numbers for the station</h3>${reportTable(st.manifest, st.closing_report.body, K)}</div>${triggersCard(R)}
   <div class="card">${APP.phase === 'published' ? '<p>Published.</p><button class="primary" onclick="go(\'publish\')">To publication</button>' : '<button class="primary" onclick="doPublish()">Publish the election record to the public log</button>'}</div>`;
}
function unlockG(j) { const pw = $('t_p' + j).value; const s = unlockShare(APP.blobs[j], pw); if (!s) return toast('Wrong password'); APP.unlocked[j] = s; render(); }
async function doTally() { $('tallyProgress').innerHTML = '<p>Counting…</p>'; await tick(); runTally(GM, APP.st, APP.unlocked); APP.unlocked = {}; APP.phase = 'tallied'; save(); render(); }
function doPublish() { APP.R = buildRecord(GM, APP.st); APP.phase = 'published'; save(); go('publish'); }
function triggersCard(R, mirror) {
  const ws = witnessStatus(R), T = evaluateTriggers(R, mirror);
  return `<div class="card"><h3>Station status and triggers</h3>
   <p class="${ws.witnessed ? 'ok' : 'bad'}"><b>${ws.witnessed ? '✓ Station witnessed' : '✗ Station not witnessed'}</b> ${ws.details.map(d => `<br>witness no. ${d.w.witness}: fingerprint ${d.okFp ? 'matched' : '<b>did not match</b>'}, turnout by their count ${d.w.turnout_count} (difference ${d.diff}, tolerance ${ws.tol})`).join('') || '<br>no witness statements'}</p>
   <ul class="trig">${T.map(t => `<li class="${t.fired ? 'bad' : 'ok'}">${t.fired ? '⚠' : '✓'} <b>${t.code} ${t.fired ? 'FIRED' : 'did not fire'}</b> <span class="small ${t.fired ? '' : 'muted'}">— condition: ${esc(t.title)}</span>${t.fired ? '<br><span class="small">' + esc(t.detail) + '</span>' : ''}</li>`).join('')}</ul></div>`;
}

// ---------- 5. Publication ----------
function currentRecord() { return EMBEDDED || APP.loadedR || APP.R; }
function rPublish() {
  const R = APP.R;
  if (!R) return `<div class="card">The election record has not been published yet.</div>${loadCard()}`;
  return `<div class="card"><h3>Published</h3><p>Log “head”: size <b>${R.log.head.size}</b>, root <code>${short(R.log.head.root)}</code></p>
   <div class="btnrow"><button class="primary" onclick="exportHtml(APP.R)">Download the demonstrator with the record — one file for phones</button>
   <button onclick="download('election-record.json', JSON.stringify(APP.R))">Download the record (JSON) — for the Python verifier</button>
   <button onclick="download('log-head.json', JSON.stringify(APP.R.log))">Save the log “head” (mirror copy)</button></div>
   <p class="note">Send the file to participants (messenger, email, USB stick). It works without internet and without a server. Everyone who saved the log “head” is an independent mirror: if someone later replaces records, the “heads” will differ (T12).</p></div>
   <div class="card"><h3>Code board (for the projector)</h3><input id="boardSearch" placeholder="search by code" oninput="filterBoard()">
   <div id="board" class="board">${R.records.map(r => `<span class="${r.state === 'CAST' ? '' : 'chal'}">${fmtCode(code20(r.code))}${r.state === 'CAST' ? '' : ' (challenged)'}</span>`).join('')}</div></div>`;
}
function filterBoard() { const q = $('boardSearch').value.replace(/\s+/g, '').toUpperCase(); for (const el of $('board').children) el.style.display = el.textContent.replace(/\s+/g, '').includes(q) ? '' : 'none'; }
function exportHtml(R) {
  const json = JSON.stringify(R).replace(/<\//g, '<\\/');
  const out = SELF_HTML.replace(/(<script id="embedded-record" type="application\/json">)[\s\S]*?(<\/script>)/, (_, a, b) => a + json + b);
  download('election-check.html', out, 'text/html');
}
function loadCard() {
  return `<div class="card"><h3>Load an election record from a file</h3><input type="file" accept=".json,application/json" onchange="loadFile(this)"><p class="note">You can check a record received from the organiser, or compare it with a copy.</p></div>`;
}
function loadFile(inp) {
  const f = inp.files[0]; if (!f) return; const r = new FileReader();
  r.onload = () => { try { const R = JSON.parse(r.result); if (R.format !== 'demo-election-record-1') throw new Error('wrong format'); APP.loadedR = R; toast('Record loaded'); go('verify'); } catch (e) { toast('Could not read: ' + e.message); } };
  r.readAsText(f);
}

// ---------- 6. Verification ----------
let VSUB = 'l1';
function rVerify() {
  const R = currentRecord();
  if (!R) return `<div class="card">The election record has not been published yet.</div>${loadCard()}`;
  const tabs = [['l1', 'Level 1: without training'], ['l2', 'Level 2: after a course'], ['l3', 'Level 3: expert']];
  let body = '';
  if (VSUB === 'l1') body = vLevel1(R); if (VSUB === 'l2') body = vLevel2(R); if (VSUB === 'l3') body = vLevel3(R);
  return `<div class="card"><h3>${esc(R.manifest.title)}</h3><p class="note">${esc(R.manifest.precinct)}. Records in the log: ${R.log.head.size}. ${APP.loadedR && !EMBEDDED ? 'Checking the loaded file.' : ''}</p>
   <div class="subtabs">${tabs.map(([id, t]) => `<button class="${VSUB === id ? 'on' : ''}" onclick="VSUB='${id}';render()">${t}</button>`).join('')}</div></div>` + body;
}
function vLevel1(R) {
  const K = {}; if (R.tally) for (const c of R.tally.contests) { K[c.id] = {}; for (const o of c.options) K[c.id][o.id] = o.result; }
  return `<div class="card"><h3>Find your code</h3><div class="row"><input id="myCode" placeholder="e.g. ABCDE FGHIJ KLMNO PQRST" style="flex:1"><button class="primary" onclick="findCode()">Find</button></div><div id="codeResult"></div></div>
   <div class="card"><h3>Three numbers: hand count, scanner, cryptography</h3>${reportTable(R.manifest, R.closing_report.body, R.tally ? K : null)}
   <p class="note">The official result is the hand count of paper (H). S and C are check numbers. If they differ, the triggers below fire.</p></div>${triggersCard(R)}`;
}
function findCode() {
  const R = currentRecord(); const q = $('myCode').value.replace(/\s+/g, '').toUpperCase();
  if (q.length < 6) return toast('Enter the whole code or at least the first 6 characters');
  const found = R.records.filter(r => code20(r.code).startsWith(q));
  const out = $('codeResult');
  if (!found.length) { out.innerHTML = `<p class="bad"><b>Code not found.</b> If you are sure you cast this ballot, this is grounds for a complaint: check the code again and inform the organisers and observers.</p>`; return; }
  out.innerHTML = found.map(r => {
    if (r.state === 'CAST') return `<p class="ok"><b>✓ Found: ${fmtCode(code20(r.code))}</b> — the ballot was cast and is included in the count. The choice in it is encrypted; nobody but you knows it.</p>`;
    const G = groupOf(R); const ctx = { Q: big(R.Q), K: R.K }; const v = verifyReveal(G, ctx, r);
    if (v.err) return `<p class="bad"><b>Challenged ballot ${fmtCode(code20(r.code))}: the opening does NOT match</b> — ${esc(v.err)}. The device has been caught.</p>`;
    const txt = v.plain.map(([c, o]) => { const mc = R.manifest.contests.find(x => x.id === c); return esc(mc.title) + ' — <b>' + esc(mc.options.find(x => x.id === o).title) + '</b>'; }).join('<br>');
    return `<p class="ok"><b>Challenged ballot ${fmtCode(code20(r.code))}</b> — not counted. Your phone itself checked the revealed numbers. Encrypted inside was:<br>${txt}</p><p>Does it match what you marked? If not, the <b>device replaced the choice</b>: tell the observers.</p>`;
  }).join('');
}
function vLevel2(R) {
  return `<div class="card"><h3>A. Why votes can be added without opening them (small numbers)</h3>
   <p class="note">The same formulas as in the real system, but in a small group: p = 23, g = 4 (the number 4 has “period” 11: 4¹¹ mod 23 = 1). Secret key s = 3, public key K = 4³ mod 23 = 18. Everything can be checked with a calculator.</p>
   <div class="row">Votes of three voters for “Yes” (0 or 1): ${[0, 1, 2].map(i => `<select id="toy_v${i}"><option>0</option><option ${i !== 1 ? 'selected' : ''}>1</option></select>`).join(' ')}<button onclick="toyRun()">Encrypt and add</button></div><div id="toy" class="mono"></div></div>
   <div class="card"><h3>B. Your ballot in the record tree</h3><p class="note">All records of the station are linked in a “hash tree”. Its root is printed in the closing report that the witnesses photographed. If even one record is removed or changed, the root changes.</p>
   <div class="row"><input id="treeCode" placeholder="your code" style="flex:1"><button onclick="treePath()">Show the path</button></div><div id="tree" class="mono small"></div></div>
   <div class="card"><h3>C. Fingerprint of the closing report</h3><p>Fingerprint of the published report:</p><div class="code">${fmtCode(fingerprint(R.closing_report))}</div>
   <p>Compare with the witness’s photo. The witnesses submitted: ${R.witness_statements.map(w => `№ ${w.witness}: <code>${fmtCode(w.report_fingerprint)}</code>`).join(', ') || 'no statements'}.</p></div>`;
}
function toyRun() {
  const p = 23n, g = 4n, s = 3n, K = 18n, q = 11n; const mp = (b, e) => modpow(b, e, p);
  const vs = [0, 1, 2].map(i => BigInt($('toy_v' + i).value)); const rs = vs.map(() => BigInt(1 + Math.floor(Math.random() * 10)));
  let A = 1n, B = 1n; const lines = [];
  vs.forEach((v, i) => { const a = mp(g, rs[i]), b = mp(g, v) * mp(K, rs[i]) % p; A = A * a % p; B = B * b % p;
    lines.push(`Voter ${i + 1}: vote ${v}, random r = ${rs[i]} → ciphertext (g^r, g^vote·K^r) = (4^${rs[i]}, 4^${v}·18^${rs[i]}) mod 23 = (${a}, ${b})`); });
  const M = mp(A, s), inv = mp(M, p - 2n), gm = B * inv % p; let t = 0; let cur = 1n; while (cur !== gm && t < 11) { cur = cur * g % p; t++; }
  lines.push(`<b>Multiply the ciphertexts</b> (nobody opens them): A = ${A}, B = ${B}`);
  lines.push(`<b>The key holder</b> computes A^s = ${A}^3 mod 23 = ${M}; then B / A^s = ${gm}`);
  lines.push(`Find which power of 4 gives ${gm}: 4^${t} mod 23 = ${mp(g, BigInt(t))} → <b>for “Yes” ${t} vote(s)</b>. Check: ${vs.join(' + ')} = ${vs.reduce((x, y) => x + y, 0n)}`);
  lines.push('Note: each ciphertext on its own says nothing about the vote — because of the random r, the same vote is encrypted differently every time.');
  $('toy').innerHTML = lines.join('<br>');
}
function treePath() {
  const R = currentRecord(); const q = $('treeCode').value.replace(/\s+/g, '').toUpperCase();
  const idx = R.records.findIndex(r => code20(r.code).startsWith(q)); if (q.length < 6 || idx < 0) return toast('Code not found');
  const leaves = R.records.map(leafHash); let h = leaves[idx]; const path = auditPath(leaves, idx);
  const lines = [`Leaf (hash of your record): ${bytesToHex(h).slice(0, 24)}…`];
  path.forEach((st, i) => { h = st.side === 'R' ? nodeHash(h, st.hash) : nodeHash(st.hash, h); lines.push(`Step ${i + 1}: neighbouring node ${st.side === 'R' ? 'on the right' : 'on the left'} ${bytesToHex(st.hash).slice(0, 16)}… → SHA-256(01 ‖ ${st.side === 'R' ? 'mine ‖ neighbour' : 'neighbour ‖ mine'}) = ${bytesToHex(h).slice(0, 24)}…`); });
  const ok = bytesToHex(h) === R.closing_report.body.records_root;
  lines.push(`<b>Result: ${bytesToHex(h).slice(0, 24)}… ${ok ? '= the root in the signed report ✓' : '≠ the root in the report ✗'}</b>`);
  lines.push(`Records at the station ${R.records.length}, steps ${path.length}: even with a million records there would be about 20.`);
  $('tree').innerHTML = lines.join('<br>');
}
function vLevel3(R) {
  return `<div class="card"><h3>Full verification</h3><p class="note">All proofs, signatures, codes, the record tree, the decryption of the result, witnesses and triggers are checked. An independent second implementation is the program <code>verify.py</code> (Python, standard library only): <code>python3 verify.py election-record.json</code>.</p>
   <div class="btnrow"><button class="primary" onclick="runVerify()">Check everything</button><button onclick="runParams()">Check the group parameters (primality of p)</button>
   <label class="filebtn">Compare with a copy of the “head” (mirror) <input type="file" accept=".json" onchange="loadMirror(this)"></label></div>
   <div id="vprog"></div><ul id="vres" class="vres"></ul></div>`;
}
let MIRROR = null;
function loadMirror(inp) { const f = inp.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => { try { const m = JSON.parse(r.result); MIRROR = m.head || m; toast('Copy of the “head” loaded: size ' + MIRROR.size); } catch (e) { toast('Could not read the file'); } }; r.readAsText(f); }
async function runVerify(Rx, outId = 'vres', progId = 'vprog', mirror = MIRROR) {
  const R = Rx || currentRecord(); const ul = $(outId); ul.innerHTML = ''; const t0 = performance.now();
  const lv = { 1: 'l1', 2: 'l2', 3: 'l3' };
  const ok = await verifyAll(R, GROUPS, s => { ul.insertAdjacentHTML('beforeend', `<li class="${s.ok ? 'ok' : 'bad'}"><span class="lvl ${lv[s.level]}">${s.level}</span> ${s.ok ? '✓' : '✗'} ${esc(s.name)}${s.detail && !s.ok ? '<br><span class="small">' + esc(s.detail) + '</span>' : ''}</li>`); },
    tick, { mirrorHead: mirror, progress: (i, n) => { $(progId).innerHTML = `<progress value="${i}" max="${n}"></progress> ballot ${i} of ${n}`; } });
  $(progId).innerHTML = `<p class="${ok ? 'ok' : 'bad'}"><b>${ok ? '✓ Everything matches' : '✗ Violations found'}</b> (${((performance.now() - t0) / 1000).toFixed(1)} s)</p>`;
  return ok;
}
async function runParams() { const R = currentRecord(); $('vprog').innerHTML = 'Checking primality of p…'; await tick(); const t0 = performance.now(); const res = checkGroupParams(R.group, 8);
  $('vres').innerHTML = res.map(([n, ok]) => `<li class="${ok ? 'ok' : 'bad'}">${ok ? '✓' : '✗'} ${esc(n)}</li>`).join(''); $('vprog').innerHTML = `Done in ${((performance.now() - t0) / 1000).toFixed(1)} s`; }

// ---------- 7. Attack lab ----------
const LAB = { base: null };
const LAB_MANIFEST = { election_id: 'LAB', title: 'Teaching election for the lab', precinct: 'Station 1', kit: 'Kit A', contests: [
  { id: 'C1', title: 'Chair', options: [{ id: 'C1-1', title: 'Anna' }, { id: 'C1-2', title: 'Boris' }, { id: 'C1-3', title: 'Vera' }] },
  { id: 'C2', title: 'Adopt the statute?', options: [{ id: 'C2-1', title: 'Yes' }, { id: 'C2-2', title: 'No' }] }] };
const ATTACKS = [
  ['N1', 'A1. Replacing a ciphertext in a published record', 'Someone with access to the log replaces the encrypted vote in one record and re-signs the log in the operator’s name.'],
  ['N2', 'A2. Deleting a record after closing', 'One cast ballot is quietly removed from the published data (the log operator colludes).'],
  ['N3', 'A3. Injecting a “5 votes for one” record', 'An attacker without the devices’ keys adds a record that encrypts 5 instead of 0 or 1, with a forged proof.'],
  ['N4', 'A4. Changing the result', '3 votes are added to one candidate in the published result C.'],
  ['N5', 'A5. A key holder publishes a wrong decryption', 'One key holder publishes a random number instead of an honest partial decryption.'],
  ['N6', 'A6. The scanner encrypts the wrong choice', 'A scanner backdoor encrypts a different option in half of the ballots but shows the right one on screen. 30% of voters press “Challenge”.'],
  ['N7', 'A7. The scanner hides the vote in the proof (covert channel)', '300 “Yes/No” ballots. The backdoor chooses the number in the “simulated” branch so that it carries the vote. We compare: the scanner alone and through the control module (DP-1b).'],
  ['N8', 'A8. Receipt cloning', 'The scanner gives the second voter the first voter’s receipt and replaces their vote. We compare: control module off and on.'],
  ['N9', 'A9. Ballot stuffing at a station without a witness', 'A colluding commission casts 3 ballots for absent voters through the real kit and adjusts H. No witnesses.'],
  ['N10', 'A10. The same stuffing with a witness', 'The same, but the witnesses kept their own turnout count.'],
  ['N11', 'A11. Replacing a record after closing (with the devices’ keys)', 'An insider with the keys of both devices replaces a record and re-signs the closing report.'],
  ['N12', 'A12. Forking the log', 'The operator shows some verifiers a different version of the log (with the replacement from A11). A participant has kept a copy of the “head”.'],
];
function rLab() {
  return `<div class="card"><h3>Attack lab</h3><p class="note">Each attack corrupts a <b>copy</b> of a teaching election (or switches on a backdoor in a software device), and the verifier shows at which step it was caught. For speed, a 1,024-bit teaching group is used here; the algorithms are the same.</p>
   <button class="primary" onclick="labBase()">${LAB.base ? 'Re-create' : 'Create'} a teaching election (20 voters)</button> <span id="labBaseInfo">${LAB.base ? 'ready: ' + LAB.base.R.records.length + ' records' : ''}</span></div>
   ${ATTACKS.map(([id, t, d]) => `<div class="card attack"><h4>${t}</h4><p>${d}</p><button onclick="runAttack('${id}')">Run the attack</button><div id="at_${id}"></div></div>`).join('')}`;
}
async function labBase() { $('labBaseInfo').textContent = 'creating…'; await tick(); LAB.base = await simulateElection(GL, GROUPS.lab, { manifest: LAB_MANIFEST, N: 20, challengeRate: 0.1 }, (i, n) => { $('labBaseInfo').textContent = 'voter ' + i + ' of ' + n; }, tick); $('labBaseInfo').textContent = 'ready: ' + LAB.base.R.records.length + ' records'; }
const clone = o => JSON.parse(JSON.stringify(o));
async function verifySummary(R, el, mirror, extra = '', caughtWord = 'Caught.') {
  const fails = []; const t0 = performance.now();
  await verifyAll(R, GROUPS, s => { if (!s.ok) fails.push(s); }, tick, { mirrorHead: mirror });
  const lvName = { 1: 'level 1 (without training)', 2: 'level 2', 3: 'level 3 (expert)' };
  el.innerHTML = extra + (fails.length ? `<p class="ok"><b>${caughtWord}</b> Checks that fired:</p><ul class="vres">${fails.map(s => `<li class="bad"><span class="lvl l${s.level}">${s.level}</span> ✗ ${esc(s.name)} <span class="small">— ${lvName[s.level]}${s.detail ? ': ' + esc(s.detail) : ''}</span></li>`).join('')}</ul>`
    : `<p class="bad"><b>No check fired.</b></p>`) + `<p class="small muted">Verification took ${((performance.now() - t0) / 1000).toFixed(1)} s</p>`;
}
async function runAttack(id) {
  const el = $('at_' + id); el.innerHTML = '<p>Running…</p>'; await tick();
  if (!LAB.base && !['N6', 'N7', 'N8', 'N9', 'N10'].includes(id)) await labBase();
  const G = GL; const base = LAB.base; let R, st;
  const firstCast = Rr => Rr.records.findIndex(r => r.state === 'CAST');
  try {
    if (id === 'N1') { R = clone(base.R); const i = firstCast(R); const s = R.records[i].contests[0].selections[0]; const r = G.rnd();
      s.alpha = hx(G.pw(G.g, r)); s.beta = hx(G.mul(G.g, G.pw(big(R.K), r))); resignLog(G, base.st, R);
      return verifySummary(R, el, null, `<p>Ciphertext replaced in record ${fmtCode(code20(R.records[i].code))}. The log was re-signed by the operator — the “head” is consistent with itself.</p>`); }
    if (id === 'N2') { R = clone(base.R); const i = firstCast(R); const gone = code20(R.records[i].code); R.records.splice(i, 1); resignLog(G, base.st, R);
      return verifySummary(R, el, null, `<p>Deleted record ${fmtCode(gone)}. A voter with this code will not find it at level 1.</p>`); }
    if (id === 'N3') { R = clone(base.R); const r = G.rnd(), fake = keygen(G);
      const rec = clone(R.records[firstCast(R)]); rec.contests[0].selections[0].alpha = hx(G.pw(G.g, r)); rec.contests[0].selections[0].beta = hx(G.mul(G.pw(G.g, 5n), G.pw(big(R.K), r)));
      rec.code = bytesToHex(SHA256(utf8('fake' + Math.random()))); const { sigs, ...body } = rec; rec.sigs = { scanner: sign(G, fake.sk, body), control: sign(G, fake.sk, body) };
      R.records.push(rec); R.records.sort((a, b) => a.code < b.code ? -1 : 1); resignLog(G, base.st, R);
      return verifySummary(R, el, null, '<p>Added a record with “5 votes” and forged signatures.</p>'); }
    if (id === 'N4') { R = clone(base.R); R.tally.contests[0].options[0].result += 3; resignLog(G, base.st, R); return verifySummary(R, el, null, '<p>3 votes added to the first candidate in the published result.</p>'); }
    if (id === 'N5') { R = clone(base.R); R.tally.contests[0].options[1].partials[0].M = hx(G.pw(G.g, G.rnd())); resignLog(G, base.st, R); return verifySummary(R, el, null, '<p>Key holder 1 published a wrong partial decryption.</p>'); }
    if (id === 'N6') {
      const res = await simulateElection(G, GROUPS.lab, { manifest: LAB_MANIFEST, N: 20, mode: 'wrong', wrongRate: 0.5, challengeRate: 0.3 }, (i, n) => { el.innerHTML = '<p>Voting: ' + i + ' of ' + n + '…</p>'; }, tick);
      const nch = res.R.records.filter(r => r.state === 'CHALLENGED').length;
      return verifySummary(res.R, el, null, `<p>Voters challenged ${nch} ballots; in <b>${res.caught}</b> of them the content was not their choice — <b>the device is caught at level 1</b> (everyone sees this on their own phone). Still, ${res.wrongCast} replaced ballots went into the box: they are revealed by the difference between S and C (T3), and the result is taken from paper (H).</p>
        <p class="small">Calculation: if a device replaces k ballots and each voter challenges with probability c, the probability that the replacement goes unnoticed is (1 − c)^k. For c = 0.3 and k = 5 this is 17%, for k = 20 it is 0.08%.</p>`);
    }
    if (id === 'N7') {
      const m = { ...LAB_MANIFEST, contests: [LAB_MANIFEST.contests[1]] };
      const st0 = newElection(G, GROUPS.lab, { manifest: m, participants: 10, guardianNames: ['1', '2', '3'], contributions: ['x'] }); const ctx = ctxOf(st0);
      const N = 300; let hitA = 0, hitB = 0;
      const decode = (al, c0, c1) => { const L = 2n * G.Hq('leak', big(al)); if (big(c0) === (L + 1n) % G.q) return 1; if (big(c1) === L % G.q) return 0; return Math.random() < 0.5 ? 1 : 0; };
      for (let i = 0; i < N; i++) {
        const v = Math.random() < 0.5 ? 1 : 0; const ch = [{ id: 'C2', options: [{ id: 'C2-1', v }, { id: 'C2-2', v: 1 - v }] }];
        const a = scannerAlone(G, ctx, new Scanner(G, st0.K, 'leak'), ch)[0].selections[0]; if (decode(a.alpha, a.c0, a.c1) === v) hitA++;
        const b = processBallot(G, ctx, new Scanner(G, st0.K, 'leak'), new ControlModule(G, st0.K), ch).contests[0].selections[0]; if (decode(b.alpha, b.c0, b.c1) === v) hitB++;
        if (i % 10 === 9) { el.innerHTML = `<p>Ballot ${i + 1} of ${N}…</p>`; await tick(); }
      }
      el.innerHTML = `<table class="t3"><tr><th>Mode</th><th>Attacker guessed the vote</th></tr><tr class="bad"><td>Scanner alone</td><td><b>${hitA} of ${N}</b> (${Math.round(hitA / N * 100)}%)</td></tr><tr class="ok"><td>Scanner + control module (DP-1b)</td><td><b>${hitB} of ${N}</b> (${Math.round(hitB / N * 100)}%) — plain guessing</td></tr></table>
        <p>All proofs are valid in both modes — ordinary verification does not see the backdoor. The control module neutralises it: after its re-randomisation the published numbers do not depend on what the scanner chose.</p>`; return;
    }
    if (id === 'N8') {
      const st0 = newElection(G, GROUPS.lab, { manifest: LAB_MANIFEST, participants: 10, guardianNames: ['1', '2', '3'], contributions: ['x'] }); const ctx = ctxOf(st0);
      const ch1 = randomChoices(LAB_MANIFEST);
      const p1 = prepareBallot(G, st0, ch1, { alone: true }); const rec1 = finishBallot(G, st0, p1, 'CAST'); st0.records.push(clone(rec1)); // the second voter gets the same receipt
      const dupAlone = code20(rec1.code);
      const sc = new Scanner(G, st0.K); const pub = sc.commit(ch1); const cm1 = new ControlModule(G, st0.K), cm2 = new ControlModule(G, st0.K);
      cm1.commitSeed(ctx); cm2.commitSeed(ctx); cm1.sanitize(ctx, pub); const chalB = cm2.sanitize(ctx, pub);
      const finalB = cm2.finalize(ctx, sc.respond(chalB)); const codeB = code20(ballotCode(G, ctx, finalB, 1));
      const sc2 = new Scanner(G, st0.K); const pub2 = sc2.commit(ch1); const cmA = new ControlModule(G, st0.K); cmA.commitSeed(ctx); const chA = cmA.sanitize(ctx, pub2); const codeA = code20(ballotCode(G, ctx, cmA.finalize(ctx, sc2.respond(chA)), 1));
      const P = {}; for (const c of LAB_MANIFEST.contests) { P[c.id] = {}; for (const o of c.options) P[c.id][o.id] = 0; }
      closePrecinct(G, st0, P, 2); const R0 = buildRecord(G, st0); const T19 = evaluateTriggers(R0).find(t => t.code === 'T19');
      el.innerHTML = `<p><b>Module off:</b> both voters received the code ${fmtCode(dupAlone)}. Each will find “their” code, but it appears twice in the log → <span class="bad">trigger T19 ${T19.fired ? 'fired' : 'did not fire'}</span>.</p>
        <p><b>Module on:</b> even if the scanner submits the same ciphertexts, the code is computed by the module after its re-randomisation: ${fmtCode(codeA)} and ${fmtCode(codeB)} — <span class="ok">the codes differ; giving two people the same receipt is impossible without collusion of the two manufacturers</span>.</p>`; return;
    }
    if (id === 'N9' || id === 'N10') {
      const res = await simulateElection(G, GROUPS.lab, { manifest: LAB_MANIFEST, N: 20, stuff: 3, witnesses: id === 'N10' }, (i, n) => { el.innerHTML = '<p>Voting: ' + i + ' of ' + n + '…</p>'; }, tick);
      return verifySummary(res.R, el, null, id === 'N9' ? '<p>All cryptographic checks <b>confirm</b> the stuffing: the ballots are real, went through the real kit, H was adjusted. There is nothing to catch — the system can only <b>announce</b> that the station is unwitnessed and its votes are enough to change the outcome (T15).</p>'
        : '<p>Cryptography again confirms everything, but the witness counted 20 people while there are 23 records.</p>', id === 'N9' ? 'Not prevented, but announced.' : 'Caught.');
    }
    if (id === 'N11' || id === 'N12') {
      st = clone(base.st); const Rorig = base.R;
      const prep = prepareBallot(G, st, LAB_MANIFEST.contests.map(c => ({ id: c.id, options: c.options.map((o, k) => ({ id: o.id, v: k === 0 ? 1 : 0 })) })));
      const i = st.records.findIndex(r => r.state === 'CAST'); const gone = code20(st.records[i].code);
      st.records.splice(i, 1); finishBallot(G, st, prep, 'CAST'); st.S = clone(base.st.S);
      const P = st.closing_report.body.manual_P, box = st.closing_report.body.ballots_in_box;
      closePrecinct(G, st, P, box); runTally(G, st, { 1: base.st.shares[0], 3: base.st.shares[2] }); R = buildRecord(G, st);
      if (id === 'N11') return verifySummary(R, el, null, `<p>Record ${fmtCode(gone)} was replaced with another; the report was re-signed with the devices’ keys. All signatures and proofs are valid.</p>`);
      return verifySummary(R, el, Rorig.log.head, `<p>The verifier was shown the altered version. A participant kept a copy of the “head” of the real log: root ${short(Rorig.log.head.root)}.</p>`);
    }
  } catch (e) { el.innerHTML = '<p class="bad">Error: ' + esc(e.message) + '</p>'; console.error(e); }
}

// ---------- Printable materials ----------
function rMaterials() {
  return `<div class="card"><h3>Printable materials</h3><p>Press a button — a print window opens with only this material.</p>
   <div class="btnrow"><button onclick="printMat('memo')">One-minute leaflet</button><button onclick="printMat('ballots')">Paper ballots</button>
   <button onclick="printMat('cards')">Code cards (exchange box)</button><button onclick="printMat('survey')">Participant questionnaire</button><button onclick="printMat('script')">Facilitator’s script</button></div></div>
   <div class="card"><h3>What to prepare for a session (20–50 people, 75–90 minutes)</h3><ul>
   <li>A laptop with this file (no internet needed); a projector for the code board. For 40–50 people two laptops — two stations — are better.</li>
   <li>A screen or corner for the booth; a box as ballot box; a box as exchange box for code cards.</li>
   <li>Paper ballots for all participants + 10%; pens; code cards.</li>
   <li>Numbers for participants (1…N) — for drawing witnesses; 3 volunteers as key holders.</li>
   <li>Questionnaires (5 minutes at the end); a way for participants to get the election record file on their phones (messenger, group chat).</li></ul></div>`;
}
function printMat(kind) {
  const m = APP.st ? APP.st.manifest : manifestFrom(APP.setupDraft || DEFAULT_SETUP);
  const N = (APP.st && APP.st.lottery.participants) || (APP.setupDraft || DEFAULT_SETUP).N;
  let html = '';
  if (kind === 'memo') html = Array(2).fill(`<div class="pmemo"><h2>Your vote is secret — and it can be checked</h2><p>Your ballot is counted by hand and mixed with the others. The code on the screen does not contain your choice. You do not have to take a receipt, and you may take any receipt from the box at the exit — so nobody can demand your receipt from you. The number on the ballot is invisible and not linked to you.</p><p><b>Check:</b> after publication find your own (or any card you took) code on your phone. If you want to test the device’s honesty, press “Challenge”: the ballot will be opened and you will vote again.</p></div>`).join('');
  if (kind === 'ballots') html = Array.from({ length: Math.min(N + 5, 120) }, () => `<div class="pballot"><h3>${esc(m.title)}</h3><p class="small">Put one mark in each question</p>${m.contests.map(c => `<p><b>${esc(c.title)}</b></p>${c.options.map(o => `<p class="pbox">☐ ${esc(o.title)}</p>`).join('')}`).join('')}</div>`).join('');
  if (kind === 'cards') html = `<div class="pcards">${Array.from({ length: 24 }, () => `<div class="pcard">Ballot code<br><br>_____ _____ _____ _____<br><span class="small">This card can be exchanged in the box at the exit</span></div>`).join('')}</div>`;
  if (kind === 'survey') html = Array(2).fill(`<div class="psurvey"><h3>Participant questionnaire (anonymous, 5 minutes)</h3><ol>
   <li>Can anyone learn from the code on your receipt whom you voted for? ☐ yes ☐ no ☐ don’t know</li>
   <li>Can you use the receipt to prove to another person how you voted? ☐ yes ☐ no ☐ don’t know</li>
   <li>Who can decrypt an individual vote? ☐ any key holder ☐ only a collusion of at least two holders ☐ the organiser ☐ don’t know</li>
   <li>If the device replaces a vote and you press “Challenge”, what happens? ☐ it is visible on any phone ☐ nothing is visible ☐ don’t know</li>
   <li>If the electronic result differs from paper, which counts as the result? ☐ electronic ☐ hand count of paper ☐ don’t know</li>
   <li>Did you check your code after voting? ☐ yes ☐ no ☐ didn’t understand how</li>
   <li>Did you take someone else’s card from the box? ☐ yes ☐ no. Was it clear why the box is there? ☐ yes ☐ no</li>
   <li>How much do you trust that the result reflects the participants’ votes? Before checking: 1 2 3 4 5. After checking: 1 2 3 4 5</li>
   <li>(optional) Which option did you vote for in the first question? ____________</li>
   <li>What was unclear? ______________________________________________</li></ol></div>`).join('');
  if (kind === 'script') html = `<div class="pscript"><h2>Facilitator’s script (75–90 min)</h2><ol>
   <li><b>0–10 min.</b> Why we are here: to test whether we can trust the result without trusting the organisers. Hand out the leaflet and read it aloud. Hand out numbers. Collect contributions to the draw (any words). 3 volunteers become key holders.</li>
   <li><b>10–15 min.</b> “Setup” tab: key holders enter names and passwords; ceremony; announce the witnesses’ numbers. Witnesses receive a sheet for counting turnout.</li>
   <li><b>15–40 min.</b> Voting: a poll worker hands out a paper ballot and presses “Issue a ballot”. The voter marks the paper and the screen, sees the code and decides: cast or challenge. Ask 3–5 people to challenge a ballot. Paper into the box; the code card optionally into the exchange box.</li>
   <li><b>40–50 min.</b> End voting. Open the box, mix, count aloud, enter H. Print the report; witnesses enter their turnout count and photograph the fingerprint.</li>
   <li><b>50–60 min.</b> Tally: two key holders enter passwords. Show the three numbers H, S, C. Publish and distribute the file. Participants look up their codes and the challenged ballots on their phones.</li>
   <li><b>60–75 min.</b> Attack lab: A2 (deletion), A9/A10 (stuffing without and with a witness), A7 (covert channel), A6 (replacement in the scanner), A12 (forked log). For each, ask the room: “Do you think it will be caught?”</li>
   <li><b>75–90 min.</b> Questionnaire (5 min), discussion. Record: voting time, how many people checked their code, how many challenged, how many took someone else’s card.</li></ol></div>`;
  $('printArea').innerHTML = html; document.body.classList.add('printing'); window.print(); setTimeout(() => document.body.classList.remove('printing'), 500);
}

// ---------- start ----------
load();
if (EMBEDDED) { TAB = 'verify'; }
$('orgToggle').onclick = () => { document.body.classList.toggle('org'); renderTabs(); };
if (!EMBEDDED) $('orgToggle').style.display = 'none';
renderTabs(); render();
