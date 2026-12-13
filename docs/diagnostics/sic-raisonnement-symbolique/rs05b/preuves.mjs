// Vérifier les commandes appliquées, pas seulement les propositions.
import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { reviewResponse } from '../../../../src/sic/coherence-probe.ts';
import { supposer } from '../rs04/supposer.mjs';

const dir = process.argv[2];
const rows = [],
  cases = [];
const input = (mode) =>
  readFileSync(join(dir, mode + '.jsonl'), 'utf8')
    .trim()
    .split(/\r?\n/)
    .map((x) => JSON.parse(x));
const command = (t) => t.action + ':' + [t.data.x, t.data.y].join(',');
const summarize = (g) => g.steps.map(({ a, data, from, to }) => [a, data, from, to]);
for (const variation of ['', 'palette', 'reflection']) {
  const modes = variation
    ? ['témoin', 'complet']
    : ['témoin', 'sans-bca', 'sans-voix', 'complet', 'forme', 'sans-retour'];
  const arms = Object.fromEntries(modes.map((mode) => [mode, input(mode + variation)]));
  for (const mode of modes)
    assert.deepEqual(
      arms[mode].map((g) => g.code),
      ['CATR', 'UPST'],
    );
  for (const [i, control] of arms['témoin'].entries()) {
    const combined = arms.complet[i];
    const key = { jeu: control.code, interface: variation || 'originale' };
    const row = { ...key };
    for (const mode of modes) {
      const g = arms[mode][i];
      assert.equal(g.start, 1);
      assert.equal(g.finish, 1);
      assert.equal(g.parallelWorkers, 1);
      assert.equal(g.solver, 'sic');
      assert.equal(g.resets, 0);
      assert.equal(g.issued, g.sic);
      assert.equal(g.issued, g.steps.length);
      assert.equal(g.issued, g.executedTickets.length);
      assert.equal(g.levels[0].won, true);
      assert.equal(g.sourceInterface ?? '', variation);
      if (mode.startsWith('sans-') && mode !== 'sans-retour') assert.deepEqual(summarize(g), summarize(control));
      if (mode === 'forme' || mode === 'sans-retour') assert.deepEqual(summarize(g), summarize(combined));
      row[mode] = g.issued;
    }
    const first = combined.executedTickets.findIndex((t) => t.rs05);
    if (first !== -1) {
      assert.deepEqual(summarize(combined).slice(0, first), summarize(control).slice(0, first));
      assert.equal(
        command(control.executedTickets[first]),
        combined.executedTickets[first].rs05.decision.original,
      );
    } else assert.deepEqual(summarize(combined), summarize(control));
    for (const [j, t] of combined.executedTickets.entries()) {
      if (!t.rs05) continue;
      const { decision: d, proof, source, criterion, selected, alternative } = t.rs05;
      const prior = combined.executedTickets[j - 1],
        step = combined.steps[j];
      assert.equal(criterion, 'input.discriminate_shape');
      assert.equal(command(prior), d.actionTested);
      assert.equal(command(t), d.action);
      assert.equal(prior.outcome.observation_ref, source);
      assert.equal(d.evidence, source);
      assert.equal(prior.planId, 'sic-plan:' + d.ref);
      assert.equal(t.planId, 'sic-plan:' + source);
      assert.ok(proof.includes(d.ref) && proof.includes(source));
      assert.equal(t.outcomeCount, 1);
      assert.equal(t.outcome.sic_plan, t.planId);
      assert.equal(t.outcome.reason, 'observed_public_input_return');
      assert.ok(source.endsWith(step.from) && t.outcome.observation_ref.endsWith(step.to));
      assert.ok(combined.steps[j - 1].pixels > 0);
      assert.deepEqual(t.data, step.data);
      assert.equal(d.verdicts.changed, 'confirmed');
      const [x, y, r, b] = selected.box;
      const w = r - x + 1,
        h = b - y + 1;
      assert.equal(w, d.control.height);
      assert.equal(h, d.control.width);
      assert.equal(w * h, selected.shape.area);
      assert.equal(d.control.ink, selected.shape.color);
      const facts = [
        ['forme', d.actionTested, h + 'x' + w],
        ['forme', d.action, w + 'x' + h],
        ['interface', d.actionTested, t.action],
        ['interface', d.action, t.action],
        ['disponible', d.action],
        ...d.predictions.map((p) => ['prévoit', p.model, p.action, p.outcome]),
      ];
      const claims = supposer(
        facts.map((fait, k) => ({ fait, ref: k === 0 ? d.ref : source, contexte: source, instant: j })),
        { contexte: source, instant: j },
      );
      assert.ok(claims.some((c) => c.id === d.analogy && c.roles.A === d.actionTested && c.roles.B === d.action));
      assert.ok(claims.some((c) => c.id === d.rule && c.roles.T === d.action));
      const audit = reviewResponse(step.to, step.from, t.outcome.observation_ref);
      cases.push({
        ...key,
        geste: j + 1,
        apprentissage: j,
        source,
        proof,
        ...d,
        autre: alternative.box,
        cible: selected.box,
        pixelsAvant: combined.steps[j - 1].pixels,
        pixels: step.pixels,
        retour: t.outcome.observation_ref,
        effetReluAprèsCoup: audit.verdicts,
      });
    }
    rows.push({ ...row, delta: combined.issued - control.issued });
  }
}
console.table(rows);
writeFileSync(
  new URL('tickets.json', import.meta.url),
  JSON.stringify({ comparaisons: rows, cas: cases }, null, 2) + '\n',
);
