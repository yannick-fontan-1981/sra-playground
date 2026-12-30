import test from 'node:test';
import assert from 'node:assert/strict';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {markedPlaces,Acquisition,newAlternatives} from '../../src/gsa/factors/instrument-discovery.mjs';

function scene({added=false,station=2,code=4,noise=false}={}){
  const rows=Array.from({length:24},(_,y)=>Array(28).fill(y<17?0:10));
  rows[10].fill(3,1,19);rows[11].fill(3,1,19);
  rows[11][8]=8;
  rows[11][station]=rows[10][station]=6;
  rows[11][20]=rows[10][20]=5;
  for(const y of [20,21])for(const x of [2,3,4,18,19,20])rows[y][x]=x<7?2:7;
  if(added)for(const y of [20,21])for(const x of [10,11,12])rows[y][x]=code;
  if(noise)rows[19][24]=3;
  return scan(rows);
}
function binding(s){
  return {field:s.label([0,0]),actor:s.inks.get(6)[0],goal:s.inks.get(5)[0],channels:2,
    signatures:[2,7].map(k=>({subject:s.inks.get(k)[0],role:String(s.inks.get(k)[0].point)}))};
}
test('a newly observed sibling input can be adopted when the visited cue is covered by the receiver',()=>{
  const s=scene(),a=binding(s),next=scene({station:8,added:true,noise:true});
  const trial=new Acquisition(),b=trial.after(s,next,a,binding(next),'8,10');
  assert.equal(a.signatures.length,2);assert.equal(b.signatures.length,3);
  const fresh=b.signatures.at(-1);assert.equal(fresh.subject.color,4);
  assert.equal(trial.counts.visits,1);assert.equal(trial.counts.measured,0);
  trial.measured(fresh.role,true);trial.measured(fresh.role,true);
  assert.equal(trial.counts.measured,1);assert.equal(trial.counts.subsequent,1);
  trial.boundary();assert(!trial.acquired.size&&!trial.visited.size);
});
test('changing one unrelated pixel or retaining a prior mark does not count as discovering an action',()=>{
  const s=scene({added:true}),a=binding(s),next=scene({station:8,added:true,noise:true});
  assert.equal(newAlternatives(s,next,a).length,0);
  const trial=new Acquisition();trial.focus='8,10';
  trial.after(s,next,a,binding(next),'8,10');
  assert.equal(trial.counts.unchanged,1);
  assert(!trial.focus);
});
test('only a conjectured visit can make the latent node reachable, with a budget left to test its purpose',()=>{
  const items=new Map();
  for(let i=0;i<8;i++)items.set(i+',0',{id:i+',0',p:[i,0],open:i!==3&&i!==6,samples:i===3?[4,7]:i===6?[0,9]:[2,2]});
  const field={items,start:'0,0',target:'7,0',stride:1};
  assert.deepEqual(markedPlaces(field,0,new Set()).map(x=>x.id),['3,0']);
  const a=new Acquisition(),choose=n=>a.choose(field,{field:{color:0}},[3,4,6],new Map(),new Set(),n);
  assert.equal(choose(3),undefined);assert.deepEqual(choose(4).steps,[4,4,4]);
  assert.equal(items.get('3,0').open,false);
  a.visited.add('3,0');assert.equal(choose(10),undefined);
});
