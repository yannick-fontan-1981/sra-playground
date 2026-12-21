import fs from 'node:fs';
import assert from 'node:assert/strict';
const read = (name) => JSON.parse(fs.readFileSync(new URL(name + '.json', import.meta.url)));
const reference = read('AN56');
const levels = read('AN56-audit')
  .levels.filter((x) => x.reason === 'only-exploration')
  .map((x) => {
    const row = reference.levels.find((y) => y.code + '/' + y.level === x.key);
    assert.equal(row.status, 'stopped');
    assert.equal(x.actions, x.exploration);
    return {
      key: x.key,
      actions: x.actions,
      changes: row.outcomes.change ?? 0,
      teacherWon: x.teacherWon,
      firstComparableDivergence: x.firstGap?.sameState ? x.firstGap.step : null,
      teacherAtDivergence: x.firstGap?.sameState ? x.firstGap.reference : null,
    };
  });
assert.equal(levels.length, 83);
const count = (f) => levels.filter(f).length;
const summary = {
  stops: levels.length,
  teacherWon: count((x) => x.teacherWon),
  noChange: count((x) => x.changes === 0),
  someChange: count((x) => x.changes > 0),
  sameStateGap: count((x) => x.firstComparableDivergence !== null),
  actions: levels.reduce((n, x) => n + x.actions, 0),
};
console.log(summary);
fs.writeFileSync(
  new URL('AN60.json', import.meta.url),
  JSON.stringify({ source: reference.source, summary, levels }, null, 2) + '\n',
);
