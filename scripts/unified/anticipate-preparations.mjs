// Two measured preparations, two possible subsequent commands. Outcomes
// are joined only after prediction. No label or branch order enters ranking.
import assert from 'node:assert/strict';
import {read,save,evidence,digest} from './harness.mjs';
import {teacherEvidence,outside,successes} from './success-contrasts.mjs';
import {allCases} from './graduate-extensions.mjs';
import {loadRegister} from './graduate-register.mjs';
import {panel} from './preparation-controls.mjs';
import {decode} from './distill-records.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {CreditedRelations} from '../../src/gsa/factors/credited-relations.mjs';

const input=t=>({d:t.action,...t.point&&{p:[t.point.x,t.point.y]}});
const scene=t=>scan(decode(t.frame,t.w));
const op=t=>({d:t.d,...t.xy&&{p:t.xy}});
const mean=a=>a.length?a.reduce((s,x)=>s+x,0)/a.length:0;
const round=n=>Math.round(n*1e6)/1e6;
const names=['uniform','role','relation','delta','combined'];
export function prompt(v){
  const project=t=>({b:input(t.cmd),next:scene(t.effect)});
  return {contexts:[project(v.b),project(v.c)],actions:[input(v.a.cmd),input(v.bd.cmd)]};
}
export function predict(memory,s,{contexts,actions}){
  return contexts.flatMap(({b,next})=>{
    const f=memory.branch(s,b,next);
    return actions.map(a=>{
      const cues=f(a);
      return {scores:{uniform:0,...memory.scores(cues)},evidence:memory.proof(cues).slice(0,4)};
    });
  });
}
function winners(scores){
  const top=Math.max(...scores);
  return scores.flatMap((n,i)=>Math.abs(n-top)<1e-8?[i]:[]);
}
export function assess(proposals,labels,namesFor=names){
  return Object.fromEntries(namesFor.map(k=>{
    const scores=proposals.map(t=>t.scores[k]);
    assert(scores.every(Number.isFinite));
    const kept=winners(scores);
    const expected=mean(kept.map(i=>labels[i]));
    const sameAction=(row,other)=>mean(winners([scores[row],scores[other]]).map(i=>labels[i?other:row]));
    const contextual=mean([sameAction(0,1),sameAction(2,3)]);
    const interaction=scores[0]-scores[1]-scores[2]+scores[3];
    const accurate=labels[0]-labels[1]-labels[2]+labels[3];
    return [k,{expected,contextual,unique:kept.length===1,
      signed:accurate===0?null:Math.abs(interaction)<1e-8?.5:+(interaction*accurate>0),
      dependence:Math.abs(interaction)>1e-8}];
  }));
}
export function examine(source,pairs,controls,policy=()=>new CreditedRelations()){
  const {trace,code}=source;
  const events=trace.events;
  const memory=policy();
  const questions=new Map(pairs.cases.map(c=>[c.i,c]));
  const labels=new Map(controls.map(t=>[t.i,t]));
  const records=[];
  let current=scene(events[0]);
  for(const [i,x]of events.entries()){
    const q=questions.get(i);
    if(q){
      assert.equal(x.frame,q.opening.frame);
      const v=panel(q);
      if(v?.c){
        const proposals=predict(memory,current,prompt(v));
        const {credit,distinct,only,gained,known,visible,activeAll,click,mixed,level,labels:units}=labels.get(i);
        const scores=assess(proposals,credit);
        records.push({i,code,lessons:memory.episodes.length,proposals,credit,distinct,known,
          strict:distinct&&only&&gained,visible,activeAll,click,mixed,level,units,scores});
      }
    }
    const next=events[i+1]&&scene(events[i+1]);
    if(!Number.isInteger(x.d)||x.d<1||x.d>6)memory.restart();
    else memory.advance(current,op(x),next,x.credit);
    current=next;
  }
  assert.equal(memory.episodes.length,source.source.levels);
  return records;
}
export function summarize(rows,options=names){
  const games=Object.groupBy(rows,t=>t.code);
  const entries=q=>({pairs:q.length,games:new Set(q.map(t=>t.code)).size,
    origins:new Set(q.flatMap(t=>t.units)).size});
  const value=(a,k,metric='expected')=>a.reduce((s,t)=>s+(t.scores[k][metric]??0),0);
  return {...entries(rows),positive:rows.filter(t=>t.credit.some(Boolean)).length,
    interaction:rows.filter(t=>t.level).length,metrics:Object.fromEntries(options.map(k=>{
      const comparisons=Object.values(games).map(t=>value(t,k)-value(t,'uniform'));
      return [k,{hits:round(value(rows,k)),contextual:round(value(rows,k,'contextual')),
        correctSign:round(value(rows,k,'signed')),distinct:value(rows,k,'unique'),
        selectedInteraction:value(rows,k,'dependence'),
        better:comparisons.filter(x=>x>1e-8).length,worse:comparisons.filter(x=>x< -1e-8).length}];
    }))};
}
export function run(){
  const data=read(evidence+'U240a-interactions.json.gz');
  assert.equal(data.proof,digest(data.cases));
  const controls=read(evidence+'U444c-controls.json.gz');
  assert.equal(data.proof,controls.summary.controls);
  assert.equal(digest(controls.cases),controls.summary.proof);
  const all=teacherEvidence().concat(allCases(loadRegister().filter(t=>outside.includes(t.code))));
  assert.deepEqual(all.map(t=>t.code).sort(),successes);
  const records=[];
  for(const entry of all){
    const group=data.cases.find(t=>t.code===entry.code);
    assert.equal(group.reference,entry.source.hash);
    records.push(...examine(entry,group,controls.cases.filter(t=>t.from===entry.code)));
  }
  assert.equal(records.length,controls.summary.counts.all.complete.pairs);
  const groups={all:()=>true,distinct:t=>t.distinct,strict:t=>t.strict,
    active:t=>t.strict&&t.activeAll&&t.visible,repeat:t=>!t.distinct,
    cold:t=>!t.lessons,warm:t=>!!t.lessons,strictWarm:t=>t.strict&&t.lessons,
    newContrasts:t=>t.strict&&!t.known,mixed:t=>t.mixed,
    buttons:t=>t.click&&!t.mixed,directions:t=>!t.click};
  return {records,summary:{protocol:read(evidence+'U445a-protocol.json'),
    data:data.proof,proof:digest(records),
    metrics:'Expected credited choices after measuring the two possible preparations. Ties are averaged. Contextual picks only the second action with a uniformly selected preparation. Signed tests the predicted sign only on panels with a nonzero measured interaction. No outcome is fed back before the recorded gesture.',
    groups:Object.fromEntries(Object.entries(groups).map(([k,f])=>[k,summarize(records.filter(f))]))}};
}
if(import.meta.main){
  const report=run();
  save(evidence+'U445b-predictions.json.gz',report);
  save(evidence+'U445b-predictions.json',report.summary);
  for(const [k,g]of Object.entries(report.summary.groups))
    console.log(k,g.pairs,g.positive,...Object.values(g.metrics).map(t=>t.hits));
}
