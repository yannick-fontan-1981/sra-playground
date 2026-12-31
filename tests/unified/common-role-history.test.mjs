import assert from 'node:assert/strict';
import {test} from 'node:test';
import {roleHistory} from '../../src/gsa/knowledge/common/role-history.mjs';
import {detached} from '../../scripts/unified/detached-model.mjs';

const cells=[[1,1],[3,1],[3,5],[5,1]].map(([x,y],i)=>({
  p:[x,y],source:[x*3,y*3],pattern:'3x3/'+(i%3)+','+Math.floor(i/3)+'=1',base:8,inks:[i+1]
}));
const scene={frames:[{places:{cells}}]};
const from=cells[0].source,to=cells[2].source,points=cells.map(c=>({p:c.source}));
const command={d:6,p:to},cost={available:32,assess:()=>true};
const forecasts=[{change:'arrival',target:2,from,to}];
const fields=[0,1].map(start=>({points,start,goals:[2,3],condition:{shape:[2,4]}}));
const returned={credit:false,reads:[{relation:'contact',status:'confirmed',at:2,retained:1}]};
function expose(k){
  const p=k.before({scene},command,forecasts,cost);
  assert.deepEqual(p.motion.shape,[2,4]);
  k.after(p,returned);
  k.after(p,{credit:true,reads:[]});
}
function ready(settings={}){
  const k=roleHistory(settings);
  for(let i=0;i<2;i++){k.reset();expose(k)}
  k.reset();
  return k;
}

test('displacement and credit are independent and require prior projection',()=>{
  const k=roleHistory();
  k.reset();
  assert.equal(k.before({scene},command,[],cost),undefined);
  assert.equal(k.before({scene},{d:6,p:from},forecasts,cost),undefined);
  assert.equal(k.before({scene},command,forecasts,{available:0}),undefined);
  const p=k.before({scene},command,forecasts,cost);
  k.after(p,{credit:true,reads:[]});
  assert.equal(k.facts().bearers.length,0);
  k.after(p,{...returned,reads:[{...returned.reads[0],retained:0}]});
  assert.equal(k.facts().bearers.length,0);
  k.after(p,returned);
  assert.equal(k.facts().bearers.length,1);
  assert.equal(k.facts().receivers[0].samples.length,1);
});
test('undo, duplicated access and reset cannot manufacture independent evidence',()=>{
  const k=roleHistory({mode:'both'});
  k.reset();expose(k);
  k.reset({host:'undo'});expose(k);
  k.reset({host:'reset'});expose(k);
  assert.equal(k.consult(scene,fields,cost),undefined);
  assert.deepEqual(k.query().offered,[]);
  const old=k.facts();
  assert.equal(k.consult(scene,fields,cost),undefined);
  assert.deepEqual(k.facts(),old);
  assert.deepEqual(k.release(),[]);
  assert.deepEqual(ready({mode:'forget'}).facts().bearers,[]);
});
test('two independent constraints combine and remain withdrawable',()=>{
  for(const opts of [{},{direct:true},{flat:true}]){
    const k=ready({mode:'both',...opts});
    const narrowed=k.consult(scene,fields,cost);
    assert.equal(narrowed.length,1);
    assert.equal(narrowed[0].start,0);
    assert.deepEqual(narrowed[0].goals,[2]);
    assert.deepEqual(k.query().offered,['bearer','receiver']);
    assert.deepEqual(k.release().map(t=>t.pattern),[cells[2].pattern]);
    assert.deepEqual(Object.keys(k.release()[0]).sort(),['base','inks','pattern']);
    k.prepare();assert.deepEqual(k.release(),[]);
    assert.equal(k.consult(scene,narrowed,cost),undefined);
    assert(!k.query());
  }
  assert.deepEqual(ready({mode:'bearer'}).consult(scene,fields,cost).map(t=>t.goals),[[2,3]]);
  assert.deepEqual(ready({mode:'receiver'}).consult(scene,fields,cost).map(t=>t.goals),[[2],[2]]);
  const held=ready();
  assert.equal(held.consult(scene,fields,cost),undefined);
  assert.equal(held.query().offered.length,2);
  assert.deepEqual(held.query().admitted,[]);
});
test('opposite signatures and separate layouts are not merged into a movement law',()=>{
  const k=ready({mode:'both'});
  const separate={frames:cells.map(c=>({places:{cells:[c]}}))};
  assert.equal(k.before({scene:separate},command,forecasts,cost).motion,null);
  const bad={frames:[{places:{cells:cells.map(c=>({...c,base:1}))}}]};
  k.after(k.before({scene:bad},command,forecasts,cost),{credit:true,reads:[]});
  k.consult(scene,fields,cost);
  assert.deepEqual(k.query().offered,['bearer']);
  assert.deepEqual(k.release(),[]);
});
test('native episode has no foreign memory entry, proposed plan or historical vote',async()=>{
  const {createCommon,receipt}=await detached('episode');
  assert.throws(()=>createCommon({packet:{}}));
  assert.throws(()=>createCommon({resources:{}}));
  assert.throws(()=>createCommon({roles:{mode:'reveal'}}));
  assert(!Object.keys(receipt).some(t=>/inventory-reader|protect-schedule|possibility-family|supplied|coexistence/.test(t)));
  assert.deepEqual(createCommon().retention(),{bearers:[],receivers:[],threshold:2});
});
