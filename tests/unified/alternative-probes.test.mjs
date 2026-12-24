import test from 'node:test';
import assert from 'node:assert/strict';
import {EffectInquiry} from '../../src/gsa/conditional-effect.mjs';
import {poseQuestions,proposeExperiments,projectContexts,discrimination,consensus} from '../../src/gsa/alternative-probes.mjs';
import {localMenu,sample} from '../../scripts/unified/plan-probes.mjs';
import {rotate} from '../../scripts/unified/situated-study.mjs';
import {intervention} from '../../src/gsa/intervention-relations.mjs';

const bar={track:'actor',scope:'s',command:'ACTION2',vector:[1,0],at:1,tally:[2,1],
  last:true,claim:'which',origin:'previous',proof:'returned'};
const view={at:5,frame:[[1,1,1,1,1],[1,3,2,1,1],[1,1,1,1,1]],source:'now',shape:'public',
  previous:'change',chosen:'ACTION1',allowed:['ACTION1','ACTION2'],left:new Map([['actor',[1,1,1,1]]])};

test('an alternative is grounded by a movement already observed and a fresh coherence program',()=>{
  const queries=poseQuestions('now',bar,'change');
  assert.deepEqual(queries.map(q=>q.schema.coherence),['C11','C24']);
  for(const q of queries){
    assert.equal(q.probe[1],bar.command);
    assert(q.evidence.every(t=>t.source==='now'&&t.terms.includes(bar.proof)));
    assert(q.alternative);
  }
  assert.throws(()=>poseQuestions('now',{...bar,proof:''},'change'));
  const trial=queries[0],inquiry=new EffectInquiry();
  const request=(at,x)=>({at,claim:trial.claim,schema:trial.schema,coherence:'C11',frame:'f'+at,
    track:'s/actor',law:['which',1,'returned'],facts:{'ahead/foreign':x}});
  for(const [at,v]of [[2,0],[3,1]]){
    inquiry.propose(request(at,v));
    inquiry.record({match:v===0,proof:'p'+at});
  }
  const before=structuredClone({...inquiry});
  const opts=proposeExperiments([inquiry],view,[bar]);
  assert.equal(opts.length,1);
  assert.equal(opts[0].predictions[0],false);
  assert.deepEqual({...inquiry},before);
  assert.deepEqual(proposeExperiments([inquiry],{...view,allowed:['ACTION1']},[bar]),[]);
  assert.deepEqual(proposeExperiments([inquiry],{...view,chosen:'ACTION2'},[bar]),[]);
  assert.throws(()=>proposeExperiments([inquiry],view,[{...bar,at:5}]));
  assert.equal(inquiry.propose(request(5,1)).expected,false);
  inquiry.record(null);
});

test('competing orientations are equivalent to rotating the whole rectangular public view',()=>{
  const reference=projectContexts(view.frame,view.left,bar);
  for(let n=0;n<4;n++){
    const [stimulus]=rotate([view],n);
    const a=intervention({},{...stimulus,command:bar.command,laws:[bar]});
    assert.deepEqual(reference[n],a.features);
  }
});

test('only current controls are testable and previews do not double-count equivalent queries',()=>{
  assert.deepEqual(localMenu([1,2,5,6],{directions:[2,3,4,1]}),[['ACTION1',2],['ACTION4',1]]);
  assert.equal(consensus([{expected:false},{expected:false}]),false);
  assert.equal(consensus([{expected:false},{expected:true}]),null);
  assert.equal(discrimination([null,null],false),null);
  const a=discrimination([false,true],false),b=discrimination([true,null],true);
  assert(a.divided&&a.entropy>b.entropy);
  const seen=new Set();
  const options=[{command:'x',interest:a},{command:'y',interest:b}];
  const group=sample(options,'v',[],seen);
  assert.equal(group.kind,'contrast');
  assert.equal(sample(options,'v',[],seen),undefined);
  assert.equal(sample(options,'w',[group],seen,{contrast:1}),undefined);
  assert.equal(sample([options[1]],'w',[],seen).kind,'agreement');
});
