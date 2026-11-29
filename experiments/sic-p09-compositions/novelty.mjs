/** Evaluation-only audit. This file is never imported by a subject/provider. */
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gunzipSync } from 'node:zlib';
import ts from 'typescript';

export const INVENTORY_BASE = 'a4c62cc70ea41f1046983212e0ae4e61c54a7927';
const defaultRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const proposalPath = 'docs/architecture/sic-v8-composition-des-98-strategies.md';
const witnessesPath = 'docs/architecture/sic-v8-strategies-observees.md';
const retainedPrimitives = new Set(['P05', 'P07', 'P14', 'P13']);
const digest = value => createHash('sha256').update(typeof value === 'string' ? value : JSON.stringify(value)).digest('hex');
const compact = items => items.filter((item, index) => index === 0 || item !== items[index - 1]);
const ownerPrimitive = owner => /(?:^|_)(p\d{2})$/i.exec(owner ?? '')?.[1].toUpperCase() ?? null;
const sameWord = (left, right) => JSON.stringify(left) === JSON.stringify(right);

export function readInventory({ root = defaultRoot, base = INVENTORY_BASE } = {}) {
  if (!/^[0-9a-f]{40}$/.test(base)) throw new TypeError('A full, fixed inventory SHA is required.');
  const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8', maxBuffer: 5_000_000 }).trimEnd();
  const proposed = git('show', `${base}:${proposalPath}`);
  const witnessed = git('show', `${base}:${witnessesPath}`);
  const primitives = [], examples = [];
  for (const line of proposed.split('\n')) {
    const columns = line.split('|').slice(1, -1).map(value => value.trim());
    if (/^P\d{2}$/.test(columns[0] ?? '')) primitives.push({ id: columns[0], name: columns[1] });
    if (/^\d+$/.test(columns[0] ?? '') && columns[2]?.includes('P')) {
      const order = columns[2].match(/\bP\d{2}\b/g) ?? [];
      examples.push({ number: Number(columns[0]), name: columns[1], order,
        projectedOrder: compact(order.filter(id => retainedPrimitives.has(id))) });
    }
  }
  const witnesses = witnessed.split('\n').flatMap(line => {
    const columns = line.split('|').slice(1, -1).map(value => value.trim());
    return columns.length === 5 && columns[1].includes('`') && columns[2].includes(' · ')
      ? [{ name: columns[0], identifiers: columns[1].match(/`([^`]+)`/g)?.map(value => value.slice(1, -1)) ?? [] }] : [];
  });
  if (primitives.length !== 15 || examples.length !== 98 || witnesses.length !== 98
    || examples.some((row, index) => row.number !== index + 1 || row.name !== witnesses[index].name)) {
    throw new Error('The fixed inventory no longer matches its documented 15 primitives / 98 aligned examples.');
  }
  return { base, primitiveCount: primitives.length, proposedExampleCount: examples.length, witnessedExampleCount: witnesses.length,
    sources: [proposalPath, witnessesPath].map(path => ({ path, blob: git('rev-parse', `${base}:${path}`),
      url: `https://github.com/yannick-fontan-1981/sra-playground/blob/${base}/${path}` })),
    primitives, examples, witnesses,
    interpretation: 'The arrows are example decision orders. The document explicitly permits skipping, repetition, replacement and suspension; it supplies no executable per-example causal DAG.' };
}

/** Static runtime imports only. Type-only dependencies cannot execute a lookup. */
export function auditSubjectImports({ root = defaultRoot,
  entries = ['experiments/sic-p09-compositions/providers.mjs', 'src/sic/native-effect-composer.ts'] } = {}) {
  const visited = new Set(), edges = [], external = new Set(), unresolved = [], dynamic = [];
  const forbidden = /(?:^|\/)(?:generator|environment|oracle|novelty)\.mjs$|sic-v8-(?:composition-des-98-strategies|strategies-observees)|source-composition-prior|(?:^|\/)catalog(?:ue)?\.|sinking-star-ss(?:09|1\d|2[0-5])/i;
  function visit(path) {
    path = resolve(root, path);
    const name = relative(root, path).replaceAll('\\', '/');
    if (visited.has(name)) return;
    visited.add(name);
    if (!existsSync(path)) { unresolved.push(name); return; }
    const source = ts.createSourceFile(name, readFileSync(path, 'utf8'), ts.ScriptTarget.Latest, true);
    function edge(specifier, kind) {
      if (!specifier.startsWith('.')) { external.add(specifier); return; }
      const target = resolve(dirname(path), specifier);
      edges.push({ from: name, to: relative(root, target).replaceAll('\\', '/'), kind }); visit(target);
    }
    function walk(node) {
      if (ts.isImportDeclaration(node) && !node.importClause?.isTypeOnly && ts.isStringLiteral(node.moduleSpecifier)) edge(node.moduleSpecifier.text, 'import');
      else if (ts.isExportDeclaration(node) && !node.isTypeOnly && node.moduleSpecifier && ts.isStringLiteral(node.moduleSpecifier)) edge(node.moduleSpecifier.text, 'reexport');
      else if (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword) {
        if (node.arguments.length === 1 && ts.isStringLiteral(node.arguments[0])) edge(node.arguments[0].text, 'dynamic_literal');
        else dynamic.push({ file: name, position: node.getStart(source) });
      }
      ts.forEachChild(node, walk);
    }
    walk(source);
  }
  for (const entry of entries) visit(entry);
  const forbiddenDependencies = [...visited].filter(path => forbidden.test(path));
  return { entries, modules: [...visited].sort(), edges, external: [...external].sort(), unresolved,
    nonliteralDynamicImports: dynamic, forbiddenDependencies,
    noInventoryOrEvaluatorImport: forbiddenDependencies.length === 0 && unresolved.length === 0 && dynamic.length === 0,
    scope: 'Static runtime import closure of the new providers and P09 composer; excludes type-only imports. This is not a claim that every legacy runtime module lacks catalogue references.' };
}

/** Alpha-normalized facts and value labels, with causal and destruction edges. */
export function normalizeCausalPlan(plan, initialFacts = {}) {
  const factIds = new Map(), labels = new Map(), lastWriter = new Map();
  const factId = fact => {
    if (!factIds.has(fact)) {
      const id = `f${factIds.size}`; factIds.set(fact, id);
      if (Object.hasOwn(initialFacts, fact)) lastWriter.set(id, { index: 'initial', value: valueOf(fact, initialFacts[fact]) });
    }
    return factIds.get(fact);
  };
  function valueOf(fact, value) {
    if (typeof value !== 'string') return value;
    if (!labels.has(fact)) labels.set(fact, new Map());
    const vocabulary = labels.get(fact);
    if (!vocabulary.has(value)) vocabulary.set(value, `v${vocabulary.size}`);
    return vocabulary.get(value);
  }
  const normalizeConditions = conditions => (conditions ?? []).map(({ fact, value }) => ({ fact: factId(fact), value: valueOf(fact, value) }));
  const dependencies = [], destructions = [], effects = [];
  for (const [index, effect] of (plan.effects ?? []).entries()) {
    const requires = normalizeConditions(effect.requires), maintains = normalizeConditions(effect.maintains);
    for (const condition of [...requires, ...maintains]) {
      const writer = lastWriter.get(condition.fact);
      dependencies.push({ from: writer && sameWord(writer.value, condition.value) ? writer.index : 'initial', to: index,
        fact: condition.fact, value: condition.value, maintained: maintains.some(item => item.fact === condition.fact && sameWord(item.value, condition.value)) });
    }
    const writes = Object.entries(effect.writes ?? {}).map(([fact, value]) => ({ fact: factId(fact), value: valueOf(fact, value) }));
    for (const write of writes) {
      const prior = lastWriter.get(write.fact);
      if (prior && !sameWord(prior.value, write.value)) destructions.push({ from: prior.index, to: index, fact: write.fact, was: prior.value, becomes: write.value });
      lastWriter.set(write.fact, { index, value: write.value });
    }
    effects.push({ index, owner: ownerPrimitive(effect.owner), requires, maintains, writes,
      duration: Number.isFinite(effect.end) && Number.isFinite(effect.start) ? effect.end - effect.start : null,
      inquiry: !!effect.inquiry, window: effect.window ? { start: effect.window.start, end: effect.window.end } : null });
  }
  const goal = normalizeConditions(plan.goal?.conditions ?? []);
  const initial = [...factIds].flatMap(([fact, id]) => Object.hasOwn(initialFacts, fact) ? [{ fact: id, value: valueOf(fact, initialFacts[fact]) }] : []);
  const normalized = { initial, effects, dependencies, destructions, goal };
  return { ...normalized, signature: digest(normalized) };
}

function collectEpisodes(input) {
  const result = [], seen = new Set();
  function visit(value) {
    if (!value || typeof value !== 'object') return;
    if (Array.isArray(value)) { value.forEach(visit); return; }
    if (Array.isArray(value.plans) && Array.isArray(value.trace) && value.arm === 'candidate') {
      const key = `${value.id}:${value.signature}:${value.arm}`;
      if (!seen.has(key)) { seen.add(key); result.push(value); } return;
    }
    for (const child of Object.values(value)) visit(child);
  }
  visit(input); return result;
}

export function auditNovelty(input = [], options = {}) {
  const inventory = readInventory(options), imports = auditSubjectImports(options), episodes = collectEpisodes(input);
  const examples = inventory.examples.map(example => ({ number: example.number, word: example.projectedOrder }));
  const details = episodes.map(episode => {
    const ownerOrder = compact(episode.trace.filter(row => row.level === 2).map(row => ownerPrimitive(row.owner)).filter(Boolean));
    const matches = examples.filter(example => sameWord(example.word, ownerOrder)).map(example => example.number);
    const plans = episode.plans.filter(plan => plan.effects?.length).map(plan => ({ revision: plan.revision,
      owners: [...new Set(plan.effects.map(effect => effect.owner))], causal: normalizeCausalPlan(plan,
        episode.trace.find(row => row.ticket?.decisionRevision === plan.revision)?.before?.facts ?? {}) }));
    return { id: episode.id, family: episode.family, cycle: episode.cycle, ownerOrder, matchingProjectedExamples: matches,
      unlistedProjectedOwnerWord: matches.length === 0, plans };
  });
  const allPlans = details.flatMap(item => item.plans);
  return { schema: 1, inventory, imports,
    projection: { retained: [...retainedPrimitives], adjacentRepeatsCollapsed: true,
      caveat: 'Candidate words are native-owner labels, not a complete trace of all 15 primitive invocations. Their inequality to printed projected words is a limited descriptive comparison, not proof of algorithmic novelty.' },
    measured: { candidateEpisodes: details.length, unlistedProjectedOwnerWords: details.filter(item => item.unlistedProjectedOwnerWord).length,
      distinctProjectedOwnerWords: new Set(details.map(item => JSON.stringify(item.ownerOrder))).size,
      constructedPlans: allPlans.length, multiOwnerPlans: allPlans.filter(plan => plan.owners.length > 1).length,
      distinctConstructedCausalPlans: new Set(allPlans.map(plan => plan.causal.signature)).size },
    causalInventoryComparison: { available: false, universalNoveltyEstablished: false,
      reason: 'The 98 rows do not encode preconditions, fact bindings, effect deletion or subgoal dependency graphs. They cannot be compared as a closed catalogue of executable plans. Actual constructed graphs and source independence are reported separately.' },
    episodes: details };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2), outIndex = args.indexOf('--out');
  const destination = outIndex >= 0 ? args.splice(outIndex, 2)[1] : undefined;
  const inputs = args.map(path => {
    const bytes = readFileSync(path), source = (path.endsWith('.gz') ? gunzipSync(bytes) : bytes).toString('utf8');
    if (/\.jsonl(?:\.gz)?$/.test(path)) return source.trim().split('\n').filter(Boolean).map(line => JSON.parse(line));
    return JSON.parse(source);
  });
  const report = auditNovelty(inputs);
  if (destination) writeFileSync(destination, JSON.stringify(report, null, 2) + '\n');
  console.log(JSON.stringify({ inventory: { primitives: report.inventory.primitiveCount, examples: report.inventory.proposedExampleCount,
    witnesses: report.inventory.witnessedExampleCount }, imports: report.imports, measured: report.measured,
    causalInventoryComparison: report.causalInventoryComparison }, null, 2));
}
