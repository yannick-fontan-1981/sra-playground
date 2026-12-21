import { packet, measure, movement } from './an396-measure.mjs';
import { createGameDispatcher } from '../../../../../src/runtime/native-game-dispatcher.ts';
import { loadLegacy } from './an-legacy.mjs';
import { replays } from './an289-receipts.mjs';
import { hash } from './an313-receipts.mjs';
import { read, publish } from './an316-io.mjs';
import { SceneReturn } from '../../../../../src/gsa/scene-return.mjs';
import { store, unpack } from './an352-io.mjs';
import assert from 'node:assert/strict';
const extra = process.argv.includes('--holdout');
const reference = extra ? unpack('AN406') : [];
const stageName = extra ? 'AN426' : 'AN406';
const results = [],
  window = read('AN397.json').budget.temporalSearch;
for await (const g of replays()) {
  for (const { code, refs, lag, protocol } of read('AN396-hypotheses.json').laws.filter(
    (t) => t.code === g.code,
  )) {
    const trials = [],
      seen = new Set();
    const controls = read('AN396-triples.json').results.find((r) => r.code === code).arms;
    const records = reference.find((t) => t.code === code)?.trials.filter((e) => !e.duplicate && !e.invalid);
    const simulator = extra
      ? new SceneReturn(
          records,
          Math.max(...read('AN411.json').results.find((t) => t.code === code).influential),
        )
      : null;
    for (const e of records ?? []) seen.add(e.sig);
    for (const stage of extra ? ['holdout'] : ['archive', 'probe'])
      for (const [context, ref] of refs.entries()) {
        const original = g.effects.slice(ref - window, ref).map((e) => e[1]);
        async function play(kind, edits, control) {
          const commands = original.map((c, i) => edits[window - i] ?? c);
          const sig = hash([context, commands]);
          if (seen.has(sig) && !control) return;
          const duplicate = seen.has(sig);
          seen.add(sig);
          const game = createGameDispatcher(loadLegacy);
          let b = await game.dispatch({ type: 'load', code, level: 1 });
          const act = (c) => game.dispatch({ type: 'action', actionId: c.id, data: c.data });
          for (const e of g.effects.slice(0, ref - window)) b = await act(e[1]);
          assert.equal(hash(packet(b)), hash(g.packets[ref - window]));
          const events = [],
            trial = {
              kind,
              context,
              sig,
              commands,
              events,
              duplicate,
              edits: Object.keys(edits)
                .filter((j) => hash(edits[j]) !== hash(original[window - j]))
                .map(Number),
            };
          trials.push(trial);
          for (const c of commands) {
            if (b.state !== 'NOT_FINISHED' || !b.availableActionIds.includes(c.id)) {
              trial.invalid = true;
              break;
            }
            if (extra && events.length === commands.length - simulator.span) {
              trial.early = simulator.estimate(hash(packet(b)), commands.slice(events.length));
            }
            const prev = b.frame;
            b = await act(c);
            const steps = movement(prev, b.frame);
            events.push({
              v: measure(prev, b.frame),
              point: !!c.data,
              count: steps.length,
              common: steps.length && steps.every((s) => hash(s) === hash(steps[0])) ? steps[0] : null,
              scene: hash(packet(b)),
            });
          }
          const c = g.effects[ref][1];
          trial.same = hash(packet(b)) === hash(g.packets[ref]);
          trial.frame = hash(b.frame) === hash(g.packets[ref][0]);
          if (trial.same) {
            const old = b.frame;
            b = await act(c);
            trial.actual = measure(old, b.frame);
          }
          if (control) {
            assert.equal(!!control.comparable, trial.same);
            if (trial.same) assert.deepEqual(control.actual, trial.actual);
          }
        }
        if (stage === 'holdout') {
          const alphabet = [...new Set(protocol.map((p) => p.id))].sort((a, b) => a - b);
          const j = simulator.span;
          for (let i = 0; i < 42; i++) {
            const seed = hash(['AN426/order/v1', i]);
            const sequence = Array.from(
              { length: 3 + (i % 4) },
              (_, k) => alphabet[parseInt(seed.slice(2 * k, 2 * k + 2), 16) % alphabet.length],
            );
            await play('holdout', Object.fromEntries(sequence.map((id, k) => [j - k, { id }])));
          }
          continue;
        }
        if (stage === 'probe') {
          // New interventions are centred on a *measured* change, never on
          // the historical lag. Use only the training trials and action alphabet.
          const pulses = trials.filter(
            (t) =>
              t.kind === 'single' &&
              t.actual &&
              hash(t.actual) !==
                hash(trials.find((b) => b.kind === 'original' && b.context === t.context).actual),
          );
          const alphabet = [...new Set(protocol.map((p) => p.id))].sort((a, b) => a - b);
          for (const j of new Set(pulses.flatMap((t) => t.edits))) {
            for (const [i, a] of alphabet.entries()) {
              const b = alphabet[(i + 1) % alphabet.length];
              for (const n of [1, 2, 3, 4, 5]) {
                if (j < n) continue;
                for (const order of [0, 1]) {
                  const sequence = Array.from({ length: n }, (_, k) => ((k + order) % 2 ? a : b));
                  await play('probe', Object.fromEntries(sequence.map((id, k) => [j - k, { id }])));
                }
              }
              for (const delta of [-2, -1, 1, 2])
                if (j + delta > 0 && j + delta <= window) await play('shift', { [j + delta]: { id: a } });
            }
          }
          continue;
        }
        await play('original', {});
        for (let j = 1; j <= window; j++) await play('single', { [j]: g.effects[refs[1 - context] - j][1] });
        for (const p of protocol.filter((p) => p.context === context)) {
          const c = { id: p.id },
            other =
              p.mode === 'repeat'
                ? c
                : p.mode === 'second input'
                  ? { id: (p.id % 5) + 1 }
                  : g.effects[refs[1 - context] - p.extra][1];
          await play('pair', { [lag]: c, [p.extra]: other });
        }
        for (const a of controls.filter((a) => a.context === context))
          await play('test', Object.fromEntries(a.sequence.map((id, i) => [lag - i, { id }])), a);
      }
    results.push({ code, trials });
  }
}
const digest = store(stageName, results);
publish(stageName + '.json', {
  digest,
  window,
  counts: results.map((r) => [
    r.code,
    r.trials.length,
    r.trials.filter((t) => t.kind === (extra ? 'holdout' : 'test')).length,
  ]),
});
console.log(
  stageName,
  results.map((r) => r.trials.length),
);
