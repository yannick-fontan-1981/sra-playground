import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';

const [baseline, rule, projected] = process.argv.slice(2).map(path => JSON.parse(readFileSync(path, 'utf8')));
assert.deepEqual(rule.tickets, baseline.tickets);
assert.equal(rule.tickets.length, 322);
assert.deepEqual(rule.bca.exclusions, {empty:57,noDirectContact:24,missingBinding:31,ambiguous:0});
assert.deepEqual(rule.credits, [82]);
assert.deepEqual(projected.tickets.slice(0,82), baseline.tickets.slice(0,82));
const credits = projected.tickets.flatMap((t,i)=>t.credit?[i+1]:[]);
assert.deepEqual(credits,[82,111,128]);
const first = projected.tickets.findIndex((t,i)=>JSON.stringify(t)!==JSON.stringify(rule.tickets[i]))+1;
const hash = x => createHash('sha256').update(JSON.stringify(x)).digest('hex');
console.log(JSON.stringify({
  baseline:{actions:rule.tickets.length,credits:rule.credits,diagnostic:rule.bca,sha256:hash(rule.tickets)},
  projection:{firstDivergence:first,credits,perLevel:credits.map((n,i)=>n-(credits[i-1]??0)),
    sha256:hash(projected.tickets),projections:projected.projections}
},null,2));
