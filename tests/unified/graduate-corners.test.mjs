import test from 'node:test';
import assert from 'node:assert/strict';
import {cornerFocus} from '../../src/gsa/factors/propagation.mjs';
import {digest,evidence,read,sum} from '../../scripts/unified/harness.mjs';
import {probe} from '../../scripts/unified/graduate-corners.mjs';

const cells=[{i:0,bbox:[2,1,8,7]},{i:1,bbox:[11,1,17,7]}];
const mark=(rows,[x,y,r,b],ink)=>{
  for(const i of [x,r])for(const j of [y,b])rows[j][i]=ink;
};
test('a focus inset is neutral to orientation while contradictory, missing or interior marks remain uncertain',()=>{
 for(const [ink,bg]of [[9,2],[0,6],[3,0]])for(const cell of cells){
   const [x,y,r,b]=cell.bbox;
   const rows=Array.from({length:11},()=>Array(19).fill(bg));
   assert.equal(cornerFocus(cells,bg,rows),undefined);
   mark(rows,[x+1,y+1,r-1,b-1],ink);
   assert.equal(cornerFocus(cells,bg,rows),undefined);
   for(const [u,v]of [[0,0],[1,0],[0,1],[1,1]]){
     const copy=rows.map(row=>row.slice());
     const box=[x+u,y+v,r-1+u,b-1+v];
     mark(copy,box,ink);
     assert.equal(cornerFocus(cells,bg,copy),cell.i);
     const broken=copy.map(row=>row.slice());
     broken[box[1]][box[0]]=bg;
     assert.equal(cornerFocus(cells,bg,broken),undefined);
     mark(copy,cells[1-cell.i].bbox,ink);
     assert.equal(cornerFocus(cells,bg,copy),null);
   }
 }
});
test('the symmetric rule preserves passive ports, changed responses and terminal witness readings',async()=>{
 const [base,permissive,final]=['r','p','a'].map(k=>read(evidence+'U158'+k+'-corners.json.gz'));
 for(const t of [base,permissive,final]){
   assert.equal(t.proof,digest(t.tests));
   assert.equal(t.tests.length,20);
   assert.equal(sum(t.tests,r=>r.counts.total),28700);
 }
 const bad=t=>sum(t.tests,r=>r.counts.total-r.counts.both);
 assert.deepEqual([bad(base),bad(permissive),bad(final)],[4907,13350,0]);
 const data=read(evidence+'U153a-flow.json.gz');
 for(const t of data.records){
   const actual=await probe(t,'mirror');
   assert.deepEqual(actual,final.tests.find(r=>r.mode==='mirror'&&r.code===t.code));
   for(const result of final.tests.filter(r=>r.code===t.code)){
     assert.equal(result.counts.terminal,t.stats.won);
     if(result.mode!=='palette')assert.equal(result.observations,final.tests.find(r=>r.code===t.code).observations);
   }
 }
});
