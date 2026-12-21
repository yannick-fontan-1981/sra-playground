import assert from 'node:assert/strict';
import { read, publish } from './an316-io.mjs';
import { hash } from './an313-receipts.mjs';
import { unpack } from './an352-io.mjs';
import { ConceptBook, inquiries } from '../../../../../src/gsa/concept-book.mjs';
import { identity } from '../../../../../src/gsa/law-atlas.mjs';
import { project } from '../../../../../src/gsa/vector-laws.mjs';
import { equal } from '../../../../../src/gsa/learn-motion.mjs';
const journal = unpack('AN357'),
  observations = unpack('AN352-history');
const log = journal.events.map((record) => ({ op: 'observe', record }));
const source = new ConceptBook(journal.programs, log);
const saved = source.snapshot();
const view = source.materialize(null);
const restored = ConceptBook.open(saved);
const reference = hash(view.atlas.rules);
restored.apply(log[0]);
assert.equal(hash(restored.materialize(null).atlas.rules), reference);
const reverse = new ConceptBook(journal.programs, log.slice().reverse());
assert.equal(hash(reverse.materialize(null).atlas.rules), reference);
const witness = view.atlas.rules.find((r) => r.proofs.length === 2).proofs[0].ref;
restored.apply({ op: 'retract', id: witness });
const after = restored.materialize(null);
assert.ok(after.atlas.rules.every((r) => r.proofs.every((w) => w.ref !== witness)));
restored.apply({ op: 'restore', id: witness });
assert.equal(hash(restored.materialize(null).atlas.rules), reference);
assert.throws(() => restored.apply({ op: 'observe', record: { ...log[0].record, fold: -1 } }));
assert.throws(() => ConceptBook.open(JSON.stringify({ version: 2 })));
const registry = read('AN297.json').coherences;
const changes = [];
let demonstration, echo, order;
for (const g of observations.filter((g) => g.split !== 'development')) {
  const atlas = view.atlas;
  const prefixes = new Set(journal.events.map((e) => e.prefix));
  let local = { code: g.code, changed: 0, helped: 0, harmed: 0 };
  for (const x of g.rows) {
    if (prefixes.has(x.prefix)) continue;
    const hit = atlas.recall(x);
    if (!hit.rule) continue;
    const parents = atlas.rules
      .filter(
        (r) =>
          r.meaning.when.length < hit.rule.meaning.when.length &&
          r.meaning.when.every(([k, v]) => x.relation[k] === v) &&
          project(r.meaning.law, x),
      )
      .sort((a, b) => b.meaning.when.length - a.meaning.when.length || b.score - a.score);
    const parent = parents[0];
    if (parent) {
      const prior = project(parent.meaning.law, x);
      if (!equal(prior, hit.v)) {
        local.changed++;
        if (equal(x.actual, hit.v)) local.helped++;
        if (equal(x.actual, prior)) local.harmed++;
        if (!demonstration || (!demonstration.correct && equal(x.actual, hit.v))) {
          demonstration = {
            code: g.code,
            ref: x.ref,
            parent: parent.meaning,
            branch: hit.rule.meaning,
            prior,
            prediction: hit.v,
            actual: x.actual,
            correct: equal(hit.v, x.actual),
            proofs: hit.rule.proofs,
          };
        }
      }
    }
    if (!echo && hit.alternative && x.relation.role !== 'unbound') {
      const branches = [hit, hit.alternative];
      const questions = Object.keys(registry)
        .flatMap((id) => inquiries({ id }, x.ref, branches, ['assembly'], 1))
        .sort((a, b) => b.utility - a.utility);
      echo = {
        mode: 'hypothetical question templates, not live triggers',
        code: g.code,
        ref: x.ref,
        predictions: branches.map((b) => b.v),
        questions: questions.slice(0, 3),
      };
    }
    if (!order && !equal(x.actual, hit.v)) {
      const rejected = new Set([identity(hit.rule.meaning)]);
      const result = atlas.recall(x, { blocked: rejected });
      const back = ConceptBook.open(saved).materialize(null).atlas.recall(x);
      assert.deepEqual(back.v, hit.v);
      order = {
        universe: g.code,
        ref: x.ref,
        initial: hit.v,
        actual: x.actual,
        alternative: result.v ?? null,
        restored: back.v,
      };
    }
  }
  changes.push(local);
}
const links = Object.entries(registry).map(([id, r]) => ({
  id,
  priorTriggers: r.trigger,
  priorIssued: r.issued,
  priorVerdicts: r.judged,
  questions: inquiries({ id }, null, []),
}));
assert.equal(links.length, 28);
assert.ok(links.every((x) => x.questions.length && x.questions.every((q) => q.utility === 0)));
const graph = {
  nodes: view.graph.nodes.size,
  edges: view.graph.edges.length,
  changes: [...view.graph.nodes.values()].filter((n) => n.type === 'transformation').length,
  rules: view.atlas.rules.length,
  afterWithdrawal: after.atlas.rules.length,
  journalBytes: Buffer.byteLength(saved),
  stableDigest: reference,
};
const counts = ['changed', 'helped', 'harmed'].map((k) => [k, changes.reduce((n, g) => n + g[k], 0)]);
publish('AN384.json', { graph, demonstration, echo, order, changes, counts, links });
console.log(graph, counts, demonstration?.code, echo?.code);
