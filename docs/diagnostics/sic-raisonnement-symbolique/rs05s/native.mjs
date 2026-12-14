import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { measure } from '../../../../src/logos-engine/v6-topological-recolor-geometry.ts';
import { preserveChoice } from '../../../../src/sic/inner-voice-preserve-choice.ts';
import { register } from '../rs05r/register.mjs';
await import('../rs05o/native.mjs');
const audit = globalThis.experimentAudit,
  choices = [];
globalThis.experimentAudit = () => ({ ...audit(), choices });
globalThis.protectChoice = (o, rows, command) => {
  if (command.action_ref !== 'ACTION6' || !command.data) return false;
  const scene = measure(rows, o, [], { examples: true });
  if (
    !scene ||
    scene.active == null ||
    scene.bodies.length > 32 ||
    scene.bodies.filter((b) => b.relation_kind !== 'pocket').length > 12
  )
    return false;
  const { x, y } = command.data;
  const well = scene.wells.find((w) => w.cells.some(([a, b]) => a === x && b === y));
  if (!well || well.value === scene.active) return false;
  const at = o.observation_ref;
  const bodies = scene.bodies.filter((b) => b.cells.some(([x, y]) => rows[y][x] !== b.target));
  if (bodies.some((b) => new Set(b.cells.map(([x, y]) => rows[y][x])).size !== 1)) return false;
  const waiting = bodies.some((b) => b.relation_kind === 'shell');
  const opportunities = bodies.map((b, i) => ({
    input: 'apply/' + i,
    needs: 'ink/' + b.target,
    ready: !waiting || b.relation_kind === 'shell',
    source: at + '#body/' + i,
  }));
  const current = 'ink/' + scene.active,
    offered = 'ink/' + well.value;
  const pending = opportunities.filter((t) => t.needs === offered);
  const hypotheses = pending.map((t) => register(at, at, 'select/' + well.value, offered, t.input));
  const facts = {
    at,
    current,
    offered,
    exclusive: true,
    opportunities,
    dependencies: hypotheses.filter((p) => p.priorMissing).map((p) => p.consumer),
  };
  const answer = preserveChoice(facts);
  const direct =
    opportunities.some((t) => t.needs === current && t.ready) &&
    pending.length > 0 &&
    pending.every((t) => !t.ready);
  choices.push({ facts, answer, direct, cut: preserveChoice({ ...facts, dependencies: [] }).preserve });
  return answer.preserve;
};
registerHooks({
  load(url, ctx, next) {
    const r = next(url, ctx);
    if (url.endsWith('/sic/test-prepared-effects.ts')) {
      const s = String(r.source),
        token = 'if (!command) return null;';
      assert.equal(s.split(token).length, 2);
      r.source = s.replace(
        token,
        token + '\n if(experiment.witnessedPreview&&globalThis.protectChoice(o,rows,command))return null;',
      );
    }
    return r;
  },
});
