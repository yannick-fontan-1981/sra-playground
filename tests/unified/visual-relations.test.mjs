import assert from 'node:assert/strict';
import test from 'node:test';
import {changes,form,shapeChange,orient} from '../../src/gsa/factors/orbits.mjs';
import {carriers,motif,destination} from '../../src/gsa/factors/carrier.mjs';
import {candidates,cues,inspect,predicates} from '../../src/gsa/factors/instruments.mjs';
import {scan,displacements} from '../../src/gsa/factors/scene.mjs';
import {relationshipFor,verify} from '../../scripts/unified/teach-correspondences.mjs';
import {read,evidence} from '../../scripts/unified/harness.mjs';

test('retain all explanations and only consistent substitutions on a rectangular support',()=>{
  const a={a:3,b:2,mass:4,tokens:[0,-1,0,1,2,-1]};
  const palette=[[0,3],[1,4],[2,5]];
  for(let d=0;d<8;d++){
    const b=shapeChange(a,{d,palette});
    const hypotheses=changes(a,b);
    assert(hypotheses.some(t=>t.d===d));
    for(const t of hypotheses)assert.equal(form(shapeChange(a,t)),form(b));
  }
  const merged={...a,tokens:[3,-1,3,4,4,-1]};
  assert.equal(changes(a,merged).length,0);
  const ambiguous={a:2,b:2,mass:3,tokens:[1,1,1,-1]};
  assert.equal(changes(ambiguous,{...orient(ambiguous,2),mass:3}).length,2);
});
function pieces(x=2){
  const rows=Array.from({length:26},()=>Array(30).fill(0));
  for(let i=0;i<3;i++)for(let j=0;j<4;j++)rows[7+j][x+i]=j===0?1:2;
  return scan(rows);
}
const track=(s,k,last)=>({rate:3,sign:[1,1],observation:{last,floor:new Map([[0,6]])},
  t:s.objects.find(t=>t.color===k)});
test('shared displacement permits a composite footprint and occlusion does not confirm hidden parts',()=>{
  const a=pieces(),b=pieces(5),shapes=new Map();
  const x=track(a,1,'o1'),y=track(a,2,'o1');
  assert.equal(carriers([x,track(a,2,'o2')]).length,2);
  const [body]=carriers([x,y],shapes);
  assert.deepEqual(body.bbox,[2,7,4,10]);
  assert.deepEqual(destination(body,displacements(a,b)),[6,8]);
  assert(!destination(body,{pairs:displacements(a,b).pairs.slice(0,1)}));
  const [part]=carriers([track(b,1,'o2')],shapes);
  assert(part.partial);
  assert.deepEqual(part.bbox,[5,7,7,10]);
  assert.equal(motif(body.parts).structure,motif(b.objects).structure);
});
function figures(left=4,right=6){
  const rows=Array.from({length:33},()=>Array(35).fill(0));
  for(const [x,y,k,tone]of [[2,5,2,left],[17,21,1,right]])
    for(const [a,b] of [[0,0],[0,1],[1,1]])
      for(let i=0;i<k;i++)for(let j=0;j<k;j++)rows[y+k*b+j][x+k*a+i]=tone;
  return scan(rows);
}
test('the pair is oriented both ways and the untouched reference must persist',()=>{
  const s=figures(),list=candidates(s);
  assert.equal(list.length,2);
  const [a,b]=list;
  assert(a.scaled);
  assert.deepEqual(a.display,b.target);
  const query=inspect(figures(6));
  assert(query(a).acquired);
  assert(!query(b));
  assert(!inspect(figures(6,7))(a));
  assert(!inspect(s)(a));
  assert.notEqual(cues(s,a,{d:6},[]),cues(s,b,{d:6},[]));
  assert.equal(predicates.length,new Set(predicates).size);
  assert(predicates.length<=30);
});
test('the positions of a comparison and the controls of its own world are excluded from the lesson',()=>{
  const data=read(evidence+'U91-relations.json.gz');
  verify(data);
  for(const f of data.folds){
    assert(f.test.every(x=>!f.donors.includes(x)));
    assert.deepEqual(relationshipFor(f.test[0]),f.models.match);
  }
  const r=Object.values(data.records).find(t=>t.rows.length);
  r.rows[0].actions[0].labels[0]=2;
  assert.throws(()=>verify(data));
});
