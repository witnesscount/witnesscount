// ===================== ELECTION: the course of an election at one station =====================
function newElection(G, groupParams, opt) {
  const manifest = opt.manifest;
  const cer = ceremony(G, opt.guardianNames, 2);
  const devices = { scanner: keygen(G), control: keygen(G), operator: keygen(G) };
  const Q = G.Hq('Q', G.p, G.g, big(cer.K), digestInt(manifest), digestInt(cer.pub));
  const lot = drawLots(opt.contributions, opt.participants, 2, 'witness');
  const S = {}; for (const c of manifest.contests) { S[c.id] = {}; for (const o of c.options) S[c.id][o.id] = 0; }
  return {
    group: { name: groupParams.name, bits: groupParams.bits, seed: groupParams.seed, counter: groupParams.counter, p: groupParams.p, g: groupParams.g },
    manifest, ceremony: cer.pub, K: cer.K, Q: hx(Q), shares: cer.shares, devices,
    lottery: { contributions: opt.contributions, participants: opt.participants, witnesses: lot.chosen, seed: lot.seed },
    records: [], S, refusals: 0, ballots_issued: 0, closing_report: null, witness_statements: [], tally: null, published: null,
    scannerMode: opt.scannerMode || 'honest', wrongRate: opt.wrongRate || 0,
  };
}
const ctxOf = st => ({ Q: big(st.Q), K: st.K, precinct: st.manifest.precinct, kit: st.manifest.kit });

// Step 1: the voter marked a choice, the “scanner” read it -> the two devices build the record. The code is known BEFORE the decision “cast / challenge”.
function prepareBallot(G, st, choices, opts = {}) {
  const scanner = new Scanner(G, st.K, opts.mode || st.scannerMode, opts.wrongRate ?? st.wrongRate);
  const ctx = ctxOf(st);
  if (opts.alone) {
    const contests = scannerAlone(G, ctx, scanner, choices);
    return { contests, code: ballotCode(G, ctx, contests, 1), r1: scanner.revealR1(), r2: scanner.revealR1().map(() => 0n), choices, encryptedPlain: scanner.plain, wrong: scanner.wrongThis };
  }
  const control = new ControlModule(G, st.K);
  const res = processBallot(G, ctx, scanner, control, choices);
  res.choices = choices; return res;
}
// Step 2: “Cast” or “Challenge”. Both signatures are applied after the decision (the state is set by the control module’s button).
function finishBallot(G, st, prep, action) {
  const body = { type: 'ballot', code: prep.code, precinct: st.manifest.precinct, kit: st.manifest.kit, epoch: 1, state: action, contests: prep.contests };
  if (action === 'CHALLENGED') {
    let k = 0; body.reveal = [];
    for (const c of prep.contests) for (const s of c.selections) {
      const enc = prep.encryptedPlain.find(x => x.id === c.id).options.find(o => o.id === s.option).v;
      body.reveal.push({ contest: c.id, option: s.option, v: enc, r1: hx(prep.r1[k]), r2: hx(prep.r2[k]) }); k++;
    }
  }
  const rec = { ...body, sigs: { scanner: sign(G, st.devices.scanner.sk, body), control: sign(G, st.devices.control.sk, body) } };
  st.records.push(rec);
  if (action === 'CAST') for (const c of prep.choices) for (const o of c.options) if (o.v) st.S[c.id][o.id]++;
  return rec;
}
function closePrecinct(G, st, manualP, ballotsInBox) {
  const sorted = [...st.records].sort((a, b) => a.code < b.code ? -1 : a.code > b.code ? 1 : 0);
  st.records = sorted;
  const body = { type: 'closing_report', precinct: st.manifest.precinct, kit: st.manifest.kit, epochs: [1],
    counters: { cast: st.records.filter(r => r.state === 'CAST').length, challenged: st.records.filter(r => r.state === 'CHALLENGED').length, refusals: st.refusals },
    manual_P: manualP, scanner_S: st.S, ballots_in_box: ballotsInBox, records_root: merkleRootHex(sorted) };
  st.closing_report = { body, sigs: { scanner: sign(G, st.devices.scanner.sk, body), control: sign(G, st.devices.control.sk, body) } };
  return st.closing_report;
}
function partialDecrypt(G, Q, j, sHex, A) {
  const s = big(sHex), M = G.pw(A, s), w = G.rnd();
  const c = G.Hq('dec', Q, j, A, M, G.pw(G.g, w), G.pw(A, w));
  return { guardian: j, M: hx(M), c: hx(c), u: hx((w + c * s) % G.q) };
}
// shares: {j: shareHex} — at least two holders
function runTally(G, st, shares) {
  const used = Object.keys(shares).map(Number).sort((a, b) => a - b);
  const Q = big(st.Q), cast = st.records.filter(r => r.state === 'CAST');
  const contests = st.manifest.contests.map(c => ({ id: c.id, options: c.options.map(o => {
    let A = 1n, B = 1n;
    for (const r of cast) { const s = r.contests.find(x => x.id === c.id).selections.find(x => x.option === o.id); A = G.mul(A, big(s.alpha)); B = G.mul(B, big(s.beta)); }
    const partials = used.map(j => partialDecrypt(G, Q, j, shares[j], A));
    let denom = 1n; for (const pd of partials) denom = G.mul(denom, G.pw(big(pd.M), lagrange(G, pd.guardian, used)));
    const gm = G.mul(B, G.pw(denom, G.q - 1n));
    let cur = 1n, found = -1; for (let t = 0; t <= cast.length; t++) { if (cur === gm) { found = t; break; } cur = G.mul(cur, G.g); }
    return { id: o.id, A: hx(A), B: hx(B), partials, result: found };
  }) }));
  st.tally = { guardians_used: used, contests };
  return st.tally;
}
function buildRecord(G, st) {
  const R = { format: 'demo-election-record-1', group: st.group, manifest: st.manifest, ceremony: st.ceremony, K: st.K, Q: st.Q,
    devices: { scanner_pk: st.devices.scanner.pk, control_pk: st.devices.control.pk, operator_pk: st.devices.operator.pk },
    lottery: { contributions: st.lottery.contributions, participants: st.lottery.participants, witnesses: st.lottery.witnesses },
    records: st.records, closing_report: st.closing_report, witness_statements: st.witness_statements, tally: st.tally };
  const entries = logEntries(R);
  const head = { size: entries.length, root: merkleRootHex(entries) };
  R.log = { head, sig: sign(G, st.devices.operator.sk, head) };
  return R;
}
function resignLog(G, st, R) { // for attacks: the log operator re-signs a modified record
  const entries = logEntries(R); const head = { size: entries.length, root: merkleRootHex(entries) };
  R.log = { head, sig: sign(G, st.devices.operator.sk, head) }; return R;
}
function randomChoices(manifest, rnd = Math.random) {
  return manifest.contests.map(c => { const k = Math.floor(rnd() * c.options.length); return { id: c.id, options: c.options.map((o, i) => ({ id: o.id, v: i === k ? 1 : 0 })) }; });
}
function choicesToText(manifest, choices) {
  return choices.map(c => { const mc = manifest.contests.find(x => x.id === c.id); const o = c.options.find(x => x.v === 1); return mc.title + ': ' + (o ? mc.options.find(x => x.id === o.id).title : '—'); }).join('; ');
}
// Simulate a whole election (for the lab and the quick demonstration)
async function simulateElection(G, groupParams, opt, onProgress = () => {}, yieldFn = async () => {}) {
  const st = newElection(G, groupParams, { manifest: opt.manifest, participants: opt.N, guardianNames: ['Key holder 1', 'Key holder 2', 'Key holder 3'], contributions: opt.contributions || ['teaching contribution ' + Date.now()], scannerMode: opt.mode || 'honest', wrongRate: opt.wrongRate || 0 });
  const truth = []; const P = {}; for (const c of opt.manifest.contests) { P[c.id] = {}; for (const o of c.options) P[c.id][o.id] = 0; }
  let caught = 0, wrongCast = 0;
  for (let i = 0; i < opt.N; i++) {
    const ch = randomChoices(opt.manifest);
    let prep = prepareBallot(G, st, ch, { alone: opt.alone });
    while (Math.random() < (opt.challengeRate || 0)) {
      finishBallot(G, st, prep, 'CHALLENGED');
      const rec = st.records[st.records.length - 1];
      const v = verifyReveal(G, ctxOf(st), rec);
      const want = ch.flatMap(c => c.options.filter(o => o.v).map(o => c.id + ':' + o.id)).sort().join();
      const got = (v.plain || []).map(x => x[0] + ':' + x[1]).sort().join();
      if (want !== got) caught++;
      prep = prepareBallot(G, st, ch, { alone: opt.alone });
    }
    if (prep.wrong) wrongCast++;
    finishBallot(G, st, prep, 'CAST');
    for (const c of ch) for (const o of c.options) if (o.v) P[c.id][o.id]++;
    truth.push(ch); onProgress(i + 1, opt.N); await yieldFn();
  }
  const extra = opt.stuff || 0; // stuffing: the commission “votes” for absent voters through the real kit
  for (let i = 0; i < extra; i++) {
    const ch = opt.manifest.contests.map(c => ({ id: c.id, options: c.options.map((o, k) => ({ id: o.id, v: k === 0 ? 1 : 0 })) }));
    finishBallot(G, st, prepareBallot(G, st, ch), 'CAST');
    for (const c of ch) for (const o of c.options) if (o.v) P[c.id][o.id]++;
  }
  closePrecinct(G, st, P, opt.N + extra);
  if (opt.witnesses !== false) {
    const fp = fingerprint(st.closing_report);
    for (const w of st.lottery.witnesses) st.witness_statements.push({ witness: w, present_open: true, present_close: true, turnout_count: opt.N, report_fingerprint: fp });
  }
  runTally(G, st, { 1: st.shares[0], 3: st.shares[2] });
  return { st, R: buildRecord(G, st), caught, wrongCast };
}
if (typeof module !== 'undefined') module.exports = { newElection, prepareBallot, finishBallot, closePrecinct, runTally, buildRecord, resignLog, simulateElection, randomChoices, choicesToText, ctxOf, partialDecrypt };
