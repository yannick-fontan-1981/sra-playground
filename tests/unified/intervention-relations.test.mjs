import assert from 'node:assert/strict';
import test from 'node:test';
import { intervention,priorLaws } from '../../src/gsa/intervention-relations.mjs';
import { CoherenceInvention } from '../../src/gsa/coherence-invention.mjs';
import { Knowledge } from '../../src/gsa/knowledge.mjs';

const track='mobile';
const scope='local';
function placement(dx,dy,ink,background=2){
  const frame=Array.from({length:8},()=>Array(8).fill(background));
  for(let j=0;j<2;j++)for(let i=0;i<2;i++){
    frame[j+3][i+3]=1;
    frame[j+3+dy][i+3+dx]=ink;
  }
  return {frame,left:new Map([[track,[3,3,4,4]]]),scope,command:'ACTION1'};
}
function movement(k){
  const claim=k.expect({scope,subject:track,relation:'moves-by',object:[0,2],
    when:{input:1},alternative:'blocked'});
  const proof=k.justify(claim,true,{kind:'displacement',ref:'observed'});
  return {claim,proof};
}

test('a learned motion projects a relative condition, never an absolute ink or direction',()=>{
  for(const [dx,dy]of [[0,2],[0,-2],[2,0],[-2,0]]){
    for(const [ink,background]of [[7,2],[5,7],[0,11]]){
      const laws=[{track,vector:[dx,dy],command:'ACTION1'}];
      const read=v=>intervention({actor:track},{...placement(dx,dy,v,background),laws}).features;
      assert.equal(read(ink)['ahead/foreign'],1);
      assert.equal(read(background)['ahead/foreign'],0);
      assert.equal(read(ink)['ahead/distinct'],1);
      assert.equal(read(ink)['ahead/outside'],0);
    }
  }
});
test('an absent, ambiguous or suspended displacement is not an observation of free space',()=>{
  const k=new Knowledge();
  const {claim,proof}=movement(k);
  const scene=placement(0,2,9);
  const laws=priorLaws(k,scope,scene.command);
  assert.equal(laws[0].claim,claim);
  const read=(options={})=>intervention({}, {...scene,laws,...options}).features;
  assert.equal(read()['ahead/foreign'],1);
  assert.deepEqual(read({command:'ACTION4'}),{});
  const left=new Map([...scene.left,['other',[0,0,1,1]]]);
  assert.equal(read({left,laws:[...laws,{...laws[0],track:'other'}]})['ahead/foreign'],undefined);
  const alternatives=[...laws,{...laws[0],vector:[0,-2]}];
  for(const sequence of [alternatives,alternatives.toReversed()]){
    const f=intervention({actor:track},{...scene,laws:sequence}).features;
    assert.equal(f['ahead/foreign'],undefined);
    assert.equal(f['ahead/outside'],0);
  }
  k.contest(proof);
  assert.deepEqual(priorLaws(k,scope,scene.command),[]);
  assert.deepEqual(read({left:new Map()}),{});
  k.restore(proof);
  assert.deepEqual(priorLaws(k,'other',scene.command),[]);
  assert.equal(read({laws:[{...laws[0],vector:[0,8]}]})['ahead/outside'],1);
  assert.equal(read({laws:[{...laws[0],vector:[0,8]}]})['ahead/distinct'],undefined);
});

test('a concept has two kinds of premise and loses its authority with either',()=>{
  const k=new Knowledge(),engine=new CoherenceInvention(k);
  const a=movement(k);
  const id=k.expect({scope,subject:['expect','C11','alone','key','change'],relation:'predicts-indicator',
    object:'réponseLiée',when:{probe:'répéter'},alternative:'spontaneous'});
  const view={actor:track,investigation:{programs:[[id,'C11',['répéter','a'],['réponseLiée','b','a']]]}};
  let serial=0;
  const offer=(ink,value)=>{
    const before='b'+(++serial),ref='r'+serial;
    const forecast=engine.issue(view,before,'shape'+serial,undefined,placement(0,2,ink));
    k.justify(id,value,{kind:'tested-indicator',coherence:'C11',ref,before});
    const result=engine.settle({C11:value},ref);
    return {forecast,result};
  };
  assert.equal(offer(2,true).result.created.length,0);
  const step=offer(9,false);
  const [q]=step.result.created;
  assert.equal(q.schema.coherence,'C11');
  assert.equal(q.claim,id);
  assert.deepEqual(q.links,[a.proof]);
  assert.equal(k.status(q.id).state,'open');
  const next=offer(4,false);
  assert.equal(next.forecast.tests[0].expected,false);
  assert.equal(k.status(q.id).state,'supported');
  k.contest(a.proof);
  assert.equal(k.status(q.id).state,'open');
  assert.equal(offer(2,true).forecast.tests.length,0);
});

test('touch descriptors do not contain the location, ink or global histogram',()=>{
  const view={analogy:{signature:{kind:'point',vector:[9,8,4,2,2,2,3,0,1,2,0,1]}}};
  const data=command=>intervention(view,{command});
  const a=data('ACTION6:2,4');
  assert.deepEqual(a,data('ACTION6:40,35'));
  assert(!('contact/palette' in a.features));
  assert.equal(a.features['contact/area'],3);
});
