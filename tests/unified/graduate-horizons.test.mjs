import test from 'node:test';
import assert from 'node:assert/strict';
import {advance,horizon} from '../../src/gsa/factors/horizon.mjs';
import {admissible,pulses} from '../../src/gsa/factors/tides.mjs';
import {decant} from '../../src/gsa/factors/meters.mjs';
import {Rates,Reserves} from '../../src/gsa/factors/rates.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {read,digest,evidence} from '../../scripts/unified/harness.mjs';

const sum=(xs,f)=>xs.reduce((v,t)=>v+Number(f(t)),0);
const accepted=(state,sequence,finalOnly=false)=>{
 const out=[];
 horizon(state,sequence,{finalOnly,accept:choice=>{
   out.push(choice.map(t=>t.id).join());return false;
 }});
 return out.sort();
};
test('all prefixes can constrain a different resource, including the very first instalment',()=>{
 const state={values:[6,3],limits:[[0,8],[1,6]],rate:[1,0]};
 const sequence=[
   [{id:0,rate:[1,-1]},{id:1,rate:[2,-1]}],
   [{id:0,impulse:[-3,0]},{id:1,rate:[0,2]}]
 ];
 assert.deepEqual(accepted(state,sequence),['0,0']);
 assert.deepEqual(accepted(state,sequence,true),['0,0']);
 const l=[sequence[0],[{id:0,impulse:[-5,0]}]];
 assert.deepEqual(accepted(state,l),['0,0']);
 assert.deepEqual(accepted(state,l,true),['0,0','1,0']);
});

test('compare signed balance propagation with independent chronological simulation',()=>{
 let seed=43;
 const draw=n=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)>>>10)%n;
 for(let j=0;j<96;j++){
   const values=Array.from({length:1+draw(4)},()=>draw(9));
   const state={values,rate:values.map(()=>draw(3)-1),limits:values.map(()=>[0,9])};
   const sequence=Array.from({length:2+draw(4)},()=>Array.from({length:2+draw(2)},(_,id)=>
     ({id,rate:values.map(()=>draw(3)-1),impulse:values.map(()=>draw(7)-3)})));
   const expected=[];
   function walk(path,position,slope){
     if(path.length===sequence.length){expected.push(path.join());return}
     for(const d of sequence[path.length]){
       const rates=slope.map((q,k)=>q+d.rate[k]),next=position.map((v,k)=>v+d.impulse[k]+rates[k]);
       if(next.every(v=>v>=0&&v<=9))walk([...path,d.id],next,rates);
     }
   }
   walk([],values,state.rate);
   assert.deepEqual(accepted(state,sequence),expected.sort());
 }
 assert.deepEqual(advance({values:[1,4,7]},{impulse:[0,1,-1]}).values,[1,5,6]);
});

test('quantity and side are discovered from geometry, and outcomes require evidence',()=>{
 const rows=Array.from({length:30},()=>Array(36).fill(1));
 for(const x of [0,27]){
   for(let j=25;j<30;j++)for(let i=x;i<x+9;i++)
     if(j===25||j===29||i===x||i===x+8)rows[j][i]=7;
   rows[27][x+2]=2;rows[27][x+6]=4;
 }
 for(const [x,col] of [[11,2],[20,4]]){
   for(let j=2;j<30;j++){
     rows[j][x-1]=6;rows[j][x+4]=6;
     for(let i=x;i<x+4;i++)rows[j][i]=j===2?6:j>=18?col:1;
   }
   for(const j of [10,24])rows[j][x]=rows[j][x+2]=5;
 }
 const scene=scan(rows);
 const g=decant(scene,[3,4]);
 assert.deepEqual(g.values,[12,12]);
 assert.deepEqual(g.limits,[[6,20],[6,20]]);
 assert.equal(g.choices[0][1].length,2);
 assert.equal(new Rates().combined(g,g.choices[0][0]),undefined);
 const enlarged=rows.flatMap(row=>[row,row]).map(row=>row.flatMap(v=>[v,v]));
 const transposed=enlarged[0].map((_,x)=>enlarged.map(r=>8-r[x]));
 assert.deepEqual(decant(scan(transposed),[1,2]).values,g.values);
 assert.equal(decant(scene,[1,3]),undefined);
 const silent=pulses(g,[rows,rows,rows]);
 assert.deepEqual(silent.evidence,[]);
 assert.equal(admissible([6,20],g.limits),true);
 assert.equal(new Reserves().propose(scene,[3,4],5).proof.winning,false);
});

test('a hidden effect is not a measured zero, and an admissible prefix can be hopeless',()=>{
 const {rows,anchors,proof}=read(evidence+'U149c-horizons.json.gz');
 assert.equal(digest([rows,anchors]),proof);
 assert.equal(rows.length,69);
 assert.equal(sum(rows,t=>t.review.changes),581);
 assert.equal(sum(rows,t=>t.review.repeated),327);
 assert.equal(sum(rows,t=>t.review.peak&&t.advanced),35);
 assert.equal(sum(rows,t=>!!t.estimate),66);
 for(const t of rows){
   assert.equal(t.review.complete,true);
   assert.equal(t.advanced,t.bounds);
   if(t.estimate)assert.deepEqual(t.estimate,t.review.final);
 }
 const branches=anchors.flatMap(v=>v.tree);
 assert.equal(branches.length,76);
 assert.equal(sum(branches,v=>v.missing),4);
 assert.equal(sum(branches,v=>v.effective),710);
 assert.equal(sum(branches,v=>v.intermediate&&v.safe),38);
 assert.equal(sum(branches,v=>v.again),29);
 assert.deepEqual(anchors.map(a=>a.winners.length),[2,3,4,3,2,1]);
 for(const a of anchors){
   assert.deepEqual(a.predicted,a.winners);
   const seen=new Map([['',a.opening]]);
   let classified=0;
   for(const t of a.tree){
     assert.equal(t.before,seen.get(t.path.slice(0,-1)));
     assert(!seen.has(t.path));
     seen.set(t.path,t.after);
     assert.deepEqual(t.expected,t.actual);
     assert.equal(t.safe,t.credit||t.continues);
     if(t.again)assert.equal(t.after,a.opening);
     if(t.credit)assert.equal(t.path.length,a.depth);
     if(!t.continues)classified+=2**(a.depth-t.path.length);
     assert(t.unmeasured.every(x=>x.censored.length>0));
   }
   assert.equal(classified,2**a.depth);
   assert.deepEqual(a.tree.filter(t=>t.credit).map(t=>t.path).sort(),a.winners);
 }
 const row=(i,p)=>anchors[i].tree.find(t=>t.path===p);
 assert.deepEqual(row(1,'0').actual,row(1,'1').actual);
 assert.notEqual(row(1,'01').safe,row(1,'11').safe);
 assert(row(3,'10').safe&&!row(3,'100').safe&&!row(3,'101').safe);
 assert.equal(sum(anchors,t=>t.variants.finalOnly.length),18);
 assert.equal(sum(anchors,t=>t.variants.once.filter(p=>t.winners.includes(p)).length),3);
});
