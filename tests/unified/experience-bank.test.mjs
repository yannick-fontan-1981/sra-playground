import assert from 'node:assert/strict';
import test from 'node:test';
import { eligible,project,samples } from '../../scripts/unified/experience-bank.mjs';
import { bankKeys,preset,treatment } from '../../scripts/unified/restrict.mjs';
import { evidence,game,read } from '../../scripts/unified/harness.mjs';
import { meter } from '../../scripts/unified/meter.mjs';
import { reconstruct } from '../../scripts/unified/observations.mjs';

const evt=(n,x,y)=>({seq:n,step:[x,y],source:'p'+n,ref:'q'+n,
  rear:[9,8],middle:[9+x,8+y],front:[9+x+x,8+y+y],prediction:'advance-together',result:'advance-together'});
const t=(code,finished,events)=>({code,finished,fold:game.get(code).fold,accepted:events.length,events});
const key=bankKeys.episodes;
const frame=read(evidence+'U56-separation.json').summaries[0];
const [a,b]=Object.values(Object.groupBy(frame.train,c=>game.get(c).fold)).find(v=>v.length>=2);
const z=frame.test[0];
const donors=[t(z,true,[evt(1,1,0)]),t(a,false,[evt(7,-1,0),evt(8,0,1)]),t(b,true,[evt(3,0,-1)])];

test('an eligible cross-source pair is chosen without needing either donor or recipient to win',()=>{
  const examples=eligible(frame,donors);
  assert.deepEqual(examples.map(x=>x.code),[a,a,b]);
  assert.deepEqual(samples('minimalpair',examples).map(x=>x.code),[a,b]);
  assert.deepEqual(samples('unfinishedonly',examples).map(x=>x.code),[a,a]);
  assert.deepEqual(samples('minimalpair',examples.slice(1)),[]);
  assert.throws(()=>eligible({...frame,folds:[...frame.folds,game.get(z).fold]},donors));
  assert.throws(()=>eligible(frame,[...donors,donors[1]]));
  assert.throws(()=>eligible(frame,[{...donors[0],fold:game.get(a).fold}]));
});
test('discard identity, prevent repeated evidence from inventing an axis and isolate polarity',()=>{
  const examples=eligible(frame,donors);
  const full={[key]:[{kind:'contact',body:1,end:1},{kind:'pair',carrier:'actor'},
    {kind:'contact',body:-1,end:1}],other:1};
  const blank={[key]:[],other:0};
  const arm=name=>{
    assert.equal(treatment('counted-'+name+'-recording'),name);
    assert.equal(preset('counted-'+name+'-recording'),'counted-recording');
    return project(name,examples,blank,full).tables;
  };
  const factual=arm('firsthand'),reversed=arm('reversed');
  assert.deepEqual(factual[key].map(t=>t.body),[-1,64,-64]);
  assert.deepEqual(reversed[key].map(t=>t.body),[1,-64,64]);
  assert(factual[key].every(t=>t.actor===0&&t.end===t.body&&t.dest===2*t.body));
  assert(reversed[key].every(t=>t.actor===0&&t.end===-t.body&&!t.dest));
  assert.deepEqual(arm('replicatedx')[key].map(t=>t.end),[-1,-1]);
  assert.deepEqual(arm('minimalpair')[key].map(t=>t.end),[-1,-64]);
  assert.deepEqual(arm('refitted')[key].map(t=>t.ticket),[0,1,2,3,4]);
  assert.deepEqual(arm('renewed'),{...factual,other:1});
  assert.equal(factual.other,0);
  assert(factual[key].every(x=>Object.keys(x).every(k=>
    ['group','ticket','from','to','kind','actor','end','body','dest'].includes(k))));
  assert.equal(blank[key].length,0);
  assert.equal(full[key].length,3);
});
test('the observer freezes the actual analogical binding before the public return',()=>{
  const log=meter();
  const analogy={receipt:'before/4>after/4',values:{body:'item'},distance:1};
  log.event('pilot',{ticket:'turn',source:'a',strategy:'analog-push-test',analogy});
  analogy.values.body='other';
  log.event('result',{ticket:'turn',outcome:'refuted',after:'b'});
  const d=log.close().decisions[0];
  assert.equal(d.analogy.receipt,'before/4>after/4');
  assert.equal(d.analogy.values.body,'item');
  assert.equal(d.outcome,'refuted');
});
test('the audit binds each episode to its forecast, action, order and return',()=>{
  const {source,ref,seq,result,...q}=evt(1,0,1);
  const d={exchange:{seq,source,command:'ACTION2',expectations:{world:{episode:q}}},
    receipt:{seq,after:ref,subscribers:{world:{episode:{record:0,result}}}}};
  const row={steps:[{changed:true}],decisions:[d]};
  assert.deepEqual(reconstruct(row),[evt(1,0,1)]);
  d.exchange.command='ACTION1';
  assert.throws(()=>reconstruct(row));
  d.exchange.command='ACTION2';
  d.receipt.credit=true;
  assert.throws(()=>reconstruct(row));
  d.receipt.credit=false;
  row.steps[0].changed=false;
  assert.throws(()=>reconstruct(row));
  d.receipt.subscribers.world.episode=null;
  assert.throws(()=>reconstruct(row));
});
