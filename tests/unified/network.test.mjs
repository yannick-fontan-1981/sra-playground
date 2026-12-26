import test from 'node:test';
import assert from 'node:assert/strict';
import {laws,relation,propagate} from '../../src/gsa/factors/cardinality.mjs';
import {links,evidence,wiring} from '../../src/gsa/factors/signals.mjs';
import {network,checkNetwork,explain,predict} from '../../src/gsa/factors/network.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';

test('local rows distinguish arbitrary predicates, repeated causes and tentative counts',()=>{
 for(const n of [1,2,3]){
   const tuples=Array.from({length:1<<n},(_,i)=>Array.from({length:n},(_,k)=>i>>k&1));
   for(let word=0;word<2**tuples.length;word++){
     const rows=tuples.map((tuple,j)=>({tuple,result:word>>j&1}));
     const full=relation(n,rows);
     const partial=relation(n,rows.slice(1));
     assert.equal(partial.forecast(rows[0].tuple).observed,false);
     for(const {tuple,result}of rows)assert.deepEqual(full.forecast(tuple),{p:result,observed:true});
   }
 }
 assert.equal(relation(1,[{tuple:[0],result:0},{tuple:[0],result:1}]),undefined);
 const eq=relation(2,[{tuple:[0,0],result:1},{tuple:[1,1],result:1}]);
 assert.equal(propagate(eq,[0,0],[0.35]).p,1);
 assert(propagate(eq,[0,1],[0.35,0.35]).p<1);
 assert(laws(3).some(t=>t.row.join('')==='0011'));
 assert(laws(3).some(t=>t.row.join('')==='0101'));
 assert(laws(3).some(t=>t.row.join('')==='0100'));
});
test('shared assignment distinguishes impossible alternatives, uncertain wires and a contradicted link',()=>{
 const g={sources:[{i:0},{i:1},{i:2}],costs:[[1,1,4],[2,2,Infinity],[Infinity,Infinity,1]],incoming:[[0,1],[2]]};
 const first={source:[0,0,0],sink:[0,0,0]};
 const second={source:[1,0,0],sink:[0,1,0]};
 const before=links(g,[first]);
 assert.equal(before.ambiguous,2);
 assert(!before.options[0].includes(2));
 assert.deepEqual(links(g,[first,second]).parents,[[1,0],[2]]);
 assert.equal(links(g,[second,first,{...second,sink:[1,0,0]}]),undefined);
});
function setup(bits,gate,mirror=false,scale=1){
 const cols=27,rows=34;
 const grid=Array.from({length:rows},()=>Array(cols).fill(3));
 function rect([l,t,r,b],border,inside){
   for(let y=t-1;y<=b+1;y++)for(let x=l-1;x<=r+1;x++){
     grid[y][x]=x<l||x>r||y<t||y>b?border:inside;
   }
 }
 const inputs=[[7,26,9,28],[17,26,19,28]],feedback=[[10,3,16,5]];
 const on=gate(...bits);
 rect(feedback[0],4,on?8:5);
 for(const [i,v]of inputs.entries()){
   rect(v,1,bits[i]?10:5);
   const start=v[0]+1,end=i?15:11,wire=bits[i]?12:7;
   for(let y=21;y<=24;y++)grid[y][start]=wire;
   for(let x=Math.min(start,end);x<=Math.max(start,end);x++)grid[21][x]=wire;
   for(let y=17;y<=21;y++)grid[y][end]=wire;
 }
 rect([12,14,14,15],2,3);grid[14][12]=2;grid[15][13]=on?9:6;
 for(let y=7;y<=12;y++)grid[y][13]=on?13:14;
 const block=([x,y,r,b])=>mirror?[y*scale,x*scale,(b+1)*scale-1,(r+1)*scale-1]:[x,y,r,b];
 const frame=mirror?Array.from({length:cols},(_,j)=>grid.map(r=>r[j])):grid;
 const magnified=frame.flatMap(row=>Array.from({length:scale},()=>row.flatMap(x=>Array(scale).fill(x))));
 return {s:scan(magnified),trial:{inputs:inputs.map(block),feedback:feedback.map(block)}};
}
test('projection follows observations through a changed basis and sampling period',()=>{
 for(const [mirror,scale]of [[false,1],[true,1],[true,2]]){
   const create=bits=>setup(bits,(a,b)=>a!==b,mirror,scale);
   const {s,trial}=create([0,0]);
   const memory=new Map();
   const n=network(s,trial,memory);
   assert(n);
   assert.equal(n.g.gates.length,1);
   assert.equal(n.model.cable.ambiguous,2);
   assert.equal(n.plan(5).proof.next.supported[0],false);
   n.learn(create([1,0]).s);
   assert.equal(n.model.cable.ambiguous,0);
   n.learn(create([1,1]).s);n.learn(create([0,1]).s);
   assert.equal(n.plan(5),undefined);
   assert.equal(predict(n.model,1).joint,1);
   assert.equal(predict(n.model,3).joint,0);
   n.finish();
   const transfer=network(s,trial,memory);
   assert.equal(transfer.model.reuse.length,1);
   assert(transfer.plan(5).proof.next.supported[0]);
   const reversed=setup([0,0],(a,b)=>a===b,mirror,scale);
   const table=explain(n.g,[evidence(n.g,reversed.s)],memory);
   assert(table.conflicts.length>0);
   assert.equal(table.reuse.length,0);
   const p=network(s,trial,new Map()),next=p.plan(5).proof.next;
   checkNetwork(p,next,undefined,true,true);
   assert.equal(p.memory.size,0);
 }
});
test('a broken connector or an unexplained change of symbol invalidates the reading',()=>{
 const {s,trial}=setup([0,0],(a,b)=>a||b);
 const g=wiring(s,trial);
 s.rows[14][12]=15;
 assert.equal(evidence(g,s),undefined);
 s.rows[14][12]=2;
 s.rows[24][8]=3;
 assert.equal(network(s,trial,new Map()),undefined);
});
import {witness} from '../../src/gsa/factors/witness.mjs';
test('a closing observation must survive separation from the old image, the flash and the next task',()=>{
 const create=bits=>setup(bits,(a,b)=>a!==b);
 const {s,trial}=create([0,0]);
 const memory=new Map();
 const n=network(s,trial,memory);
 const chosen=n.plan(5).proof.next;
 const scene=create([chosen.state&1,chosen.state>>1]).s;
 const flash=scene.rows.map(r=>r.slice());flash[4][13]=10;
 const closing=checkNetwork(n,chosen,undefined,true,true,[s.rows,scene.rows,flash,scene.rows,[[4]]]);
 assert.deepEqual(closing.frames,[1,2,3]);
 assert.equal(memory.size,1);
 assert.equal([...memory.values()][0].length,2);
 const x=witness([[[1]],[[2]],[[2]]],s=>s.rows[0][0],v=>v);
 assert.equal(x,undefined);
 const fresh=network(s,trial,new Map());
 const corrupted=scene.rows.map(r=>r.slice());corrupted[15][13]=6;
 const unknown=checkNetwork(fresh,chosen,undefined,true,true,[scene.rows,corrupted]);
 assert.equal(unknown.frames,undefined);
 assert.equal(fresh.memory.size,0);
});
