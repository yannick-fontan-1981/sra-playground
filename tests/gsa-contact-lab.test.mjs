import test from 'node:test';
import assert from 'node:assert/strict';
import {ContactLab,scenes,initial,consequence,experiment,plan} from '../src/gsa/contact-lab.mjs';

// Procedural rooms. The renderer has no dependency on the native engines.
function room({dx=1,dy=2,palette=[4,3,6,13,5,11],actor=[2,2],boxes=[[1,2]],goal=[6,2]}={}){
 const [border,floor,ink,box,hole,exit]=palette;
 const rows=Array.from({length:22},()=>Array(31).fill(border));
 const put=([x,y],a)=>{
  for(let i=0;i<9;i++)rows[dy+3*y+Math.floor(i/3)][dx+3*x+i%3]=a[i];
 };
 for(let j=1;j<=4;j++)for(let i=1;i<=7;i++)put([i,j],Array(9).fill(floor));
 const ring=(c,mid)=>Array(9).fill(c).fill(mid,4,5);
 put(goal,ring(exit,floor));
 for(const b of boxes)put(b,ring(box,hole));
 put(actor,[floor,ink,floor,ink,ink,ink,floor,floor,floor]);
 return {rows,put};
}
const laws=['pull','push','sight'];
test('A separating command changes its predictions with the positions, pitch phase and palette',()=>{
 for(const [o,d] of [[{},4],[{dx:2,dy:0,actor:[4,3],boxes:[[4,4]],goal:[4,1],palette:[9,10,4,7,0,13]},1]]){
  const [m]=scenes(room(o).rows),s=initial(m);
  const travel=consequence(m,s,'pull',d);
  assert.deepEqual(travel.b,[s.p]);
  assert.deepEqual(consequence(m,s,'push',d).b,s.b);
  const probe=experiment(m,s,laws,3);
  assert.ok(probe?.length);
  const outcomes=laws.map(l=>JSON.stringify(consequence(m,s,l,probe[0])));
  assert.ok(new Set(outcomes).size>1);
  const route=plan(m,s,'pull',7);
  assert.equal(route.reduce((v,k)=>consequence(m,v,'pull',k),s).p,m.goal);
  assert.equal(plan(m,s,'pull',route.length-1),undefined);
 }
});
test('An ambiguous mover and a missing directional action both force abstention',()=>{
 const {rows,put}=room();
 put([5,2],[3,6,3,6,6,6,3,3,3]);
 assert.equal(scenes(rows).length,0);
 const lab=new ContactLab();lab.boundary();
 assert.equal(lab.propose({rows:room().rows,o:{available_action_refs:['ACTION1']}}),undefined);
});
test('A line of sight stops at a wall and a closed circuit is inert until weighted',()=>{
 const [m]=scenes(room({actor:[4,2]}).rows),s=initial(m);
 assert.equal(consequence(m,s,'sight',3).p,s.b[0]);
 m.walk.delete(s.p-3);
 assert.equal(consequence(m,s,'sight',3).p,s.p);
 m.circuits.push({marks:[s.p-3],mouths:[s.p+3],open:false});
 assert.equal(consequence(m,s,'pull',4).p,s.p);
 assert.equal(consequence(m,{...s,b:[s.p-3]},'pull',4).p,s.p+3);
});
test('Unexpected public positions invalidate the chosen law and prevent the suffix from running',()=>{
 const make=(o,i)=>{
  const {rows,put}=room(o);
  put([6,4],[3,7,3,7,0,7,3,7,3]);
  return {rows,o:{available_action_refs:[1,2,3,4].map(x=>'ACTION'+x),observation_ref:String(i)},left:12};
 };
 const lab=new ContactLab();lab.boundary();
 const p=lab.propose(make({},0));
 assert.equal(p.induction.revision.options.length,3);
 const next=make({actor:[5,3]},1);
 assert.equal(p.test(next),false);
 assert.equal(lab.propose(next),undefined);
});
