// Run in the candidate checkout. Optional arguments are ordinary Chromium
// archives, one directory per version. Never infer gains from C13 deltas.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';

const lot = 'docs/diagnostics/sic-clarity-lot-';
const read = path => JSON.parse(readFileSync(path));
function protectedFile(path) {
  const data = readFileSync(path);
  assert.ok(data.equals(readFileSync('../baseline/' + path)), path);
  return JSON.parse(data);
}
const registry = name => protectedFile('src/sic/' + name + '.json');
const exact = registry('exact-field-reviews');
const shared = protectedFile(lot+'2/campaign-12/checks/overlap.json').lot5SharedChecks;
assert.equal(new Set(shared).size, 219);
const pairs = shared.map(n => [n, exact.SS07.expectation[n-1]]);
// SHA-256 of the ordered [action, signature] pairs at d1d623be, before S26.
assert.equal(createHash('sha256').update(JSON.stringify(pairs)).digest('hex'),
  '2f3d38f9295456e8cf16675447568407d04b5c644a260a652221b396906ec9a6');

const lot5 = protectedFile(lot+'5/c10/fields.json');
assert.equal(lot5.filter(x => x.game === 'SS09').length, 5);
assert.equal(lot5.filter(x => x.game === 'LS20').length, 10);
assert.equal(lot5.length, 15);
for (const {game, n, field, signature} of lot5)
  assert.equal(exact[game][field][n-1], signature);
const hano = Object.values(registry('exact-field-lot4-reviews').HANO).flat();
const ordinary = registry('exact-field-lot4-ordinary');
const temporal = registry('temporal-reading-reviews');
function signatures(values,n) {
  assert.equal(values.length,n);
  assert.equal(new Set(values).size,n);
  for (const v of values) assert.match(v,/^[a-f0-9]{64}$/);
}
signatures(hano,180);
signatures(hano.map(t=>ordinary[t]),180);
signatures(temporal,179);

const joins = protectedFile(lot+'2/campaign-14/synchronization.json');
const joined = registry('load-join-reviews');
assert.equal(joins.length,664);
assert.equal(new Set(joins.map(x => [x.game,x.sequence,x.field].join('/'))).size,664);
for (const {game,sequence,field,signature} of joins)
  assert.equal(joined[exact[game][field][sequence-1]], signature);
const cgwl = protectedFile(lot+'2/campaign-14/verdicts.json');
const sk48 = protectedFile(lot+'2/campaign-15/verdicts.json');
assert.deepEqual(cgwl.map(x=>x.digest), registry('load-reviews'));
assert.deepEqual(sk48.map(x=>x.digest), registry('contact-observation-reviews'));
assert.equal(cgwl.length,53);
assert.equal(cgwl.filter(x=>x.previous.startsWith('Prewritten explanation')).length,51);
assert.equal(sk48.length,35);

const directories=process.argv.slice(2);
for (const dir of directories) {
  const rows=new Map();
  function verify(game,n,field,variant,text) {
    if (!rows.has(game)) {
      const report=read(dir+'/'+game+'-ordinary.json');
      assert.ok(report.verified);
      rows.set(game,report.rows);
    }
    const row=rows.get(game)[n-1], f=row.fields.find(v=>v.field===field);
    const label=game+' A'+n+' '+field;
    assert.equal(row.sequence,n,label);
    assert.ok(f.composed && f.visible && !f.orange,label);
    assert.equal(f.variant,variant,label);
    if (text!==undefined) assert.equal(f.text,text,label);
  }
  for (const [n,key] of pairs) verify('SS07',n,'expectation','exact-'+key);
  for (const {game,sequence,field,signature} of joins) verify(game,sequence,field,'exact-'+signature);
  for (const n of [32,126,127]) for (const field of ['reason','expectation','result'])
    verify('CGWL',n,field,'exact-'+exact.CGWL[field][n-1]);
  for (const [game,list] of [['CGWL',cgwl],['SK48',sk48]])
    for (const r of list) verify(game,r.sequence,r.field,'reading-'+r.digest,r.text);
}
console.log(JSON.stringify({SS07:219,SS09:5,LS20:10,HANO:180,EVAS:179,
  joined:664,CGWL:53,SK48:35,ordinary:directories,restorationsCheckedInOrdinary:directories.length?673:0}));
