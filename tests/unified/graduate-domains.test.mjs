import test from 'node:test';
import assert from 'node:assert/strict';
import {digest,evidence,read} from '../../scripts/unified/harness.mjs';
import {scan,key} from '../../src/gsa/factors/scene.mjs';
import {rectangles,consensus,domains,boundaries,narrow,contrast,division} from '../../src/gsa/factors/response-domains.mjs';
import {summarize} from '../../scripts/unified/graduate-disagreement.mjs';
import {results} from '../../scripts/unified/graduate-edges.mjs';

test('a wire, a removed corner and a shared edge lead to distinct counterfactuals',()=>{
 for(const ink of [0,3,7]){
   const rows=Array.from({length:21},()=>Array(25).fill(ink+1));
   for(let i=2;i<=9;i++)rows[9][i]=rows[6][i]=ink;
   for(let i=6;i<=9;i++)rows[i][2]=rows[i][9]=ink;
   for(let i=2;i<6;i++)rows[i][7]=ink;
   const s=scan(rows),p=[4,8],t=s.label([7,3]);
   assert.deepEqual(rectangles(s,t,p),[[2,6,9,9]]);
   assert(!boundaries(s,p).some(h=>h.test([7,4])));
   assert(domains(s,p).some(h=>h.name.startsWith('box')&&h.test([7,4])));
   rows[6][2]=ink+1;
   const z=scan(rows);
   assert.deepEqual(rectangles(z,z.label([7,3]),p),[]);
 }
});
test('fractional midpoints allow four orientations until a response supplies evidence',()=>{
 const rows=Array.from({length:17},()=>Array(17).fill(8));
 for(const x of [3,7,11])for(const y of [3,7,11])
   for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)rows[y+b][x+a]=1;
 const s=scan(rows),p=[7,7],bank=boundaries(s,p);
 assert.equal(bank.length,4);
 assert.equal(consensus(bank,[5,7]),'uncertain');
 const avoid=[p,[5,7],[9,7],[7,9],[7,5]];
 const trial=contrast(s,p,bank,avoid);
 assert(trial&&!avoid.some(q=>key(q)===key(trial.p)));
 const cut=division(bank,t=>Boolean(t.test(trial.p)));
 assert.equal(cut.worst,2);assert.equal(cut.gain,2);
 assert.equal(division([],x=>x).gain,0);
 const after=narrow(narrow(bank,[5,7],false),[7,9],true);
 assert.equal(consensus(after,[9,7]),'same');
 assert.equal(consensus(after,[7,5]),'different');
 assert.equal(consensus(narrow(after,[9,7],false),p),'refuted');
});
test('active choices, diagonal checks and boundary checks are disjoint and preserve origins',()=>{
 const a=read(evidence+'U159a-domains.json.gz'),b=read(evidence+'U159b-edges.json.gz');
 assert.equal(a.proof,digest(a.results));assert.equal(b.training,a.proof);
 assert.equal(b.proof,digest(b.studies));
 assert.deepEqual(summarize(a.results),a.summary);
 assert.deepEqual(results(b.studies),b.summary);
 const initial=read(evidence+'U156a-depth.json.gz');
 assert.equal(initial.proof,a.depth);
 for(const g of a.results){
   const source=initial.rows.find(t=>t.code===g.code);
   const edge=b.studies.find(t=>t.code===g.code);
   assert.equal(source.source,g.source);assert.equal(edge.source,g.source);
   assert.deepEqual(source.anchor.filter(t=>!t.different&&t.action.action===6).map(t=>t.i),g.records.map(t=>t.i));
   for(const row of g.records){
     const trial=edge.records.find(t=>t.i===row.i);
     const points=[row.point,...trial.seeds,...row.probes.map(t=>t.choice.p),...row.tests.map(t=>t.p),...trial.tests.map(t=>t.p)];
     assert.equal(new Set(points.map(key)).size,points.length);
     for(const t of [...row.probes.map(t=>t.result),...row.tests.map(t=>t.result),...trial.tests]){
       assert.equal(t.same,t.hash===row.after);
       assert.equal(t.restored,row.before);
     }
   }
 }
 assert.equal(a.summary.active,30);
 assert.deepEqual(a.summary.after,{committed:192,correct:192,unresolved:0});
 assert.equal(b.summary.all.n-b.summary.all.correct,46);
 assert.equal(b.summary.challenged.length,10);
});
