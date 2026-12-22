import { testReference } from '../../../../../src/gsa/latent-transfer.mjs';
import { read, publish } from './an316-io.mjs';
import { unpack, store } from './an352-io.mjs';
import assert from 'node:assert/strict';
const { learned } = read('AN462-extended.json');
assert.equal(learned.exact.length, 1);
const donors = new Set(read('AN441-clock.json').records.map((x) => x.code));
const excludes = new Set(
  read('AN313.json')
    .games.filter((g) => donors.has(g.code))
    .map((g) => g.fold),
);
assert.ok(excludes.size);
const records = [];
function summarize(items) {
  const tested = items.filter((t) => t.hits);
  return {
    candidates: items.length,
    lost: items.filter((t) => t.lost).length,
    unchanged: items.filter((t) => t.noContrast).length,
    n: tested.length,
    games: new Set(tested.map((t) => t.code)).size,
    families: new Set(tested.map((t) => t.fold)).size,
    ...Object.fromEntries(
      ['fixed', 'constant', 'opposite', 'zero'].map((k) => [k, tested.filter((t) => t.hits[k]).length]),
    ),
    unique: tested.filter((t) => t.hits.fixed && !t.hits.zero).length,
  };
}
const reports = [];
for (const name of ['AN474', 'AN474-fourth']) {
  const list = unpack(name).filter((g) => !excludes.has(g.fold));
  const witnesses = [];
  for (const g of list) {
    const { code, fold, split, level } = g;
    for (const [i, r] of g.rows.entries()) {
      const direct = g.rows[r.probe];
      if (r.same && r.after)
        witnesses.push({ code, fold, level, i, probe: r.probe, differs: r.after !== direct.next });
      for (const cold of [true, false]) {
        const tests = testReference(g, i, learned.exact[0], cold);
        for (const t of tests) records.push({ code, fold, split, level, i, cold, ...t });
      }
    }
  }
  const rows = records.filter((t) => t.level === list[0].level);
  const stats = (items) => ({
    cold: summarize(items.filter((t) => t.cold)),
    calibrated: summarize(items.filter((t) => !t.cold)),
  });
  const all = stats(rows),
    reserved = stats(rows.filter((t) => t.split !== 'development'));
  const different = witnesses.filter((t) => t.differs);
  reports.push({
    name,
    eligibleGames: list.length,
    all,
    reserved,
    equalPublicState: witnesses.length,
    different,
    witnesses,
  });
  console.log(name, list.length, witnesses.length, different.length, JSON.stringify(all));
}
publish('AN477.json', {
  digest: store('AN477', records),
  donorFamilies: [...excludes],
  law: learned.exact[0],
  reports,
});
