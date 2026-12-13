import fs from 'node:fs';
import assert from 'node:assert/strict';
const read=p=>JSON.parse(fs.readFileSync(p));
const exact=read('src/sic/exact-field-reviews.json');
const admitted=read('docs/diagnostics/sic-clarity-lot-5/c10/fields.json');
assert.equal(admitted.length,15);
for(const {game,n,field,signature} of admitted)assert.equal(exact[game][field][n-1],signature);
const dir=process.argv[2], old=process.argv[3];
const reviews=JSON.parse(fs.readFileSync(new URL('./verdicts.json',import.meta.url)));
const qualification=JSON.parse(fs.readFileSync(new URL('../campaign-14/qualification.json',import.meta.url)));
let changed=0, held=0;
for(const game of qualification.games.map(x=>x.game)){
 const file=game+'-ordinary.json', one=read(old+'/'+file), two=read(dir+'/'+file);
 assert.ok(one.verified&&two.verified);
 for (const k of ['actions','solved','actionCounts','levels'])assert.deepEqual(one[k],two[k],game+' '+k);
 assert.equal(one.rows.length,two.rows.length);
 for(const [i,a] of one.rows.entries()){
   const b=two.rows[i];
   for(const k of ['level','sequence','command'])assert.equal(a[k],b[k]);
   for(const [j,f] of a.fields.entries()){
    const g=b.fields[j], reviewed=game==='SK48'&&j===2&&reviews.find(x=>x.sequence===i+1);
    if(!reviewed){assert.deepEqual(g,f,game+' A'+(i+1)+' '+f.field); held++;continue;}
    assert.equal(f.text,reviewed.previous);assert.equal(f.status,'prewritten');assert.ok(f.orange);
    assert.equal(g.text,reviewed.text);assert.equal(g.variant,'reading-'+reviewed.digest);
    assert.ok(g.composed&&g.visible&&!g.orange);changed++;
   }
 }
}
assert.equal(changed,reviews.length);assert.equal(held+changed,11664);
console.log(JSON.stringify({held,changed,imported:admitted.length}));
