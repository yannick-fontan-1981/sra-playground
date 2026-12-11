import assert from 'node:assert/strict';
import test from 'node:test';
import type { NativeObservation, NativePoint } from '../src/logos-engine/v6-native-types.ts';
import { chooseRecording, observeRecording, type Recording } from '../src/sic/recorded-replay-access.ts';
import { productionExperiment } from '../src/sic/production-experiment.ts';
import { recordingTargetInputs, eligibleTargets } from '../src/sic/recording-targets.ts';
import { recordingPriority } from '../src/sic/recording-priority.ts';

const site = (position: NativePoint) => ({ position, peer_support: [[6, 3] as NativePoint] });
const prep = (p: NativePoint) => ({ node: site(p), block: [6, 3] as NativePoint, ink: 4, event: null });
const start: NativePoint = [1, 1], far: NativePoint = [4, 1], near: NativePoint = [1, 2];
const rows = Array.from({ length: 5 }, () => Array<number>(8).fill(1));
const obs = (at: NativePoint) => ({ observation_ref: 'now',
  entities: [{ signature: 'x', bbox: [...at, ...at] }] }) as unknown as NativeObservation;
function state(): Recording {
  return { scene: { nodes: [site(near), site(far)], slots: [[0,0,0,0],[1,0,1,0]], goal: [7,4],
    body: { signature: 'x', start, size: [1,1], mask: [[0,0]], floor: 1, quantum: 1 } },
    epoch: 1, phase: 'save', vectors: { east: [1,0], west: [-1,0], south: [0,1], north: [0,-1] },
    paths: [], path: [start], node: null, preparation: prep(far), pending: [], route: [], evidence: ['now'], stopped: false };
}
const event = { tick: 1, changes: [{ pixel: [6,3] as NativePoint, before: 4, after: 1 }], ref: 'arrived', retained: false };
function run(mode: typeof productionExperiment.targets, s: Recording = state(), board = rows) {
  const old = productionExperiment.targets;
  try {
    productionExperiment.targets = mode;
    return chooseRecording(obs(s.path.at(-1)!), board, s);
  } finally { productionExperiment.targets = old; }
}
test('substitution bypasses specialist ranking, deprivation changes only the dominance edge', () => {
  const r = run('reference')!, c = run('candidate')!, d = run('deprived')!;
  assert.equal(r.targets?.origin, 'specialist');
  assert.equal(c.targets?.origin, 'compiled');
  assert.deepEqual(c.recording, r.recording);
  assert.deepEqual(c.targets?.inputs, d.targets?.inputs);
  assert.deepEqual(c.targets?.offered, [far]);
  assert.deepEqual(d.targets?.offered, [far,near]);
  assert.equal(c.command.action_ref, 'east');
  assert.equal(d.command.action_ref, 'south');
  // A premature contact does not license a commit in the deprived arm.
  const pending = { ...d.recording, pending: event.changes, path: [start,near], route: [] };
  assert.equal(run('deprived', pending), null);
});
test('partial measurements advance one obligation without asserting persistence', () => {
  const a = state(), third: NativePoint = [4,4];
  const s = { ...a, preparation: undefined, scene: { ...a.scene, nodes: [site(third),site(near),site(far)] },
    preparations: [{ ...prep(near), event }, prep(far)], path: [start,near] };
  const decision = run('candidate',s)!.targets!;
  assert.deepEqual(decision.offered,[far]);
  assert.equal(decision.inputs.status,'ready');
  assert.equal(decision.inputs.measured[0]!.retained,false);
  assert.deepEqual(run('reference',s)!.targets?.offered, decision.offered);
});
test('role selection is invariant to concrete sites, palette and node order', () => {
  for (const [x,y] of [[2,1],[1,3],[3,2]] as const) {
    const s=state(), a:NativePoint=[x,y], b:NativePoint=[x+3,y];
    const inputs=recordingTargetInputs({ ...s, scene: { ...s.scene,nodes:[site(b),site(a)] },
      preparation:{ ...prep(a), ink:8 } })!;
    assert.equal(inputs.status,'ready');
    assert.deepEqual(eligibleTargets(inputs.targets,recordingPriority).map(t=>t.position),[a]);
    assert.deepEqual(eligibleTargets([...inputs.targets].reverse(),recordingPriority).map(t=>t.position),[a]);
  }
});
test('unknown, ambiguous or out-of-prefix evidence never triggers the learned priority', () => {
  const s=state();
  for (const bad of [undefined, event, { ...event, ref: '' }, { ...event, changes: [] }]) {
    const broken={ ...s, preparation:{ ...prep(far), event:bad } } as Recording;
    assert.equal(recordingTargetInputs(broken)?.status, 'unknown');
    assert.equal(run('candidate',broken)?.targets?.origin, 'unresolved');
    assert.deepEqual(run('candidate',broken),run('reference',broken));
  }
  const duplicate={ ...s, scene:{ ...s.scene,nodes:[site(far),site(far)] } };
  assert.equal(recordingTargetInputs(duplicate)?.status,'unknown');
  assert.equal(recordingTargetInputs({ ...s, preparation:prep([3,3]) })?.status,'unknown');
});
test('no path is no proposal, a contradicted pose is not a shift', () => {
  const blocked=rows.map(row=>row.map(()=>0));
  assert.equal(run('candidate',state(),blocked),null);
  const choice=run('candidate')!;
  assert.equal(observeRecording(choice,obs(start),rows,rows),null);
  const final=run('candidate',{ ...state(),path:[start,[2,1],[3,1]],node:site(far),route:[{input:'east',position:far}] })!;
  assert.equal(observeRecording(final,obs(far),rows,rows),null);
});
test('ordinary trials, previously recorded routes and timed links stay outside compilation', () => {
  const s=state();
  const regular={...s,preparation:undefined};
  assert.equal(run('candidate',regular)?.targets,undefined);
  assert.deepEqual(run('candidate',regular),run('reference',regular));
  assert.equal(recordingTargetInputs({ ...s, paths:[{path:[start,near],contact:near,changed:[],evidence:['x']}] }),undefined);
  const link={...s,scene:{...s.scene,transfer:{contact:near,frames:[far,start] as const,channel:[1,1,2,2] as const}}};
  assert.equal(run('candidate',link)?.targets,undefined);
  assert.deepEqual(run('candidate',link)?.destination,near);
});
