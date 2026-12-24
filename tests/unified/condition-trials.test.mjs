import test from 'node:test';
import assert from 'node:assert/strict';
import { gridPermanence } from '../../src/sic/algebra/grid-permanence.ts';
import { digest } from '../../scripts/unified/harness.mjs';
import { extract } from '../../scripts/unified/condition-trials.mjs';

function observations(sign,verdict){
  const frame=Array.from({length:5},()=>Array(6).fill(1));
  const image=digest(frame).slice(0,16);
  const at=i=>'step/'+i+':frame:'+image;
  const event=i=>({
    exchange:{source:at(i),command:'ACTION1',expectations:{world:{tracks:gridPermanence().begin(frame).size,tests:[],
      investigation:{programs:[['p','C11',['répéter','t'],['réponseLiée','p','t']]]}}}},
    receipt:{after:at(i+1),subscribers:{world:{investigation:{C11:verdict}}}},
  });
  const proof=(i,c)=>({kind:'justify',id:'proof/'+i,claim:c,
    source:{before:at(i),ref:at(i+1),kind:'displacement',action:'ACTION1'}});
  const r={code:'fixture',unified:{decisions:[event(1),event(2)],knowledge:{journal:[
    {kind:'define',id:'p',body:{scope:'s',subject:['expect','C11','alone','key','change'],
      relation:'predicts-indicator',object:'réponseLiée',when:{probe:'répéter'},alternative:'clock'}},
    {kind:'define',id:'a',body:{scope:'s',subject:'missing',relation:'moves-by',object:[1,0],when:{input:1}}},
    proof(1,'a'),proof(2,sign?'a':'against/a')]}}};
  return {r,frames:[frame,frame]};
}

test('no terminal or hidden movement can create a pre-action condition',()=>{
  const {r,frames}=observations(true,true);
  assert.deepEqual(extract(r,frames,{events:[]}).observations,[]);
  r.unified.decisions[1].receipt.credit=true;
  assert.throws(()=>extract(r,frames,{events:[]}));
});

test('the future motion sign and the visual verdict cannot change the premise of a trial',()=>{
  const prepare=sign=>{
    const {r,frames}=observations(sign,!sign);
    const view=Array.from({length:16},()=>Array(16).fill(0));
    for(const y of [4,5,6])for(const x of [6,7,8])view[y][x]=2;
    const targets=gridPermanence().begin(view);
    assert(targets.size);
    const replace=t=>JSON.parse(JSON.stringify(t).replaceAll(digest(frames[0]).slice(0,16),digest(view).slice(0,16)));
    const s=replace(r);
    for(const d of s.unified.decisions)d.exchange.expectations.world.tracks=targets.size;
    s.unified.knowledge.journal[1].body.subject=[...targets.keys()][0];
    const o=extract(s,[view,view],{events:[]}).observations;
    assert.equal(o.length,1);
    assert.equal(o[0].basis.at,2);
    assert.equal(o[0].return.match,sign);
    return o[0].basis;
  };
  assert.deepEqual(prepare(true),prepare(false));
});
