import assert from 'node:assert/strict';
import test from 'node:test';
import {Competition,neighbourhood,transport,rendezvous,lattices} from '../src/gsa/role-competition.mjs';
import {parts} from '../src/gsa/causal-relations.mjs';

const matrix=(n=64)=>Array.from({length:n},()=>Array(n).fill(5));
function paint(rows,x,y,w,c){
 for(let j=y;j<y+w;j++)rows[j].fill(c,x,x+w);
}
const board=(rows,ids=[6],left=30)=>({rows,left,o:{available_action_refs:ids.map(d=>'ACTION'+d),observation_ref:'here'}});
function panels(withExample=true,mask=[0,0,1,0,3,1,1,0,1]){
 const rows=matrix();
 for(const x of withExample?[8,28]:[28]){
  mask.forEach((v,i)=>{
   const u=i%3-1,d=Math.floor(i/3)-1;
   rows[20+d][x+u]=v;
   if(i!==4)paint(rows,x+5*u-1,19+5*d,3,x===8&&v===0?3:9);
  });
 }
 return rows;
}
test('a unique orientation is supported by the complete example',()=>{
 const r=panels(),m=neighbourhood(r,parts(r));
 assert.equal(m.orientation,0);assert.equal(m.examples,1);
 assert.equal(m.positive,0);assert.equal(m.negative,1);
 assert.equal(m.edits.length,4);
 assert.deepEqual(m.edits[0].point,[23,15]);
});
test('a symmetric demonstration does not settle competing orientations',()=>{
 const r=panels(true,[1,0,1,0,3,0,1,0,1]);
 assert.equal(neighbourhood(r,parts(r)),undefined);
});
test('credit is required for reuse and fresh policy does not import the convention',()=>{
 for(const mode of ['credit','uncredited','fresh']){
  const c=new Competition();c.fresh=mode==='fresh';
  assert(c.propose(board(panels())));
  if(mode!=='uncredited')c.credit();
  c.boundary();
  const n=c.propose(board(panels(false)));
  assert.equal(!!n,mode==='credit');
  if(n)assert(n.induction.competition.prior);
 }
});
test('unrelated changes do not validate the current edit',()=>{
 const c=new Competition(),r=panels(),p=c.propose(board(r)),next=structuredClone(r);
 next[1][1]=7;
 assert.equal(p.test(board(next)),false);
 assert.equal(c.propose(board(next)),undefined);
});
test('palette relabelling preserves the first selected point',()=>{
 const r=panels(),p=new Competition().propose(board(r));
 const other=new Competition().propose(board(r.map(l=>l.map(v=>(v*3+1)%16))));
 assert.deepEqual(other.command,p.command);
 assert.notEqual(other.induction.competition.expected,p.induction.competition.expected);
});
const line=()=>({walk:new Set([0,1,3,4]),fluid:new Set([2]),pads:[],gates:[],boxes:[1],from:0,
 goal:4,delta:[-10,10,-1,1],xy:k=>[k*3,0]});
test('a bridge can explain a path that fixed obstacles cannot explain',()=>{
 assert.equal(transport(line(),5,true),undefined);
 assert.deepEqual(transport(line(),4),[4,4,4,4]);
 assert.equal(transport(line(),3),undefined);
});
test('material used to bridge a gap cannot also cover a switch',()=>{
 const m=line();m.pads=[3];m.gates=[4];
 assert.equal(transport(m,20),undefined);
});
test('a chain displaces together and a blocked end prevents the move',()=>{
 const m=line();m.walk.add(2);m.boxes=[1,2];m.goal=2;
 assert.deepEqual(transport(m,3),[4,4]);
 m.walk.delete(4);
 assert.equal(transport(m,10),undefined);
});
test('a featureless or unsupported observation cannot trigger a role',()=>{
 const r=matrix();
 assert.deepEqual(lattices(r),[]);
 assert.equal(rendezvous(r,parts(r)),undefined);
 assert.equal(new Competition().propose(board(r,[1,2,3,4,6])),undefined);
});

function crossing(){
 const rows=matrix();
 for(const [x,y,ink] of [[6,9,4],[6,17,4],[6,25,4],[6,33,4],[39,17,12]]){
  paint(rows,x,y,3,ink);
  for(let j=0;j<3;j++)rows[y+3][x+j]=ink;
  for(let j=1;j<=2;j++){
   rows[y+j][x+1]=5;
   rows[y+j][x+(x<10?2:0)]=5;
  }
 }
 for(const [u,v] of [[0,1],[1,0],[1,1],[1,2],[2,1]])rows[17+v][10+u]=6;
 for(const u of [0,3])for(const v of [0,3])rows[29+v][22+u]=9;
 return rows;
}
test('time and distance constrain which outline can intercept the moving mark',()=>{
 const r=crossing();
 const a=rendezvous(r,parts(r));
 assert.deepEqual(a.from,[22,29]);
 assert.deepEqual(a.goal,[38,17]);
 assert.deepEqual(a.route,[4,4,4,1,1,1,4]);
 const c=new Competition();
 const p=c.propose(board(r,[1,2,3,4]));
 assert.equal(p.induction.competition.probe,false);
 assert.deepEqual(p.induction.competition.drift,p.induction.competition.alternate);
 assert.equal(p.test(board(r,[1,2,3,4])),false);
});
test('a second equally credible outline prevents a commitment',()=>{
 const r=crossing();
 for(const u of [0,3])for(const v of [0,3])r[5+v][22+u]=7;
 assert.equal(rendezvous(r,parts(r)),undefined);
});
