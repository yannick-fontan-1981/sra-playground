// Fresh student per trial. The protocol receives the same deployed
// evidence for every trial, including every control and every target.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {execFileSync} from 'node:child_process';
import {digest,read,save,evidence,sum} from './harness.mjs';
import {trainingPacket} from './panel.mjs';
import {studentPolicy} from './teaching-removals.mjs';
import {agent,configuration} from '../../src/gsa/factors/agent.mjs';
import {design,dynamics,displays,menus,world,chance,allowance} from './novel-scenes.mjs';

export const reference=['factoredlandmarks','factoredneutralallatpermutation','factoredpermutation'];
export async function prepare(policy,{withoutJointMotion=false}={}){
  // The last two cohorts have no donors in their evaluation sets.
  // Both teach exactly the same function. Bind the packet once.
  const groups=read(evidence+'U28-bank.json.gz').cohorts.slice(-2);
  const [a,b]=await Promise.all(groups.map(f=>trainingPacket(policy,f.test[0])));
  assert.deepEqual(a,b);
  const settings=configuration(studentPolicy(policy));
  if(withoutJointMotion){assert(settings.dependent);settings.dependent=false}
  return {policy,memory:digest(a),settings:digest(settings),
    open:()=>agent(structuredClone(settings),structuredClone(a))};
}

export function board(s,i){
  return {o:{observation_ref:'o'+i,revision:i,available_action_refs:s.ids.map(d=>'ACTION'+d),
    levels_completed:Number(s.won),frame_hash:digest(s.rows),state:s.won?'WIN':'NOT_FINISHED'},
    rows:s.rows,film:[s.rows],inputs:s.ids.filter(d=>d!==6).map(d=>({action_ref:'ACTION'+d,data:{}})),
    left:s.left,canUndo:s.canUndo,canReset:true};
}
export function instruction(choice){
  if(choice.host)return {d:choice.host};
  const {action_ref,data}=choice.action,d=Number(action_ref.slice(6));
  assert.equal(action_ref,'ACTION'+d);
  return {d,...d===6&&{point:[data.x,data.y]}};
}
export function solve(controller,sim){
  const pilot=controller.open();
  pilot.boundary();
  let s=sim.observe(),b=board(s,1);
  const opening=b.o.frame_hash,events=[];
  while(s.left&&!s.won){
    const choice=pilot.decide(b);
    if(!choice)break;
    const command=instruction(choice);
    const q=choice.modeling?.question,proposal=q?.distribution;
    const forecast=q?.hypotheses?.map(h=>h.relation)??[];
    const laws=(q?.hypotheses??[]).filter(h=>h.relation==='redistributed').map(({basis:p})=>({
      methods:p.methods,support:p.support,refutations:p.refutations,...p.link&&{link:p.link,field:p.id},
      ...p.period&&{period:p.period,phase:p.phase,determined:p.determined}}));
    s=sim.send(command);
    const after=board(s,events.length+2);
    pilot.feedback(after);
    const observations=pilot.last?.observed??[];
    const judged=observations.filter((_,i)=>forecast[i]==='redistributed');
    events.push({command,after:after.o.frame_hash,reason:q?.relation,
      ...proposal&&{step:proposal.trial?'probe':'plan',horizon:proposal.inputs?.length,
        expectsWin:proposal.final??false,...proposal.links&&{links:proposal.links},...proposal.period&&{period:proposal.period,phases:proposal.phases},
        ...proposal.evidence&&{evidence:proposal.evidence},...proposal.information&&{information:proposal.information}},
      ...laws.length>0&&{laws},
      ...judged.length>0&&{readings:judged.map(t=>t.matched??null)}});
    b=after;
  }
  return {opening,won:s.won,events};
}

export function replay(trial,cell,record){
  const test=world(trial,cell.law,cell.display,cell.menu);
  let s=test.observe();
  assert.equal(record.opening,digest(s.rows));
  for(const e of record.events){
    assert(!s.won&&s.left);
    s=test.send(e.command);
    assert.equal(e.after,digest(s.rows));
  }
  assert.equal(s.won,record.won);
  assert.equal(allowance-s.left,record.events.length);
  if(record.won)assert(record.events.length>=trial.distance);
  return record.events.length;
}

export function evaluate(seed,policies){
  const trial=design(seed),results=[],random=Object.fromEntries(dynamics.map(d=>[d,chance(trial,d)]));
  for(const display of displays)for(const menu of menus){
    const first=new Map();
    for(const law of dynamics){
      const cell={law,display,menu,chance:random[law]};
      const attempts=policies.map(controller=>{
        const t=process.cpuUsage();
        const a=solve(controller,world(trial,law,display,menu));
        const used=process.cpuUsage(t);
        replay(trial,cell,a);
        const visible={opening:a.opening,command:a.events[0]?.command};
        if(!first.has(controller.policy))first.set(controller.policy,visible);
        assert.deepEqual(first.get(controller.policy),visible);
        return {...a,cpuUs:used.user+used.system};
      });
      results.push({...cell,attempts});
    }
  }
  return {seed,trial:digest(trial),distance:trial.distance,results};
}

function metrics(records){
  const acts=records.flatMap(a=>a.events),readings=acts.flatMap(a=>a.readings??[]);
  const episodes=records.map(r=>{
    const first=r.events.findIndex(e=>e.readings?.includes(false));
    return first<0?undefined:{won:r.won,
      next:r.events.slice(first+1).flatMap(e=>e.readings??[]).find(t=>t!=null)};
  }).filter(Boolean);
  return {won:records.filter(a=>a.won).length,gestures:acts.length,
    undo:acts.filter(e=>e.command.d==='undo').length,reset:acts.filter(e=>e.command.d==='reset').length,
    probes:acts.filter(t=>t.step==='probe').length,planned:acts.filter(t=>t.step==='plan').length,
    plannedWins:records.filter(t=>t.won&&t.events.at(-1).expectsWin).length,
    wrongFinal:sum(records,r=>r.events.filter((e,i)=>e.expectsWin&&(!r.won||i+1<r.events.length)).length),
    correct:readings.filter(t=>t===true).length,wrong:readings.filter(t=>t===false).length,
    untestable:readings.filter(t=>t==null).length,refuted:episodes.length,
    laterCorrect:episodes.filter(t=>t.next===true).length,laterWrong:episodes.filter(t=>t.next===false).length,
    wonAfterError:episodes.filter(t=>t.won).length,cpuUs:sum(records,t=>t.cpuUs)};
}
export function report(samples){
  assert.equal(new Set(samples.map(t=>t.seed)).size,samples.length);
  const all=samples.flatMap(t=>t.results);
  const measure=cells=>{
    const results=cells[0].attempts.map((_,i)=>metrics(cells.map(t=>t.attempts[i])));
    const paired=cells[0].attempts.slice(0,-1).map((_,i)=>{
      const diff=cells.map(t=>+t.attempts.at(-1).won-Number(t.attempts[i].won));
      return {gained:diff.filter(t=>t>0).length,lost:diff.filter(t=>t<0).length};
    });
    return {tasks:cells.length,uniform:sum(cells,t=>t.chance),results,paired};
  };
  const strata={all:measure(all)};
  for(const key of ['law','menu','display'])for(const [value,rows] of Object.entries(Object.groupBy(all,t=>t[key]))){
    strata[value]=measure(rows);
    if(key==='law')for(const m of menus)strata[value+'/'+m]=measure(rows.filter(r=>r.menu===m));
  }
  return strata;
}

export async function evaluateSeeds(seeds,names=reference){
  assert(seeds.length>0);
  const policies=await Promise.all(names.map(name=>prepare(name)));
  const results=seeds.map(seed=>evaluate(seed,policies));
  const summary=report(results);
  const source=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8',windowsHide:true}).trim();
  return {source,policies:policies.map(({open,...p})=>p),allowance,summary,results};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [output,seedList,custom]=process.argv.slice(2);
  const seeds=seedList.split(',').map(Number);
  const data=await evaluateSeeds(seeds,custom?custom.split(','):reference);
  save(output,data);
  for(const [name,x] of Object.entries(data.summary))
    console.log(name,x.tasks,x.uniform.toFixed(2),x.results.map(t=>[t.won,t.plannedWins,t.gestures]));
}
