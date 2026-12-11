import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {applyReading} from '../src/sic-lot-1-projection.ts';
const d='docs/diagnostics/sic-clarity-lot-1/',root='public/sic-lot-1-review/campaign-2/';
const hash=data=>createHash('sha256').update(data).digest('hex');
const load=path=>JSON.parse(readFileSync(path));
function pair(g){
  const raw=gunzipSync(readFileSync(root+'viewer/'+g.toLowerCase()+'.json.gz'));
  const session=JSON.parse(raw);
  return ['ninth','tenth'].map(rev=>{
    const bytes=gunzipSync(readFileSync(root+rev+'/'+g+'.json.gz'));
    assert.equal(hash(bytes),load('src/sic-lot-1-'+rev+'-seals.json')[g]);
    return applyReading(session,JSON.parse(bytes),hash(raw),rev);
  });
}
test('all protected fields including the independent recovery retain their complete signed records',()=>{
  let n=0;
  for(const {game,anchors,fields} of load(d+'campaign-9/temoins.json')){
    const [a,b]=pair(game);
    const selected=x=>anchors.flatMap(i=>[x.actions[i-1],...x.actions[i-1].recoveries??[]]).flatMap(r=>Object.values(r.fields));
    assert.deepEqual(selected(a),selected(b));
    assert.equal(selected(b).length,fields);n+=fields;
  }
  assert.equal(n,81);
});
test('the two certified comparisons retain the supplementary archive and source observations',()=>{
  for(const [g,metadata] of Object.entries(load(d+'campaign-6/recapture.json'))){
    const [before,after]=pair(g);
    assert.equal(hash(readFileSync(root+after.artifacts['Additional native capture'])),metadata.sha256);
    for(const i of metadata.recovered)assert.deepEqual(after.actions[i-1],before.actions[i-1]);
  }
});
test('a changed field id or proof seal cannot be projected',()=>{
  const g=load(d+'campaign-10/counts.json').find(x=>x.revised>0).game;
  const raw=gunzipSync(readFileSync(root+'viewer/'+g.toLowerCase()+'.json.gz'));
  const p=JSON.parse(gunzipSync(readFileSync(root+'tenth/'+g+'.json.gz')));
  for(const edit of [x=>x.fields[0][2]+='X',x=>x.viewerSha256='0'.repeat(64),x=>x.recheckSha256='broken',x=>x.fields.push(x.fields[0])]){
    const q=structuredClone(p);edit(q);assert.throws(()=>applyReading(JSON.parse(raw),q,hash(raw),'tenth'));
  }
});

test('prior edits, protected gauge readings, archived refusals and independent evidence are retained',()=>{
  const entries=[...load(d+'campaign-9/admissions.json'),...load(d+'campaign-9/refus.json').proposedButRetained,
    ...[14,16,17].map(action=>({game:'GORI',action,field:'result'}))];
  assert.equal(entries.length,111);
  for(const g of new Set(entries.map(x=>x.game))){
    const [a,b]=pair(g);
    for(const e of entries.filter(x=>x.game===g))
      assert.deepEqual(a.actions[e.action-1].fields[e.field],b.actions[e.action-1].fields[e.field]);
  }
});
