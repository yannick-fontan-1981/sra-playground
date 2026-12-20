import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { evidenceRouter } from '../../../../../src/sic/gsa-catalog.mjs';
import { heldSources } from '../held-methods.mjs';
import { protocol, recall } from '../../../../../src/sic/gsa-transfer.ts';
import { active, digest, origins, replay } from './i4-memory.mjs';
import { sha as reference } from './i3b-audit.mjs';
export const pin = '57e17f004fe58b56903195cbe2eb2a2c1d1459d0';
export function open(snapshot = JSON.parse(readFileSync(join(import.meta.dirname, 'I4-memory.json')))) {
  const { checksum, ...data } = snapshot;
  assert.equal(checksum, digest(data));
  assert.equal(data.protocol, protocol);
  assert.equal(data.roster, digest(origins));
  assert.equal(data.sha, reference);
  const previous = JSON.parse(readFileSync(join(import.meta.dirname, 'I3B-native.json')));
  const traces = new Map(previous.games.map((g) => [g.code, g.active]));
  const sources = data.episodes.map((e) => {
    const run = traces.get(e.source);
    assert(
      run && e.step >= 1 && e.step <= run.actions && e.proof === digest([data.sha, run.hashes[2], e.step]),
    );
    assert(e.control !== e.challenger && [e.control, e.challenger].includes(e.effect));
    return { source: e.source, id: e.proof };
  });
  const evidence = new Map(data.episodes.map((e) => [e.proof, e]));
  return (target) => {
    const { included, excluded } = heldSources({ catalogue: origins, target, origins: sources });
    const cases = included.map(({ origin, families }) => {
      const x = evidence.get(origin.id);
      assert.notEqual(origins[x.source].family, origins[target].family);
      assert.equal(families.length, 1);
      return {
        version: protocol,
        receipt: x.proof,
        prefix: x.proof,
        group: families[0],
        role: 'response',
        facts: x.facts,
        limit: 1,
        attempts: ['control', 'challenger'].map((method) => ({
          method,
          expanded: 1,
          length: x[method] === x.effect ? 1 : null,
        })),
      };
    });
    const forward = recall(cases);
    const reversed = recall(
      cases.map((c) => ({
        ...c,
        attempts: c.attempts.map((a) => ({ ...a, length: a.length === null ? 1 : null })),
      })),
    );
    return {
      excluded: excluded.length,
      included: cases.length,
      families: new Set(cases.map((c) => c.group)).size,
      predict(q) {
        const answer = forward(q),
          mirror = reversed(q);
        const preferred = answer.result.status === 'prefer';
        assert.equal(preferred, mirror.result.status === 'prefer');
        if (preferred) assert.notEqual(answer.prediction, mirror.prediction);
        return {
          facts: q.facts,
          decision: answer.result.status,
          groups: answer.result.groups ?? 0,
          proof: answer.result.receipts ?? [],
          guesses: {
            control: q.control,
            without: q.local,
            context:
              q.facts.context === 'absent'
                ? q.local
                : q.facts.context === 'support'
                  ? q.control
                  : q.challenger,
            transfer: answer.prediction,
            permuted: mirror.prediction,
          },
        };
      },
    };
  };
}
export function evaluate(root, pinned, output, cache) {
  if (cache) mkdirSync(cache, { recursive: true });
  const loadFor = open();
  const games = [],
    totals = {};
  for (const fetch of active(root, pinned, !!cache)) {
    const run = fetch(),
      code = run.meta.code;
    const { predict, ...counts } = loadFor(code);
    const p = cache && join(cache, code + '-' + run.meta.hashes[2] + '.json');
    const saved = p && existsSync(p) ? JSON.parse(readFileSync(p)) : undefined;
    const resolver = evidenceRouter();
    const decisions = saved?.decisions ?? [];
    if (!saved)
      replay(run, predict, (pending, observed, n) => decisions.push({ ...pending, n, observed }), resolver);
    const calls = saved?.calls ?? resolver.counts();
    if (p && !saved) writeFileSync(p, JSON.stringify({ calls, decisions }));
    const stats = {
      cases: decisions.length,
      preferred: 0,
      changed: 0,
      better: 0,
      worse: 0,
      control: 0,
      without: 0,
      context: 0,
      transfer: 0,
      permuted: 0,
    };
    for (const { decision, observed, guesses: g } of decisions) {
      if (decision === 'prefer') stats.preferred++;
      for (const [k, v] of Object.entries(g)) stats[k] += Number(v === observed);
      if (g.transfer !== g.without) {
        stats.changed++;
        stats[g.transfer === observed ? 'better' : 'worse']++;
      }
    }
    for (const [k, n] of Object.entries(stats)) totals[k] = (totals[k] ?? 0) + n;
    games.push({ code, ...counts, stats, calls, decisions });
  }
  if (!cache) assert.equal(games.length, 137);
  const summary = {
    games: games.length,
    withConflict: games.filter((g) => g.stats.cases).length,
    withRecall: games.filter((g) => g.stats.preferred).length,
    ...totals,
  };
  console.log(summary);
  writeFileSync(output, JSON.stringify({ pinned, reference, summary, games }, null, 2) + '\n');
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  evaluate(process.argv[2], pin, process.argv[3], process.argv[4]);
