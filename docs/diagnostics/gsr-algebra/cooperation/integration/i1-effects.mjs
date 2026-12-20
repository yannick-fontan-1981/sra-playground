// One counterfactual per observed game/family, verified against the same live run.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { isDeepStrictEqual as same } from 'node:util';
import assert from 'node:assert/strict';
import catalog from './catalog.json' with { type: 'json' };
import { budgetList, deliveryBudgets } from '../../../../../scripts/sic-active-receipts.mjs';
import { load, compare } from './i1-review.mjs';

export function withdrawal(base, alt, remove) {
  const { code } = base.meta;
  assert.deepEqual(base.meta.budgets, alt.meta.budgets);
  assert.equal(base.meta.version, alt.meta.version);
  const d = compare(base, alt),
    issues = [];
  const selected = base.effects.findIndex((e) => e[3] === remove) + 1;
  assert(selected);
  if (alt.effects.some((e) => e[3] === remove)) issues.push('still selected');
  let offers = 0,
    n = 0,
    firstOffer;
  const requests = new Set();
  for (const [kind, id, family, positive] of alt.events) {
    if (kind === 'ask' && family === remove) requests.add(id);
    if (kind === 'answer' && requests.has(id) && positive) {
      offers++;
      firstOffer ??= n + 1;
    }
    if (kind === 'effect') n++;
  }
  if (!offers) issues.push('no withdrawal observed');
  const pivot = d.action ?? Infinity;
  const prefix = Math.min(base.effects.length, alt.effects.length, pivot - 1);
  if (!same(base.starts[0], alt.starts[0])) issues.push('opening');
  for (let i = 0; i < prefix; i++) {
    if (!same(base.effects[i].slice(4, 7), alt.effects[i].slice(4, 7))) {
      issues.push('prefix return');
      break;
    }
  }
  if (
    pivot <= Math.min(base.effects.length, alt.effects.length) &&
    base.effects[pivot - 1][4] !== alt.effects[pivot - 1][4]
  )
    issues.push('different decision input');
  if (firstOffer > Math.min(pivot, d.owner ?? Infinity)) issues.push('prior divergence');
  const firstChanged = d.action && [base, alt].map((run) => run.effects[pivot - 1]?.slice(1, 4) ?? null);
  const pack = ({ r, meta }) => ({
    actions: r.actions,
    credits: r.levels,
    reason: r.reason,
    hashes: meta.hashes,
    ms: r.levelStats.reduce((s, l) => s + l.ms, 0),
  });
  const delta = base.r.levels - alt.r.levels;
  const actionDelta = delta === 0 ? alt.r.actions - base.r.actions : null;
  const timed = [base, alt].some((x) => /time|deadline/.test(x.r.reason));
  const creditDeltas = base.r.levelStats.map((l, i) => {
    const other = alt.r.levelStats[i];
    return !other ? null : Number(l.won) - Number(other.won);
  });
  return {
    code,
    remove,
    selected,
    offers,
    firstOffer,
    prefix,
    firstOwner: d.owner,
    firstAction: d.action,
    firstChanged,
    base: pack(base),
    without: pack(alt),
    delta,
    actionDelta,
    creditDeltas,
    timed,
    issues,
  };
}
export function reconcile(raw, withdrawals, out) {
  const files = readdirSync(raw, { recursive: true });
  const trials = new Map();
  for (const file of readdirSync(withdrawals, { recursive: true }).filter((f) => f.endsWith('.meter.json'))) {
    const path = join(withdrawals, file);
    const { code, remove, started } = JSON.parse(readFileSync(path));
    const key = code + '/' + remove;
    if (!trials.has(key)) trials.set(key, []);
    trials.get(key).push({ started, path: path.slice(0, -5) });
  }
  const results = [],
    censored = [],
    missing = [],
    errors = [],
    expected = new Set();
  for (const game of catalog) {
    const { code, levels } = game;
    const controls = !same(budgetList(code, levels), deliveryBudgets(code, levels));
    const file = files.find(
      (f) => f.endsWith(code + '.meter.json') && f.includes('i1-meter-' + code) === controls,
    );
    if (!file) {
      missing.push(code);
      continue;
    }
    const base = load(join(raw, file.slice(0, -5)), game, 'meter', controls);
    for (const f of [...new Set(base.effects.map((e) => e[3]))].sort()) {
      const key = code + '/' + f;
      expected.add(key);
      const attempts = trials.get(key);
      if (!attempts) {
        missing.push(key);
        continue;
      }
      try {
        attempts.sort((a, b) => a.started - b.started);
        for (const [i, { path }] of attempts.entries()) {
          const alt = load(path, game, 'meter', true, f);
          const result = withdrawal(base, alt, f);
          if (i < attempts.length - 1) {
            // Never replace an observed intervention, even if it failed.
            assert.equal(alt.r.reason, 'level_wall_time_budget');
            assert.deepEqual(result.issues, ['no withdrawal observed']);
            assert.equal(result.prefix, alt.r.actions);
            assert.deepEqual(alt.effects, base.effects.slice(0, result.prefix));
            assert(result.selected > result.prefix);
            censored.push(result);
          } else results.push(result);
        }
      } catch (e) {
        errors.push([key, e.message.slice(0, 240)]);
      }
    }
  }
  const unexpected = [...trials.keys()].filter((k) => !expected.has(k));
  const valid = results.filter((r) => !r.issues.length);
  const count = (fn) => valid.filter(fn).length;
  const summary = {
    expected: expected.size,
    observed: trials.size,
    validated: valid.length,
    families: new Set(valid.map((x) => x.remove)).size,
    games: new Set(valid.map((x) => x.code)).size,
    changed: count((x) => x.firstChanged?.every(Boolean)),
    lengthOnly: count((x) => x.firstChanged?.some((c) => !c)),
    censoredBeforeOffer: censored.length,
    positive: count((x) => x.delta > 0),
    negative: count((x) => x.delta < 0),
    neutral: count((x) => !x.delta),
    timed: count((x) => x.timed),
    faster: count((x) => x.actionDelta > 0),
    slower: count((x) => x.actionDelta < 0),
    replayMs: [...results, ...censored].reduce((s, x) => s + x.without.ms, 0),
  };
  const issues = results.filter((r) => r.issues.length).map((r) => [r.code, r.remove, r.issues]);
  writeFileSync(
    out + '.json',
    JSON.stringify({ summary, missing, errors, issues, unexpected, censored, results }, null, 2) + '\n',
  );
  console.log({
    summary,
    missing: missing.length,
    errors: errors.slice(0, 3),
    issues: issues.slice(0, 3),
    unexpected,
  });
  if (missing.length || errors.length || issues.length || unexpected.length) process.exitCode = 1;
}
if (import.meta.main) reconcile(...process.argv.slice(2));
