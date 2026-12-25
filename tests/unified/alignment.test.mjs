import test from 'node:test';
import assert from 'node:assert/strict';
import {scan,representation} from '../../src/gsa/factors/scene.mjs';
import {episode} from '../../src/gsa/factors/effects.mjs';
import {outlook,Recurrence,LocalEvidence} from '../../src/gsa/factors/recurrence.mjs';
import {anchors,projections,register,retained,bindRegistration} from '../../src/gsa/factors/alignment.mjs';
import {recovered} from '../../scripts/unified/teach-alignment.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';

const command={d:6,p:[2,15]};
function scene(x,goal=[11,12],extra=undefined){
  const rows=Array.from({length:20},()=>Array(20).fill(0));
  rows[5][x]=3;
  rows[goal[1]][goal[0]]=3;
  rows[15][2]=rows[15][8]=7;
  if(extra)extra(rows);
  return scan(rows);
}
const transpose=s=>scan(s.rows[0].map((_,i)=>s.rows.map(row=>row[i])));
const x=scene(3),y=scene(5);
const h=outlook(x,y,command,[6]);
const propose=(s=y,history=h,capacity=6,options={})=>{
  const plans=[];
  register(s,history,plans,[6],capacity,episode(),options);
  return plans;
};
test('a stationary cue can constrain a single variable under transposition',()=>{
  const [p]=propose();
  assert.equal(p.registration.n,3);
  assert.deepEqual(p.registration.projection,[7,5]);
  assert.deepEqual(p.registration.end,[11,5]);
  assert.deepEqual(p.registration.witness,[11,12]);
  assert.equal(p.route.length,3);
  assert.deepEqual(propose(y,h,2),[]);
  const t=transpose(y);
  const g=outlook(transpose(x),t,{d:6,p:[15,2]},[6]);
  const [q]=propose(t,g);
  assert.deepEqual(q.registration.end,[5,11]);
  assert.deepEqual(q.registration.axis,[0,2]);
  assert.deepEqual(q.route,[[15,2],[15,2],[15,2]]);
});
test('nonintegral or inconsistent constraints cannot produce a path',()=>{
  assert(!projections(y,h).some(t=>!Number.isInteger(t.left)));
  const s=scene(5,[10,12]),prev=scene(3,[10,12]);
  assert.deepEqual(propose(s,outlook(prev,s,command,[6])),[]);
  const z=scene(5,[11,12],a=>{a[5][5]=0;a[6][5]=3});
  assert.deepEqual(propose(z,outlook(x,z,command,[6])),[]);
});
test('an unhelpful motion can license a falsifiable opposite control trial',()=>{
  const v=outlook(y,x,command,[6]);
  const [p]=propose(x,v);
  assert(p.registration.inverse);
  assert.deepEqual(p.command,{d:6,p:[8,15]});
  assert.deepEqual(p.registration.axis,[2,0]);
  assert.deepEqual(propose(x,v,6,{noCounterpart:true}),[]);
});
test('a composite cue remains distinct from its separate parts',()=>{
  const s=scene(3,[11,8],a=>{a[9][10]=3;a[9][12]=3;a[10][11]=3});
  const marks=anchors(s,new Set());
  assert(marks.some(t=>t.parts.length===4&&t.surround&&t.hollow&&t.p[0]===11&&t.p[1]===9));
  assert.equal(marks.filter(t=>t.material===3&&t.parts.length===1).length,5);
});
test('new occupation can be visible when the original exact shape disappears',()=>{
  const a=scene(7),b=scene(9),c=scene(11,[11,12],r=>{r[6][11]=3});
  const [p]=propose(b,outlook(a,b,command,[6]));
  const e=episode(),g=representation(b,'b',1);
  let measure;
  bindRegistration(p,b,g,(_r,_t,_expect,_alt,fn)=>measure=fn);
  assert.equal(measure(c),true);
  assert.equal(measure(b),false);
  assert.equal(retained(e,p,b,b),undefined);
  assert.deepEqual(retained(e,p,b,c).confirmed,[11,5]);
  assert.equal(retained(episode(),p,c,c),undefined);
  assert.equal(retained(e,p,b,null),undefined);
  assert(g.models.length);
});
test('a terminal substitution is timed but not evidence of the last footprint',()=>{
  const q=projections(y,h).find(t=>t.left===3);
  const step=s=>({d:6,xy:[2,15],frame:s.rows.flat().join(''),w:20,h:20});
  const events=[step(x),step(y),step(scene(7)),{...step(scene(9)),credit:true}];
  assert.equal(recovered(q,events,1),'credit');
  events[2].credit=true;
  assert.equal(recovered(q,events,1),'premature');
  events[2].credit=false;
  events[1].frame=step(scene(7)).frame;
  assert.equal(recovered(q,events,1),'ambiguous');
});
test('local observations revise a belief prospectively and never certify the choice of a teacher',()=>{
  const l=new LocalEvidence();
  const prior=l.forecast('moved',.15,y,command);
  l.resolve(prior,true,'first');
  assert.equal(prior.value,.15);
  assert.throws(()=>l.resolve(prior,false,'again'));
  const next=l.forecast('moved',.15,y,command);
  assert.equal(next.value,.575);
  assert.equal(next.ref,'first');
  assert.equal(l.forecast('moved',.15,y,{d:6,p:[8,15]}).value,.15);
  l.resolve(next,null,'unobserved');
  assert.deepEqual(l.forecast('moved',.15,y,command),next);
  const t={belief:.85,yes:8,no:1},estimator=new Recurrence({response:t,preserved:t,preferred:t});
  estimator.observe(x,command,y,[6]);
  const asked=[];
  estimator.bind(command,k=>asked.push(k));
  assert.deepEqual(asked,['repeatResponse','repeatTranslation']);
  estimator.advanced(command);
  assert.equal(estimator.totals.credited,1);
  assert.equal(estimator.totals.preserved.checked,0);
  estimator.boundary();
  assert.equal(estimator.contribution(command),0);
  assert.equal(estimator.current,undefined);
  assert(configuration('factoredregistrationwithoutrecurrence').registration);
  assert(!configuration('factoredpersistence').registration);
});
