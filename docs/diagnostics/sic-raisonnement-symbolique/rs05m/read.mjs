import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { readProjection, readFeedback } from '../../../../src/sic/inner-voice-episode-reading.ts';
import { resolutionSentence } from '../../../../src/sic/resolution-language-en.ts';
import { isReasoningClause } from '../../../../src/sic/reasoning-english.ts';
import { explainMaintenance } from '../../../../src/sic/maintenance-reading.ts';
const read = (p) => JSON.parse(readFileSync(p));
const dir = process.argv[2],
  file = (name) => new URL(name, import.meta.url);
const games = ['SS10', 'SS11', 'SS12', 'SS13', 'SS14', 'SS15', 'PRSM'];
const hash = (x) => createHash('sha256').update(JSON.stringify(x)).digest('hex');
function extract(code) {
  const r = read(
    dir + '/' + (code === 'SS10' ? 'corrected' : 'complete-complet') + '/' + code + '-observe.json',
  );
  const { decisions, start, episodes } = r.experiment;
  const pre = new Map(),
    feedback = new Map(),
    extra = new Map();
  const at = (ref) => Number(ref.split(':revision:')[1].split(':')[0]);
  for (const { entrée: ref, step: s, observé, crédit } of start.retours) {
    if (!s.avant || !s.attendu) continue;
    const cell = (p) => Number(p.split('|')[1].split(',')[s.i]);
    const chosen = start.questions.some(
      (q) =>
        q.source === ref ||
        (at(q.source) + 1 === at(ref) &&
          q.choix === s.i + '/' + s.d &&
          start.retours.some((x) => x.entrée === q.source && x.step.select)),
    );
    const outcomeCount = chosen && s.contraste ? new Set(Object.values(s.prévisions)).size : undefined;
    const loads = (p) => p.split('|')[2].split(',').filter(Boolean).map(Number);
    const diff = (p, q) => loads(p).filter((n) => !loads(q).includes(n));
    const off = diff(s.avant, s.attendu),
      on = diff(s.attendu, s.avant);
    const load = off.length === 1 && on.length === 1 ? { from: off[0], to: on[0] } : undefined;
    pre.set(ref, {
      ref,
      from: cell(s.avant),
      to: cell(s.attendu),
      active: !!s.select,
      actor: s.i,
      load,
      outcomeCount,
    });
    if (!crédit && observé) feedback.set(ref, observé === s.attendu);
  }
  for (const e of episodes) {
    const selected = e.routes.find((x) => x.id === e.selected);
    let remaining = e.models.map((x) => x.id);
    for (const t of selected.tests) {
      const decision = decisions.find((x) => at(x.ref) === at(e.proof.source) + t.at - 1);
      assert.equal('ACTION' + decision.action.id, t.action);
      const result = e.results.find((x) => x.test.at === t.at);
      assert.ok(result);
      pre.set(decision.ref, {
        ref: decision.ref,
        from: t.origine,
        to: t.cible,
        peer: t.peer,
        outcomeCount:
          t.no.some((id) => remaining.includes(id)) && t.yes.some((id) => remaining.includes(id)) ? 2 : 1,
      });
      if (result.measured) feedback.set(decision.ref, result.result);
      remaining = result.remaining;
    }
  }
  for (const t of r.maintenance.cases.filter((x) => x.return)) {
    const common = {
      forecast: t.assessment,
      contact: Number(t.assessment.condition.split('@')[1]),
      destination: t.p.g,
      support: t.p.appui,
      gates: t.takeover.gates,
    };
    const [why, check] = explainMaintenance(common);
    extra.set(t.assessment.at, [
      { ...why, field: 'why' },
      { ...check, field: 'check' },
    ]);
  }
  const rows = decisions.map((d) => {
    const ref = d.ref,
      projection = pre.get(ref),
      ticket = hash([d.digest, ref, d.plan, d.index, d.action]);
    const f = {
      before: ref,
      ticket,
      changed: d.changed,
      level: d.level,
      credit: d.credit,
      matched: feedback.get(ref),
    };
    return { ref, projection, other: extra.get(ref), f };
  });
  assert.equal(
    rows.length,
    r.levels.reduce((n, l) => n + l.actions, 0),
  );
  assert.equal(new Set(rows.map((x) => x.f.ticket)).size, rows.length);
  return { code, trace: r.trace, tickets: r.tickets, rows };
}
const input = dir ? games.map(extract) : read(file('reading.json')).input;
const summary = [],
  examples = [];
const status = {};
for (const game of input) {
  const { code, rows } = game;
  const fields = { why: 0, check: 0, observed: 0 },
    stamp = hash(game);
  const render = (x, mode) => {
    if (mode === 'closed') return [];
    const out = [
      ...readProjection(x.projection ?? { ref: x.ref }),
      ...structuredClone(x.other ?? []),
      ...readFeedback(x.ref, x.f),
    ];
    for (const m of out) {
      assert.ok(m.source && isReasoningClause(m.clause));
      const text = resolutionSentence(m.clause);
      assert.ok(text, JSON.stringify(m));
      if (mode === 'open') m.text = text;
    }
    return out;
  };
  const examplesSeen = new Set();
  for (const [i, x] of rows.entries()) {
    render(x, 'closed');
    render(x, 'silent');
    const out = render(x, 'open');
    assert.deepEqual(readFeedback(x.ref), []);
    assert.deepEqual(readProjection({ ref: x.ref }), []);
    assert.deepEqual(
      out.filter((m) => m.field !== 'observed'),
      render({ ...x, f: undefined }, 'open'),
    );
    for (const m of out) fields[m.field]++;
    const key =
      out.map((m) => m.field).join('/') +
      (x.f.credit ? '/end' : '') +
      (x.f.matched === false ? '/contradiction' : '');
    if (!examplesSeen.has(key)) {
      examples.push({ code, n: i + 1, out });
      examplesSeen.add(key);
    }
  }
  assert.equal(hash(game), stamp);
  assert.equal(fields.observed, rows.length);
  summary.push({ code, actions: rows.length, ...fields });
}
for (const field of ['why', 'check', 'observed']) {
  const total = summary.reduce((s, r) => s + r.actions, 0),
    composed = summary.reduce((s, r) => s + r[field], 0);
  status[field] = { total, composed, missing: total - composed, mixed: 0, fixed: 0, unaudited: 0 };
}
console.log(JSON.stringify({ status, summary, input, examples }));
