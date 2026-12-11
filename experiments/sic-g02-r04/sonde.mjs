/** One public prefix only. Nothing from the historical decision path is imported. */
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { isDeepStrictEqual } from 'node:util';
import { V6AgentService } from '../../src/runtime/v6-agent-service.ts';
import { createNativeV6Runtime } from '../../src/logos-engine/v6-native-runtime.ts';
import { defaultRecoveryPack } from '../../src/sic/active-recovery.ts';

const root = fileURLToPath(new URL('../../', import.meta.url));
const historical = resolve(process.argv[2]);
const git = (cwd, ...args) => execFileSync('git', args, { cwd, encoding: 'utf8' }).trim();
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const engine = '1e48ce6c03513fe87ef14be3f751fe5031a7fd01';
const host = '6aca6b24da3799845cd74c407d73e5127938f898';
const protocol = 'fa264335ef82146239406257dda482f9c58d1716';
const fixture = 'experiments/sic-p09-compositions/';
const files = {
  'generator.mjs': '53c51af108ee70c331434962e0fc9b145a406e1531c82d2fabd90a3ae2677b7f',
  'environment.mjs': '51bad546ca146f4d73ffaa315439bb6c81675d9a66f2f1053583ffc4370b98e2',
  'codec.mjs': '5b15577031fb3969a6a6d1dfa7bddcb53507af70ac2a9a8584d95b4e3d24c25e',
  'next-failure.mjs': '788fd5a288bd75e6965053f903a14e21cad87738cf571a1f10b0e37a1c92525e',
};
const refDir = 'reference/v6/786dcf51ca57773d8e3a8948ce9ea3655e7baf8e/source/agents/yf_arc3_v6/';
assert.equal(git(historical, 'rev-parse', 'HEAD'), host);
assert.equal(git(root, 'rev-parse', 'HEAD:src'), '16f09f1456f9b5aaba45b0b261f9db6e760e6b06');
for (const p of ['src', 'reference', 'package.json']) {
  assert.equal(git(root, 'rev-parse', 'HEAD:' + p), git(root, 'rev-parse', engine + ':' + p));
}
assert.equal(git(root, 'status', '--porcelain', '--', 'src', refDir, 'package.json', 'experiments/sic-g02-r04'), '');
for (const [name, digest] of Object.entries(files)) {
  assert.equal(hash(readFileSync(join(historical, fixture, name))), digest, name);
}
const load = name => import(pathToFileURL(join(historical, fixture, name)));
const [{ createNextFailure }, { createWorld }, { decodePacket }] = await Promise.all(
  ['next-failure.mjs', 'environment.mjs', 'codec.mjs'].map(load));
const spec = createNextFailure();
assert.equal(spec.id, 'p09-next-counterexample-stationary-inquiry');
assert.equal(spec.seed, 26113009);
assert.equal(spec.signature, '6b6d9ad2d912d643ea955b01109434741f99988da537e2168f3bece18dfcdd7d');
assert.deepEqual(spec.budget, { commands: 96, states: 12000, ticks: 160 });
const world = createWorld(spec);
const declarations = {
  common: JSON.parse(readFileSync(join(root, refDir, 'laya_proto/common_frontier_policy.drm.json'))),
  strategy: JSON.parse(readFileSync(join(root, refDir, 'morphology_policy/strategy.drm'))),
};
const recovery = { ...defaultRecoveryPack, solver: 'sic' };
const budgets = { targetLevels: 2, levelActionCaps: [96, 96], maxActions: 96,
  levelActiveTimeCapsMs: [60000, 60000], parallelWorkers: 1 };
const sessionId = 'probe';
const service = new V6AgentService(pack => createNativeV6Runtime(declarations, { recovery: pack }));

// Same seven public fields as runner.mjs. The decoded panel stays in the evaluator.
function observation(p) {
  return structuredClone({ frame: p.frame_rows, frames: p.frame_packet, level: p.level,
    levelsCompleted: p.levels_completed, state: p.state, stepIndex: p.step_index,
    availableActionIds: p.available_action_refs.map(x => Number(x.slice(6))) });
}

// Historical comparators for stopping only. They never enter an operation.
const frames = ['0a2aa347bd4b30ee', '097c36da9b6002b2', '1c819d0b47a1525c',
  'a8c373f89608f6e3', '1381870b800afdeb', '33855ad1767f8513'];
const expected = [5, 1, 5, 1, 6, 6].map(n => ({ action_ref: 'ACTION' + n,
  data: n === 6 ? { x: 60, y: 14 } : {} }));
function summary({ kind, reason, snapshot, command, ticket }) {
  const { actions, cycles, levelsCompleted, level, activeSeconds, lastDecision, sourceDigest,
    nodeCount, graphRevision, graphChain, proposal: p } = snapshot;
  return { kind, reason, actions, cycles, levelsCompleted, level, activeSeconds, lastDecision,
    sourceDigest, nodeCount, graphRevision, graphChain, family: p?.kind, plan: p?.actions,
    stage: p?.stage, question: p?.question?.reason, strategy: p?.sicLocalDecision?.strategy,
    command, ticket };
}
async function measure() {
  let p = world.read(), sequence = 0, response;
  const trace = [], used = new Set();
  const output = { scored: false, protocol, engine, host, adapter: git(root, 'rev-parse', 'HEAD'),
    node: process.version, zlib: process.versions.zlib, recovery, budgets, hostLimits: spec.budget,
    p09StateMeter: null, fallback: false, recoveries: [], trace };
  const start = performance.now();
  try {
    while (sequence < 6) {
      const packet = observation(p), frame = hash(JSON.stringify(packet.frame)).slice(0, 16);
      if (frame !== frames[sequence]) {
        output.stop = 'incompatible_input';
        output.invalid = { at: sequence + 1, expected: frames[sequence], actual: frame };
        break;
      }
      if (!sequence) response = await service.handle({ type: 'init', sequence, sessionId, recovery, budgets, observation: packet });
      while (response.kind === 'boundary') response = await service.handle({ type: 'resume', sequence, sessionId });
      if (response.kind !== 'action') { output.stop = 'native_stop'; break; }
      const { ticket, command } = response;
      assert.equal(response.phase, 'authorised_not_executed');
      assert.ok(ticket.graphChain && ticket.nativeExecutionDigest && !used.has(ticket.id));
      assert.equal(ticket.frameHash, frame);
      assert.ok(ticket.actionIndex < 16);
      used.add(ticket.id);
      const played = { action_ref: command.actionRef, data: command.data };
      const decision = summary(response), before = decodePacket(p);
      const began = performance.now();
      p = world.step(played);
      const executionMs = performance.now() - began;
      const after = decodePacket(p);
      const differs = !isDeepStrictEqual(played, expected[sequence]);
      sequence++;
      response = await service.handle({ type: 'advance', sessionId, sequence, ticketId: ticket.id,
        observation: observation(p), executionMs });
      assert.equal(response.snapshot.actions, sequence);
      assert.equal(after.elapsedTicks, sequence);
      trace.push({ A: sequence, packetSha256: hash(JSON.stringify(packet)), decision, played, differs,
        executionMs, before: { facts: before.facts, goal: before.goal, calibration: before.calibration },
        after: { frame: p.frame_hash, facts: after.facts, goal: after.goal, calibration: after.calibration,
          lastReturn: after.lastReturn, official: after.official, elapsedTicks: after.elapsedTicks, state: p.state },
        seals: response.snapshot.trace.filter(x => x.kind === 'sealed_prefix').slice(-1) });
      if (differs) { output.stop = 'first_command_difference'; break; }
    }
    output.stop ??= 'A6_limit';
    output.executed = sequence;
    output.wallMs = performance.now() - start;
    if (response) output.afterAcquisitionNoFurtherExecution = summary(response);
    return output;
  } finally {
    if (response) await service.handle({ type: 'close', sessionId, sequence });
  }
}
const result = await measure();
console.log(JSON.stringify(result, null, 2));
if (result.invalid) process.exitCode = 1;
