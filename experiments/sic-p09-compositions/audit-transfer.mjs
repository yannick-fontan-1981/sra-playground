/** Post-freeze evaluation only. Neither providers nor SIC import this module.
 *
 * Certifies the cycle-2 observation policy and compares its generated causal
 * structures with cycle 1. This does not measure SIC victories. Differing
 * directed, colored Weisfeiler-Lehman signatures establish a difference under
 * the stated normalization; equal signatures would not prove isomorphism.
 *
 * The acquired opaque effect has a public protocol binding, `armed` by default.
 * Alpha-renaming that field must rename this binding too, just as it must rename
 * the fact references in every precondition and write. No fact name labels a
 * graph vertex. Numeric durations/window limits and native-owner tags do not
 * label vertices either.
 */
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { performance } from 'node:perf_hooks';
import { generateCases, DEVELOPMENT_SEEDS } from './generator.mjs';
import { createWorld } from './environment.mjs';
import { solveOracle, certifyPublicPolicy, initialOracleState, stepOracle } from './oracle.mjs';

export const FROZEN_SOURCE = '6aca6b24da3799845cd74c407d73e5127938f898';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const sourceFiles = ['src/sic/native-effect-composer.ts', 'experiments/sic-p09-compositions/providers.mjs',
  'experiments/sic-p09-compositions/generator.mjs', 'experiments/sic-p09-compositions/environment.mjs',
  'experiments/sic-p09-compositions/oracle.mjs'];
const hashBytes = bytes => createHash('sha256').update(bytes).digest('hex');
const hashValue = value => hashBytes(typeof value === 'string' ? value : JSON.stringify(value));

/** Names and presentation determine references only, never vertex colors. */
export function structuralSignature(spec, { opaqueFact = 'armed' } = {}) {
  const nodes = [], edges = [], facts = new Map(), atoms = new Map(), effects = new Map();
  const node = kind => { nodes.push(kind); return nodes.length - 1; };
  const link = (a, b, label) => edges.push([a, b, label]);
  function fact(name) {
    if (!facts.has(name)) facts.set(name, node('fact:' + typeof spec.initialFacts[name]));
    return facts.get(name);
  }
  function atom(name, value) {
    const key = JSON.stringify([name, value]);
    if (!atoms.has(key)) {
      const index = node('value:' + typeof value + (typeof value === 'boolean' ? ':' + value : ''));
      atoms.set(key, index); link(fact(name), index, 'has-value');
    }
    return atoms.get(key);
  }
  for (const [name, value] of Object.entries(spec.initialFacts)) link(fact(name), atom(name, value), 'initial');
  const all = [...spec.private.rules, { id: 'opaque-acquired', requires: [{ fact: opaqueFact, value: false }],
    maintains: [], writes: { [opaqueFact]: true } }];
  for (const rule of all) {
    const index = node(JSON.stringify(['effect', !!rule.submit, !!rule.inquiry, !!rule.at]));
    effects.set(rule.id, index);
    for (const term of rule.requires ?? []) link(atom(term.fact, term.value), index, 'requires');
    for (const term of rule.maintains ?? []) link(atom(term.fact, term.value), index, 'maintains');
    for (const [name, value] of Object.entries(rule.writes ?? {})) {
      link(index, atom(name, value), value === null ? 'deletes' : 'writes');
    }
  }
  const initialGoal = node('initial-goal'), finalGoal = node('official-goal');
  for (const term of spec.initialGoal.conditions) link(atom(term.fact, term.value), initialGoal, 'satisfies');
  for (const term of spec.private.finalGoal) link(atom(term.fact, term.value), finalGoal, 'satisfies');
  if (spec.private.refusal) {
    const change = node('official-refusal');
    link(effects.get(spec.private.refusal.commandId), change, 'refused');
    for (const rule of spec.private.refusal.revealControls) link(change, effects.get(rule.id), 'reveals');
    for (const term of spec.private.refusal.goal.conditions) link(change, atom(term.fact, term.value), 'requests');
  }
  let colors = nodes.map(hashValue);
  for (let round = 0; round < 16; round++) {
    colors = colors.map((color, index) => hashValue([color,
      edges.flatMap(([a, b, label]) => a === index ? [[label, 'out', colors[b]]]
        : b === index ? [[label, 'in', colors[a]]] : [])
        .sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b))),
    ]));
  }
  return { signature: hashValue(colors.sort()), nodes: nodes.length, edges: edges.length,
    method: '16-round directed colored Weisfeiler-Lehman refinement; fact names, value-string labels, command loci, primitive tags, and numeric durations/window limits omitted',
    distinctnessMeaning: 'Different signatures establish a structural difference under this normalization; equal signatures would not prove isomorphism.' };
}

const transferInterpretation = [
  { from: 'delayed_access_revision', to: 'timed_fork_join',
    changed: 'Serial support/pulse is replaced by two preparers joined before a three-tick lift crossing. The fixture does not reuse the prior graph or its refusal.',
    reused: 'Acquired opaque command, conditional support effects, waiting for a public window, all-tick maintenance and official submit.' },
  { from: 'untimed_dependencies', to: 'untimed_return_dependency',
    changed: 'A one-way receiver-before-loading dependency becomes transport to another location, milling, return and fitting.',
    reused: 'Order effects by current preconditions; preserve a later action while changing location.' },
  { from: 'exclusive_modes', to: 'exclusive_resource_transfer',
    changed: 'Charge/deliver modes become hot/cold modes with a consumed charge and a portable capsule that must be transferred before delivery.',
    reused: 'Track mutually exclusive values and consumable effects in the projected state.' },
  { from: 'alternative_prerequisite', to: 'alternative_shared_resource',
    changed: 'A key and reserved exit stock become a reusable passage, a token-consuming permit and cargo transfer.',
    reused: 'Reject the locally short prerequisite route when it consumes a resource needed later.' },
  { from: 'destructive_side_effect', to: 'destructive_transport',
    changed: 'Charging destroys an initially held bridge; transport instead destroys an initially held receiver latch and changes location.',
    reused: 'Plan restoration after the destructive effect, using the actual changed facts.' },
  { from: 'official_goal_revision', to: 'official_receiver_revision',
    changed: 'The refused actor/cargo interpretation becomes a refused orientation requiring extraction, rotation and resubmission.',
    reused: 'Consume the official refusal, preserve unrelated facts, and reopen the newly requested goal.' },
];

export function auditTransfer({ source = FROZEN_SOURCE, perFamily = 10 } = {}) {
  if (!/^[0-9a-f]{40}$/.test(source)) throw new TypeError('A full frozen source SHA is required.');
  const start = performance.now();
  const sourceHashes = Object.fromEntries(sourceFiles.map(file => [file, hashBytes(readFileSync(join(root, file)))]));
  const sourceFilesMatchFrozenCommit = Object.entries(sourceHashes).every(([file, digest]) =>
    hashBytes(execFileSync('git', ['show', source + ':' + file], { cwd: root })) === digest);
  if (!sourceFilesMatchFrozenCommit) throw new Error('The evaluated source differs from the frozen commit.');
  const c1 = generateCases({ cycle: 1, perFamily }), c2 = generateCases({ cycle: 2, perFamily });
  const topologyReference = c1.map(item => ({ id: item.id, family: item.family, ...structuralSignature(item) }));
  const previous = new Set(topologyReference.map(item => item.signature)), results = [], families = {};
  for (const spec of c2) {
    const physical = solveOracle(spec), publicCertificate = certifyPublicPolicy(spec, { createWorld });
    const topology = structuralSignature(spec);
    let prior = initialOracleState(), windowCrossings = 0, taskWaits = 0, officialRevisions = 0, destructiveTransitions = 0;
    for (const item of publicCertificate.trace) {
      const next = stepOracle(spec, prior, item.action);
      const rule = spec.private.rules.find(rule => JSON.stringify(rule.command) === JSON.stringify(item.action));
      if (prior.level === 2) {
        windowCrossings += Number(!!rule?.at && next.accepted);
        taskWaits += Number(item.action.action_ref === 'ACTION5');
        officialRevisions += Number(next.reason === 'official_goal_refused');
        destructiveTransitions += Object.entries(prior.values).filter(([name, value]) =>
          value === true && next.state.values[name] === false).length;
      }
      prior = next.state;
    }
    const row = { id: spec.id, family: spec.family, signature: spec.signature, topology,
      topologySeenInCycle1: previous.has(topology.signature), physical, publicCertificate,
      windowCrossings, taskWaits, officialRevisions, destructiveTransitions };
    results.push(row);
    const summary = families[spec.family] ??= { cases: 0, physical: 0, observable: 0, maxCommands: 0,
      maxGameTicks: 0, maxExamined: 0, commands: 0, gameTicks: 0, examined: 0, windowCrossings: 0,
      taskWaits: 0, officialRevisions: 0, destructiveTransitions: 0, topologyNotSeenInCycle1: 0 };
    summary.cases++; summary.physical += Number(physical.solvable);
    summary.observable += Number(publicCertificate.publicPolicyVerified);
    summary.maxCommands = Math.max(summary.maxCommands, publicCertificate.commands);
    summary.maxGameTicks = Math.max(summary.maxGameTicks, publicCertificate.gameTicks);
    summary.maxExamined = Math.max(summary.maxExamined, publicCertificate.examined);
    summary.commands += publicCertificate.commands; summary.gameTicks += publicCertificate.gameTicks;
    summary.examined += publicCertificate.examined; summary.windowCrossings += windowCrossings;
    summary.taskWaits += taskWaits; summary.officialRevisions += officialRevisions;
    summary.destructiveTransitions += destructiveTransitions;
    summary.topologyNotSeenInCycle1 += Number(!row.topologySeenInCycle1);
  }
  for (const [file, digest] of Object.entries(sourceHashes)) {
    if (hashBytes(readFileSync(join(root, file))) !== digest) throw new Error('Source changed during the transfer audit.');
  }
  return { schema: 'p09-independent-cycle2-audit-v1', source, seed: DEVELOPMENT_SEEDS[2],
    budget: { commands: 96, gameTicks: 160, examinedStates: 12000 }, sourceHashes,
    kind: 'Independent evaluation: constructed physical transitions plus observation-only witness policy. No SIC candidate success claim.',
    families,
    totals: { cases: results.length, physical: results.filter(row => row.physical.solvable).length,
      observable: results.filter(row => row.publicCertificate.publicPolicyVerified).length,
      transitionMismatches: results.filter(row => row.publicCertificate.firstMismatch).length,
      maxCommands: Math.max(...results.map(row => row.publicCertificate.commands)),
      maxGameTicks: Math.max(...results.map(row => row.publicCertificate.gameTicks)),
      maxExamined: Math.max(...results.map(row => row.publicCertificate.examined)),
      topologyNotSeenInCycle1: results.filter(row => !row.topologySeenInCycle1).length,
      uniqueGeneratorSignatures: new Set([...c1, ...c2].map(row => row.signature)).size,
      uniqueCycle2TopologySignatures: new Set(results.map(row => row.topology.signature)).size,
      publicCommands: results.reduce((sum, row) => sum + row.publicCertificate.commands, 0),
      publicGameTicks: results.reduce((sum, row) => sum + row.publicCertificate.gameTicks, 0),
      publicExaminedStates: results.reduce((sum, row) => sum + row.publicCertificate.examined, 0),
      physicalMinimumCommandsAfterFixedCalibration: results.reduce((sum, row) => sum + row.physical.commands, 0),
      maxPublicExtraCommands: Math.max(...results.map(row => row.publicCertificate.commands - row.physical.commands)) },
    topologyReference, results, wallMs: performance.now() - start,
    limitations: [
      'Public local-effect inscriptions are complete by contract; this does not demonstrate acquisition of their physical laws from an ARC game.',
      'P05 alone learns the opaque command from actual calibration returns. P14 consumes publicly inscribed time constraints.',
      'An observation-only policy certificate is a solvability witness, not the candidate SIC result.',
      'The 98 inventory examples have no executable causal DAG; this audit does not claim universal causal inequality with every inventory procedure.',
      'Topology inequality is checked against cycle-1 generated graphs with names, coordinates, primitive tags and numeric timing values removed.',
      'SS09–SS25 and external operator data not read or evaluated.',
    ], sourceFilesMatchFrozenCommit, transferInterpretation: structuredClone(transferInterpretation) };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2), options = {};
  for (let index = 0; index < args.length; index += 2) {
    const flag = args[index], value = args[index + 1];
    if (!['--out', '--source', '--per-family'].includes(flag) || !value) throw new Error('Expected --out PATH, --source SHA, or --per-family N.');
    options[flag.slice(2)] = value;
  }
  const report = auditTransfer({ ...(options.source ? { source: options.source } : {}),
    ...(options['per-family'] ? { perFamily: Number(options['per-family']) } : {}) });
  if (options.out) {
    const destination = resolve(options.out); mkdirSync(dirname(destination), { recursive: true });
    writeFileSync(destination, JSON.stringify(report, null, 2) + '\n');
  }
  console.log(JSON.stringify({ source: report.source, sourceFilesMatchFrozenCommit: report.sourceFilesMatchFrozenCommit,
    totals: report.totals, families: report.families, wallMs: report.wallMs, ...(options.out ? { output: resolve(options.out) } : {}) }, null, 2));
  if (report.totals.physical !== report.totals.cases || report.totals.observable !== report.totals.cases
    || report.totals.transitionMismatches !== 0) process.exitCode = 1;
}
