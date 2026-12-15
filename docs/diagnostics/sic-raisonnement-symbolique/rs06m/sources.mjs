import assert from 'node:assert/strict';

function action(row, order) {
  const [id, xy] = row.effects[order - 1];
  return id === 6 ? 'ACTION6:' + xy.x + ',' + xy.y : 'ACTION' + id;
}

// Source withdrawal concerns the validity of the proposal, not the fallback of the controller.
export function sharedSources(row) {
  return row.relations.receipts
    .filter((t) => t.applied)
    .map((t) => {
      const matches = row.relations.proofs.filter(
        (p) => p.revision === t.revision && p.level === t.level && p.command === t.actual,
      );
      assert.equal(matches.length, 1);
      const [p] = matches;
      const refs = p.dependencies.filter((d) => d.reader === t.domain && d.withProof === t.action);
      assert.equal(refs.length, 1);
      const [d] = refs;
      assert.equal(action(row, p.order), t.actual);
      assert.equal(action(row, d.from), d.source.command);
      assert.ok(d.from > 0 && d.from < p.order && d.source.before !== d.source.after);
      assert.equal(d.source.after, p.at);
      assert.equal(t.action, t.actual);
      assert.deepEqual(d.rules.toSorted(), t.rules.toSorted());
      assert.deepEqual([...d.supported, ...d.independent].toSorted(), t.rules.toSorted());
      assert.ok(p.effects.some((e) => e.domain === t.domain && e.verdict === t.result));
      const a = t.alternatives;
      assert.ok(a.length && a.every((s) => s.action && Number.isFinite(s.cost)));
      assert.equal(new Set(a.map((s) => s.action)).size, a.length);
      const best = Math.min(...a.map((s) => s.cost));
      const winners = a.filter((s) => s.cost === best);
      assert.equal(winners[0].action, t.actual);
      return {
        code: row.code,
        level: t.level,
        order: p.order,
        source: d.from,
        reader: t.domain,
        lost: d.supported.join(' '),
        kept: d.independent.join(' '),
        suspended: d.withoutProof === null,
        options: a.length,
        bestCount: winners.length,
        distinctCosts: new Set(a.map((s) => s.cost)).size,
        sameFirst: t.actual === a[0].action,
        actual: t.actual,
        result: t.result,
      };
    });
}
