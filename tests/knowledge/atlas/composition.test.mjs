import assert from 'node:assert/strict';
import test from 'node:test';
import {compileAtlas,inventory,migrate} from '../../../src/gsa/knowledge/atlas/catalogue.mjs';
import {episode,readOnly} from '../../../src/gsa/knowledge/atlas/episode.mjs';
import {query} from '../../../src/gsa/knowledge/atlas/resolve.mjs';
import {equal,normalize} from '../../../src/gsa/knowledge/atlas/contracts.mjs';
import {readAtlas} from '../../../scripts/knowledge/atlas/files.mjs';

const book=compileAtlas();
function populate(object,fields,until=0){
  const add=Object.entries(fields).map(([term,value])=>({term,value,until,
    kind:term.startsWith('model.')?'assumption':'observation'}));
  const {issued}=object.revise({add});
  return Object.fromEntries(add.map(({term},i)=>[term,issued[i]]));
}
const scene={
  'team.origins':[[0,0],[0,1]],'team.heading':[1,0],'team.strides':[1,1],
  'team.holders':[[1,1]],'team.targets':[[1,0],[0,1]],'team.open':[1,1],
  'team.dependencies':[[1]],'model.shared':true,'model.stops':true,'inquiry.affordable':false
};
const goal='inquiry.opportunity';
const project='team.projected';
const outcome=(e,q,settings)=>e.ask(q,settings).answers[0];

test('all declared questions and review pivots are indexed, including every simple invocation',async()=>{
  const {probes}=await readAtlas();
  assert.equal(book.size,900);
  const checked=new Set();
  for(const f of book.rules){
    const description=book.explain(f.id);
    assert.equal(book.find('question',f.question)[0],f);
    assert(book.find('effect',f.output).includes(f));
    assert(book.find('review',description.revision.term).includes(f));
    for(const k of f.inputs)assert(book.find('condition',k).includes(f));
    assert.equal(description.principle.operator,f.id);
    assert.equal(description.experiment.term,f.output);
    // Explicit fixture scope. There is no episode and no external command authority here.
    for(const row of probes.get(f.id)){
      if(row.at(-1)===null)continue;
      const values=new Map(f.inputs.map((k,i)=>[k,normalize(f.roles[i].type,row[i])]));
      f.guards.forEach(k=>values.set(k,true));
      const read=k=>values.has(k)?[{ticket:1,kind:'fixture',value:values.get(k)}]:[];
      const q=query(book,read,f.output,{strategy:'local'});
      assert.equal(q.answers[0].status,'found',f.id);
      assert(equal(q.answers[0].value,normalize(f.effect.type,row.at(-1))),f.id);
      checked.add(f.id);
    }
  }
  assert.equal(checked.size,book.size);
});

test('vocabulary rejects homonyms, ambiguous overloaded effects and accidental authority',()=>{
  assert.notEqual(book.keyFor('world.contact.tipping','positions'),book.keyFor('world.motion.bounceTrace'));
  assert.notEqual(book.keyFor('world.pattern.infix'),book.keyFor('world.contact.jam','positions'));
  assert.notEqual(book.keyFor('world.rewrite.automaton'),book.keyFor('reasoning.learning.latent'));
  assert.throws(()=>book.properties('level'));
  assert.throws(()=>book.keyFor('world.control.shield','code'));
  assert.throws(()=>episode(book,{rights:{...readOnly,propose:true}}));
  assert.throws(()=>episode(book,{rights:{...readOnly,act:true}}));
  assert.throws(()=>episode(book,{rights:{...readOnly,private:true}}));
  const e=episode(book);
  assert.throws(()=>e.ask({term:project,game:'secret'}));
  assert.throws(()=>e.ask(project,{future:true}));
  assert.throws(()=>e.revise({add:[{term:'team.heading',value:[1,0]},{term:'rights.propose',value:true}]}));
  assert.equal(e.status().observed,0);
  assert.throws(()=>e.revise({add:[{term:'model.shared',value:true}]}));
  assert.throws(()=>e.revise({add:[{term:'team.heading',value:[1,0],at:100}]}));
  const denied=episode(book,{rights:{...readOnly,predict:false}});
  assert.throws(()=>denied.ask(project));
  assert.deepEqual(outcome(denied,'rights.stages').value,[1,0,0,0]);
});

test('declarations cannot replace an operator, bypass model assumptions or inject unknown code',()=>{
  const f=inventory.find(x=>x.id==='world.control.shield');
  assert.deepEqual(migrate({id:f.id,version:0}),f);
  for(const bad of [{...f,version:2},{...f,guards:[]},{...f,id:'unknown'},
    {...f,compute:()=>true},{...f,external:'answer'},{...f,guards:[...f.guards,'future']}])
    assert.throws(()=>compileAtlas([bad]));
  assert.throws(()=>compileAtlas([f,f]));
  const noShield=compileAtlas(inventory.filter(x=>x!==f));
  const e=episode(noShield,{fixed:true});populate(e,scene);
  assert.equal(outcome(e,project).status,'missing');
  assert.equal(outcome(e,'team.free').status,'found');
  const off=compileAtlas(inventory.map(x=>x===f?{...x,guards:[...x.guards,'rights.predict']}:x));
  assert.equal(off.find('guards','rights.predict')[0].id,f.id);
});

test('one inquiry composes physical projection, reasoning and passive opportunity with a common proof',()=>{
  const e=episode(book,{fixed:true});
  populate(e,scene);
  const goals=['team.retention',goal,'team.arrivals'];
  const q=e.ask(goals),s=e.ask(goals,{strategy:'scan'});
  assert.deepEqual(q.answers.map(x=>x.value),[[1],1,[1,1]]);
  assert.deepEqual(q.answers,s.answers);assert.deepEqual(q.proof,s.proof);
  assert(q.cost.considered<s.cost.considered);
  assert.deepEqual([q.cost.actions,q.cost.applications],[0,8]);
  assert(q.cost.shared>0);
  assert.equal(q.calls.filter(x=>x.id==='world.control.followers').length,1);
  assert.equal(outcome(e,goal,{limit:4}).status,'budget');
  assert.equal(outcome(e,goal,{limit:5}).value,1);
  assert.equal(outcome(e,goal,{depth:1}).status,'budget');
  assert.equal(outcome(e,goal,{strategy:'local'}).status,'missing');
  assert.throws(()=>e.ask(goal,{limit:33}));
  assert.equal(e.ask(['team.free',project],{strategy:'local'}).answers[1].status,'missing');
  for(const id of ['world.control.followers','world.control.shield','reasoning.projection.branch','mobilization.inquiry.contact','mobilization.inquiry.offer'])
    assert.equal(outcome(e,goal,{withdraw:[id]}).status,'missing',id);
  assert.equal(outcome(e,goal,{withdraw:['world.goal.binding']}).value,1);
  const idle=episode(book);populate(idle,{...scene,'inquiry.affordable':true});
  assert.equal(outcome(idle,goal).value,-1);
});

test('a failed prediction opens the declared review, while the ground truth stays outside the prior proof',()=>{
  const e=episode(book,{fixed:true});populate(e,scene);
  const frozen=e.predict(project);
  assert.deepEqual(frozen.answers[0].value,[[1,0],[0,1]]);
  assert.throws(()=>{frozen.answers[0].value[0][0]=4});
  assert.throws(()=>e.ask(project));
  assert.throws(()=>e.revise({advance:true}));
  assert.throws(()=>e.judge([{term:'team.free',value:[]}]));
  const j=e.judge([{term:project,value:[[1,0],[1,1]]}]);
  assert.equal(j.report[0].verdict,'refuted');
  assert.deepEqual(j.reopen,['team.holders']);
  assert.deepEqual(j.prediction.answers[0].value,[[1,0],[0,1]]);
  assert.equal(outcome(e,project).status,'missing');
  assert.throws(()=>e.predict(project));
  const f=episode(book,{fixed:true});populate(f,scene);f.predict(project);
  assert.equal(f.judge([]).report[0].verdict,'unmeasured');
});

test('revisions keep independent support, scope conflicts and reopen only affected goals',()=>{
  const e=episode(book,{fixed:true});
  const initial=populate(e,scene);
  const also=populate(e,{'team.holders':scene['team.holders']});
  const a=e.watch(project),b=e.watch('team.free');
  const x=e.revise({retract:[initial['team.holders']]});
  assert.deepEqual(x.preserved,[b.id]);assert.deepEqual(x.revised[0].changed,[]);
  const conflict=e.revise({add:[{term:'team.holders',value:[]}]});
  assert.deepEqual(conflict.revised[0].reopened,[project]);
  assert.equal(outcome(e,project).status,'conflict');
  assert.equal(conflict.revised[0].id,a.id);
  const restored=e.revise({retract:conflict.issued});
  assert.equal(restored.revised[0].result.answers[0].status,'found');
  assert.deepEqual(e.revise({retract:[also['team.holders']]}).revised[0].reopened,[project]);
  const objection=e.revise({add:[{term:'team.holders',value:[],deny:true}]});
  assert.equal(outcome(e,'team.holders').status,'missing');
  assert.equal(outcome(e,{term:'team.holders',expected:[]}).status,'incompatible');
  assert.equal(e.release(a.id),true);
  assert.equal(e.revise({retract:objection.issued}).revised.length,0);
});

test('zero, false, refusal, no match, and no measurement remain distinct',()=>{
  const e=episode(book,{fixed:true});populate(e,{...scene,'team.holders':[]});
  assert.equal(outcome(e,goal).value,0);
  assert.deepEqual(outcome(e,'inquiry.divergent').value,[]);
  assert.equal(outcome(e,'rights.act').value,false);
  assert.equal(outcome(e,{term:'rights.act',expected:true}).status,'incompatible');
  const x=episode(book);populate(x,{...scene,'model.shared':false});
  assert.equal(outcome(x,project).status,'incompatible');
  assert.equal(outcome(x,'kinematics.origin').status,'missing');
  const z=episode(book);populate(z,{...scene,'team.strides':[1]});
  assert.equal(outcome(z,project).status,'inapplicable');
});

test('competing physical models with a path cycle need an independent premise',()=>{
  const e=episode(book);
  populate(e,{'kinematics.origin':[0,0],'model.straight':true,'model.impulse':false,'model.turns':false});
  const cycle=e.ask('kinematics.path');
  assert(cycle.cost.cycles>0);assert.notEqual(cycle.answers[0].status,'found');
  e.reset();
  const v=populate(e,{'kinematics.origin':[0,0],'model.straight':true,'model.impulse':true,
    'model.turns':true,'kinematics.duration':2,'kinematics.velocity':[1,0],
    'kinematics.heading':[1,0],'world.motion.acceleration#impulse':[0,0],
    'world.motion.turns#commands':[0,0]});
  const q=e.ask('kinematics.displacement');
  assert.deepEqual(q.answers[0].value,[2,0]);
  assert.equal(q.proof[q.answers[0].index].alternatives[0].supports.length,2);
  e.revise({retract:[v['world.motion.turns#commands']],add:[{term:'world.motion.turns#commands',value:[1,0]}]});
  assert.equal(outcome(e,'kinematics.displacement').status,'conflict');
  assert.equal(outcome(e,'kinematics.path').status,'conflict');
  assert.deepEqual(outcome(e,'kinematics.path',{withdraw:['world.motion.turns']}).value,[[0,0],[1,0],[2,0]]);
});

test('simulation, expiry, visual reset and cross-episode tickets are isolated',()=>{
  const e=episode(book,{fixed:true});const v=populate(e,scene,1);
  const {child,translate}=e.branch();
  const h=v['team.holders'];
  assert.throws(()=>child.revise({retract:[h]}));
  child.revise({retract:[translate(h)],add:[{term:'team.holders',value:[],kind:'simulation'}]});
  assert.equal(outcome(child,goal).value,0);
  assert.equal(outcome(e,goal).value,1);
  assert.throws(()=>child.predict(project));
  e.revise({advance:true});assert.equal(outcome(e,project).status,'found');
  e.revise({advance:true});assert.equal(outcome(e,project).status,'missing');
  populate(e,scene,3);e.reset();assert.equal(outcome(e,project).status,'missing');
  assert.throws(()=>e.revise({retract:[h]}));
});
test('probe-major and scenario-major matrices do not share a port, even on square examples',()=>{
  const e=episode(book);
  populate(e,{'inquiry.decisions':[0,0,1],'inquiry.panels':[[0,1],[0,0],[1,0]],
    'inquiry.pairs':[[0,2],[1,2]]});
  const k='mobilization.inquiry.decisionTree';
  assert.equal(outcome(e,k).status,'missing');
  assert.deepEqual(outcome(e,'mobilization.relevance.differentiate').value,[0]);
  populate(e,{'inquiry.probes':[[0,0,1],[1,0,0]]});
  assert.equal(outcome(e,k).value,1);
});
