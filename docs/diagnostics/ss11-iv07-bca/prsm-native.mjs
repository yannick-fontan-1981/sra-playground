import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mkdir, readFile, writeFile} from 'node:fs/promises';
import {createPrismesBackend} from '../../../src/runtime/prismes-backend.ts';
import {BrowserV6Agent} from '../../../src/runtime/v6-agent.ts';
import {V6AgentService} from '../../../src/runtime/v6-agent-service.ts';
import {createNativeV6Runtime} from '../../../src/logos-engine/v6-native-runtime.ts';
import {defaultRecoveryPack} from '../../../src/sic/active-recovery.ts';

const [arm, output] = process.argv.slice(2);
const arms = {
  reference: {reviseLinkedSource: false, coherenceEvidence: 'without-transfer'},
  bca: {reviseLinkedSource: false},
  inner: {reviseLinkedSource: true, coherenceEvidence: 'without-transfer'},
  combined: {reviseLinkedSource: true},
};
assert.ok(output && (arm === 'compare' || Object.hasOwn(arms, arm)));
const digest = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const file = name => `${output}/prsm-${name}.json`;

if (arm === 'compare') {
  const runs = await Promise.all(Object.keys(arms).map(async name => JSON.parse(await readFile(file(name), 'utf8'))));
  const [reference, bca, inner, combined] = runs;
  const effects = run => run.tickets.map(({command, before, after, credit}) => [command, before, after, credit]);
  assert.deepEqual(effects(reference), effects(inner), 'Inner Voice requires a recalled BCA role');
  assert.equal(bca.credit, 6);
  assert.equal(combined.credit, 6);
  assert.equal(bca.tickets.length, 29);
  assert.equal(combined.tickets.length, 28);
  assert.deepEqual(effects(bca).slice(0, 23), effects(combined).slice(0, 23));
  assert.equal(bca.tickets[23].before, combined.tickets[23].before);
  assert.notDeepEqual(bca.tickets[23].command, combined.tickets[23].command);
  const proof = combined.tickets[23].revision;
  assert.ok(proof?.contrast && proof.after && proof.before, 'retained separation and contrary evidence');
  console.log(JSON.stringify({
    arms: runs.map(run => ({arm: run.arm, credit: run.credit, gestures: run.tickets.length, status: run.status})),
    a24: {bca: bca.tickets[23].command, combined: combined.tickets[23].command, contrast: !!proof.contrast},
    prefixEqual: 23,
  }, null, 2));
} else {
  const reference = '../../../reference/v6/786dcf51ca57773d8e3a8948ce9ea3655e7baf8e/source/agents/yf_arc3_v6/';
  const [common, strategy] = await Promise.all(['laya_proto/common_frontier_policy.drm.json', 'morphology_policy/strategy.drm']
    .map(async path => JSON.parse(await readFile(new URL(reference + path, import.meta.url), 'utf8'))));
  const service = new V6AgentService(recovery => createNativeV6Runtime({common, strategy}, {...arms[arm], recovery}));
  const backend = createPrismesBackend();
  const tickets = [];
  let board = await backend.dispatch({type: 'load', code: 'PRSM'});
  const agent = new BrowserV6Agent({
    transport: {request: op => service.handle(op), reset() {}, dispose() {}},
    parallelWorkers: 1,
    targetLevels: 6,
    actionsPerLevel: 600,
    recoveryConfiguration: () => ({...defaultRecoveryPack, solver: 'sic'}),
    getObservation: () => board,
    canDispatch: () => true,
    onState() {},
    dispatch: async action => {
      const proposal = agent.snapshot.proposal;
      const before = digest(board.frame);
      const start = performance.now();
      board = await backend.dispatch({type: 'action', actionId: action.id, data: action.data});
      const revision = proposal?.coherenceForecast?.prior;
      tickets.push({command: action, before, after: digest(board.frame), credit: board.levelsCompleted,
        revision: revision?.initialOnly ? {...revision.initialOnly, before: revision.before, after: revision.after} : null});
      return {observation: board, executionMs: performance.now() - start};
    },
  });
  try {
    for (let level = 0; level < 6; level++) {
      await agent.run(600);
      assert.notEqual(agent.snapshot.status, 'error', agent.snapshot.message);
      if (board.levelsCompleted !== level + 1) break;
    }
    assert.equal(agent.snapshot.sicActionCoverage.sicOnly, tickets.length);
    const result = {arm, tickets, credit: board.levelsCompleted, status: board.state};
    await mkdir(output, {recursive: true});
    await writeFile(file(arm), JSON.stringify(result));
    console.log(arm, result.credit, tickets.length, result.status);
  } finally {
    agent.dispose();
  }
}
