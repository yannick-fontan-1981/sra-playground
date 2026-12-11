#!/usr/bin/env node
import { createReadStream } from 'node:fs';
import { createInterface } from 'node:readline';
import { spawn } from 'node:child_process';
import { isDeepStrictEqual } from 'node:util';

// Offline development compiler. Game filtering belongs to corpus extraction only.
// Its emitted program contains neither game identifiers nor observed coordinates.
const path = process.argv[2];
const code = process.argv[3] ?? 'G50T';
if (!path || !/\.(zip|jsonl)$/i.test(path)) {
  console.error('Usage  node scripts/ebg-compile-production.mjs trace.zip|trace.jsonl [corpus-code]');
  process.exit(2);
}
const modalities = ['sustained', 'pulse'];
const models = [
  { name: 'bound_alone', terms: null },
  { name: 'no_admitted_event', terms: [] },
  { name: 'sustained', terms: ['sustained'] },
  { name: 'pulse', terms: ['pulse'] },
  { name: 'sustained_or_pulse', terms: modalities },
];
const admits = (model, input) => input.bound
  && (model.terms === null || model.terms.some(term => input[term]));
const choose = candidates => [...candidates].sort((a, b) =>
  (a.terms?.length ?? 0) - (b.terms?.length ?? 0) || models.indexOf(a) - models.indexOf(b))[0];
const assert = (condition, message) => { if (!condition) throw new Error(message); };
const rows = [];
const revisions = [];
const eliminated = [];
let candidates = models;
let selected = choose(candidates);
let lastSequence = 0;
let misses = 0;
let rawAgreements = 0;
const sources = new Set();
const order = [];
let child;
let completion;
const input = /\.zip$/i.test(path)
  ? (() => {
    child = spawn('unzip', ['-p', path, 'candidate.jsonl.audit.jsonl'], { stdio: ['ignore', 'pipe', 'pipe'] });
    let diagnostic = '';
    child.stderr.on('data', data => { diagnostic = (diagnostic + data).slice(-2000); });
    completion = new Promise((resolve, reject) => {
      child.once('error', reject);
      child.once('close', status => status === 0 ? resolve() : reject(new Error(`unzip failed ${status} ${diagnostic}`)));
    });
    // Attach immediately while readline consumes the stream.
    completion.catch(() => {});
    return child.stdout;
  })()
  : createReadStream(path);

try {
  for await (const line of createInterface({ input, crlfDelay: Infinity })) {
    // Inspect the bounded header before parsing. Do not parse unrelated games.
    const header = line.slice(0, 400);
    const match = header.match(/"code"\s*:\s*("(?:[^"\\]|\\.)*")/);
    if (!match || JSON.parse(match[1]) !== code) continue;
    const event = JSON.parse(line);
    if (event.kind !== 'action') continue;
    const choice = event.summary?.choice;
    if (!choice || choice.facts?.kind !== 'recorded') continue;
    const sequence = event.sequence;
    assert(Number.isInteger(sequence) && sequence > lastSequence, 'Input must be a single chronological episode');
    lastSequence = sequence;
    assert(choice.capturedAt?.sequence < sequence, `Nonprospective choice at ${sequence}`);
    assert(isDeepStrictEqual(choice.facts, event.rawChoice?.facts), `Summary/raw facts mismatch at ${sequence}`);
    assert(isDeepStrictEqual(choice.facts, event.decision?.resolutionEvidence?.choice?.facts), `Summary/decision facts mismatch at ${sequence}`);
    rawAgreements++;
    sources.add(event.sourceSha);
    const facts = choice.facts;
    const history = facts.history;
    assert(history && Array.isArray(history.pending), `Missing event state at ${sequence}`);
    assert(facts.changed === history.pending.length, `Inconsistent sustained event at ${sequence}`);
    assert(isDeepStrictEqual(facts.pendingPulse, history.pendingPulse), `Inconsistent pulse event at ${sequence}`);
    // Label excluded. No returned observation, completion, winning result, action
    // number, game, command constant or current intention enters these features.
    const features = Object.freeze({
      bound: facts.node != null,
      sustained: history.pending.length > 0,
      pulse: history.pendingPulse != null,
    });
    const before = selected;
    const prediction = admits(before, features);
    // Read the teacher's decision only after the prospective prediction.
    assert(['move', 'commit'].includes(facts.intention), `Unknown teacher label at ${sequence}`);
    const label = facts.intention === 'commit';
    if (prediction !== label) misses++;
    const rejected = candidates.filter(model => admits(model, features) !== label);
    for (const model of rejected) eliminated.push({ action: sequence, model: model.name, label, features });
    candidates = candidates.filter(model => admits(model, features) === label);
    assert(candidates.length, `Hypothesis space refuted at ${sequence}`);
    selected = choose(candidates);
    if (selected !== before) {
      revisions.push({ action: sequence, before: before.name, prediction, label,
        after: selected.name, rejected: rejected.map(model => model.name), features });
    }
    for (const term of selected.terms ?? []) if (!order.includes(term)) order.push(term);
    rows.push({ action: sequence, features, label, prediction });
  }
  if (completion) await completion;
  assert(rows.length && sources.size === 1 && !sources.has(undefined), 'Expected one nonempty source corpus');
  assert(selected.terms !== null && selected.terms.length > 0, 'No conditioned program learned');
  const terms = order.filter(term => selected.terms.includes(term));
  const lastRevision = revisions.at(-1)?.action ?? 0;
  const suffix = rows.filter(row => row.action > lastRevision);
  const evaluate = data => ({ decisions: data.length, positive: data.filter(row => row.label).length,
    mismatches: data.filter(row => admits(selected, row.features) !== row.label).map(row => row.action) });
  const confusion = rows.reduce((out, row) => {
    const key = `${row.prediction ? 'positive' : 'negative'}_${row.label ? 'positive' : 'negative'}`;
    out[key] = (out[key] ?? 0) + 1;
    return out;
  }, {});
  console.error(JSON.stringify({ schema: 'sic.ebg.production-compilation.v1',
    input: path, corpusCode: code, source: [...sources][0],
    features: ['bound', ...modalities], label: 'choice.facts.intention == commit',
    featureVocabularyProvidedByAnalyst: true, interpreterBindingGuardProvidedByAnalyst: true,
    chronologicalPredictionsBeforeLabel: true, futureReturnFieldsRead: false,
    summaryRawDecisionAgreements: rawAgreements, revisions, eliminated,
    online: { decisions: rows.length, mismatches: misses, confusion },
    reconstructionWithFinalProgram: evaluate(rows),
    suffixAfterLastRevision: { beginsAfterAction: lastRevision, ...evaluate(suffix),
      caveat: 'Retrospective suffix boundary, not an independently reserved validation set' },
    program: terms,
    identifiability: {
      absentEventsAtBoundTarget: rows.filter(row => row.features.bound && !row.features.sustained && !row.features.pulse).length,
      eventWithNoBoundTarget: rows.filter(row => !row.features.bound && (row.features.sustained || row.features.pulse)).length,
      simultaneousEvents: rows.filter(row => row.features.sustained && row.features.pulse).length,
      conclusions: [
        'The teacher decisions identify the event disjunction within the declared vocabulary.',
        'The source family already computed the pending events and target binding.',
        'No causal necessity of contact, timing, route or either event is identified.',
        'Unobserved feature combinations and alternative production guards remain unresolved.',
        'Matching commit labels does not replace preparation, routing, sensing or return verification.',
        'Native transfer and dependency ablation are required to test operational usefulness.',
      ],
    },
  }, null, 2));
  // Only the reusable module is written to stdout. Evidence stays on stderr.
  process.stdout.write(`export const productionProgram = ${JSON.stringify(terms)} as const;\n`);
} catch (error) {
  child?.kill();
  console.error(String(error));
  process.exitCode = 1;
}
