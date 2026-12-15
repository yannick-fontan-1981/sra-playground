import assert from 'node:assert/strict';
import { read, save } from './recueillir.mjs';
import { sceneFrom, decide } from '../rs09d/lecteur.mjs';
const { exchangeSpan, checkExchange } = await import('../../../../src/sic/relay-range-inquiry.ts');

const frame = read('entree');
function projection(plan, ctx) {
  const { proof: r, line, cost } = plan;
  const field = ctx.h.relayField;
  const chosen = r.exposure.find((e) => e.id === r.choices.selected);
  assert.equal(chosen.cost, cost);
  const water = new Set(field.water);
  assert.ok(field.goals.every((g) => line.at(-1).after.actors.includes(g)));
  const role = ctx.h.roles[ctx.shape.inks[r.actor]];
  assert.ok(role.spans.some((x) => x.class === 'actor') && role.spans.some((x) => x.class === 'cargo'));
  const model = structuredClone(r);
  let c = 0,
    a = ctx.h.shape.inks.indexOf(ctx.scene.active.ink);
  const splits = [];
  for (const step of line) {
    c += 1 + Number(a !== step.actor);
    a = step.actor;
    const question = exchangeSpan(a, step, water);
    if (!question || a !== model.actor) continue;
    const old = model.inquiry.domain.length;
    assert.equal(checkExchange(model, step, water, 'before/' + c, 'after/' + c, true, false), true);
    const count = model.inquiry.domain.length;
    if (count !== old) splits.push({ at: c, remaining: count, ...question.span });
    if (splits.length === 1 && splits[0].at === c) {
      for (const [match, same, prior, returned] of [
        [false, true, 'a', 'b'],
        [false, false, 'a', 'b'],
        [true, false, 'a', 'a'],
      ]) {
        const shadow = structuredClone(r);
        assert.equal(checkExchange(shadow, step, water, prior, returned, match, same), false);
        assert.equal(shadow.inquiry.domain.length, same ? old - count : old);
      }
    }
  }
  assert.equal(c, cost);
  return {
    cost,
    stages: r.stages,
    initial: r.inquiry.domain.length,
    splits,
    expanded: r.expanded,
    site: r.site,
    bridge: r.bridge,
    used: r.rules,
    choices: r.exposure.length,
    exposure: chosen.exposure,
    commands: line.map((t) => [t.actor, t.action]),
  };
}
const output = [];
for (const variant of [0, 1, 2]) {
  const row = { variant };
  for (const rule of [undefined, 'C13', 'C20', 'C28']) {
    const z = sceneFrom(frame, variant);
    const result = await decide(z, rule);
    const key = rule ?? 'active';
    row[key] = result ? projection(result, z) : null;
    console.log(
      variant,
      key,
      result?.cost,
      row[key]?.splits.map((s) => [s.at, s.remaining]),
    );
    if (rule === 'C28') assert.equal(result, undefined);
    else assert.ok(result);
    if (!variant && (rule === 'C13' || !rule)) {
      const witness = read(rule ? 'direct' : 'linked');
      const real = witness.commands.filter(([c]) => c.id !== 6).map(([c]) => 'ACTION' + c.id);
      assert.deepEqual(
        real,
        result.line.map((t) => t.action),
      );
    }
  }
  for (const label of ['actor', 'cargo', 'direction', 'surface', 'ambiguous', 'foreign']) {
    const z = sceneFrom(frame, variant);
    const role = Object.values(z.h.roles).find((r) => r.transpose);
    if (label === 'direction') z.h.directions.pop();
    else if (label === 'surface') delete z.memory.support.evidence;
    else if (label === 'ambiguous')
      Object.values(z.h.roles).find((r) => !r.transpose).transpose = structuredClone(role.transpose);
    else if (label === 'foreign')
      role.spans.filter((t) => t.class === 'actor').forEach((t) => (t.control = ''));
    else role.spans = role.spans.filter((t) => t.class !== label);
    assert.equal(await decide(z), undefined, label);
  }
  output.push(row);
}
save('variantes', output);
