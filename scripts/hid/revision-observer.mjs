// Supplemental ablation only. No controller, stored lessons, corpus, fallback
// or game metadata. Replace optional branches by abstentions at import time.
// The active models, their competition, online updates and searches are unchanged.
import { registerHooks } from 'node:module';
import { once } from 'node:events';
import assert from 'node:assert/strict';

const omitted = new Map(
  Object.entries({
    'sic/gsa-pilot.ts': 'GsaPilot',
    'gsa/review.ts': 'Review',
    'gsa/experiments.ts': 'Experiments',
    'gsa/transfer.ts': 'Transfer',
    'gsa/roles.ts': 'Roles',
    'gsa/team.ts': 'Team',
    'gsa/grip.ts': 'Grip',
    'gsa/mobile-control.ts': 'MobileControl',
    'gsa/taught-inquiry.mjs': 'TaughtInquiry',
    'gsa/semantic-policy.mjs': 'SemanticPolicy',
  }),
);
const switches = new Map(
  Object.entries({
    'gsa/grids.ts': 'export const gridRules = () => () => undefined',
    'gsa/contingency.ts': 'export const conditions = () => () => undefined',
    'gsa/permutations.ts': 'export const permutations = () => () => undefined',
    'gsa/covariance.ts': 'export function transport(){ throw Error("Unexpected donor request") }',
    // Removing this bonus can only withhold corroboration from the score.
    'sic/gsa-native-library.ts': 'export const agreement = {run: () => undefined}',
  }),
);
const prefix = new URL('../../src/', import.meta.url).href;
const loaded = new Set(),
  ablated = new Set();
registerHooks({
  load(url, ctx, next) {
    if (url === 'node:crypto') return next(url, ctx);
    assert(url.startsWith(prefix), 'Unexpected import ' + url);
    const path = url.slice(prefix.length);
    if (omitted.has(path) || switches.has(path)) {
      ablated.add(path);
      return {
        format: 'module',
        shortCircuit: true,
        source:
          switches.get(path) ??
          `export class ${omitted.get(path)} {reset(){} boundary(){} choose(){} predict(){} observe(){} record(){} propose(){} forecast(){}}`,
      };
    }
    assert(
      /^(?:gsa|logos-engine)\/.+\.(?:ts|mjs)$/.test(path) ||
        path === 'sic/observed-command-frontier.ts' ||
        path === 'gsa/world-ontology.json',
      path,
    );
    assert(
      !/oracle|game[s]?\/|native-runtime|replay|taught-model|semantic-prior|controller|action-loop/i.test(
        path,
      ),
      path,
    );
    loaded.add(path);
    return next(url, ctx);
  },
});

const { Autonomous } = await import('../../src/gsa/autonomous.ts');
const { measureNativeObservation, publicFrameHash, ObservedInputDomain } = await import(
  '../../src/logos-engine/v6-native-observer.ts'
);
const [variant] = process.argv.slice(2);
assert(['base', 'full'].includes(variant));
if (variant === 'base') {
  // Same ablation as the matched historical arm, applied on top of the
  // restricted observer. No identities enter the child in either arm.
  const { VisualAxes } = await import('../../src/gsa/visual-axes.mjs');
  VisualAxes.prototype.disabled = true;
  for (const name of [
    'Contact',
    'Resource',
    'Schedule',
    'Assignment',
    'Grasp',
    'Passage',
    'Joint',
    'Split',
    'Displacement',
  ]) {
    const models = await import('../../src/gsa/' + name.toLowerCase() + '-lab.mjs');
    models[name + 'Lab'].prototype.propose = () => undefined;
  }
}
const pilot = new Autonomous(undefined, false, 'off', 40);
const send = (msg) => new Promise((resolve, reject) => process.send(msg, (e) => (e ? reject(e) : resolve())));
let revision = 0;
const read = async ({ rows, allowed, left, credit }) => {
  assert.equal(rows.length, 64);
  assert(rows.every((row) => row.length === 64));
  assert(allowed.every(Number.isInteger));
  assert(Number.isInteger(left) && left >= 0);
  assert.equal(typeof credit, 'boolean');
  const o = await measureNativeObservation(
    {
      frame_rows: rows,
      frame_hash: await publicFrameHash(rows),
      level: 1,
      levels_completed: Number(credit),
      state: 'NOT_FINISHED',
      available_action_refs: allowed.map((id) => 'ACTION' + id),
    },
    ++revision,
    'isolated',
  );
  return { o, rows, inputs: [], left };
};
const message = async () => {
  const [m] = await once(process, 'message');
  return m;
};
const meta = () => ({ variant, loaded: [...loaded].sort(), ablated: [...ablated].sort() });
const first = message();
await send({ type: 'ready', ...meta() });
let m = await first,
  pending = false;
for (;;) {
  assert.deepEqual(Object.keys(m).sort(), ['allowed', 'credit', 'left', 'rows']);
  let b = await read(m),
    outcome;
  if (pending) outcome = await pilot.feedback(b);
  if (!pending || m.credit) {
    pilot.boundary();
    if (m.credit) b = await read({ ...m, credit: false });
  }
  if (!m.left) {
    await send({ type: 'end', outcome, ...meta() });
    break;
  }
  b.inputs = new ObservedInputDomain(250).candidates(b.o);
  const vote = await pilot.decide(b);
  if (!vote) {
    await send({ type: 'abstain', outcome, ...meta() });
    break;
  }
  assert(vote.source === b.o.observation_ref && vote.action && vote.strategy);
  assert(b.o.available_action_refs.includes(vote.action.action_ref));
  const next = message();
  await send({ type: 'act', action: vote.action, rule: vote.strategy, outcome });
  pending = true;
  m = await next;
}
process.disconnect();
