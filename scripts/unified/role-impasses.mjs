// Counterfactual audit of an already successful public demonstration
// at a development boundary. The fixed controls are examiner inputs.
// The independent policy never sees them during a run.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {read,save,game,digest} from './harness.mjs';
import {replay} from './replay.mjs';
import {cohort} from './coupling-comparison.mjs';
import {CoupledOperations,effort} from '../../src/gsa/factors/role-ensemble.mjs';
import {codeOf,publicOperation} from '../../src/gsa/factors/role-dynamics.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {identify,wins} from '../../src/gsa/factors/processes.mjs';
import {anticipateReceivers,classifyReceiver} from '../../src/gsa/factors/latent-receiver.mjs';

const checksum=(view,menu,level)=>digest({frame:view,level,levelsCompleted:level-1,state:'NOT_FINISHED',availableActionIds:menu});
const cmd=x=>({d:x.action,...x.point&&{p:[x.point.x,x.point.y]}});
const readout=(g,m)=>({size:[g.w,g.h],roles:m.live.map(a=>a.map(codeOf)),
  goals:g.sites.length,cargo:m.state.crates.length,facets:m.state.mirrors.length,
  inputs:g.conditions.length,receivers:g.gates.length,loose:g.conditions.filter(c=>!c.linked.length).length});
export function segment(examples,finished){
  const a=[];
  let count=0;
  for(const x of examples){
    if(count===finished)a.push(x);
    if(x.credit&&++count>finished)break;
  }
  assert(a.length&&a.at(-1).credit);
  return a;
}
async function beforeLevel(row,settings){
  const learner=new CoupledOperations(undefined,settings);
  let opening=row.opening;
  const remaining=game.get(row.code).budgets.slice();
  await replay(row,(a,b,i)=>{
    if(a.level>row.won)return;
    const s=scan(a.frame);
    const trial=learner.propose(s,a.availableActionIds,remaining[a.level-1]--);
    assert.deepEqual(trial?.command,cmd(row.steps[i]));
    learner.prepare(trial.command,i);
    const credit=b.levelsCompleted>a.levelsCompleted;
    learner.observe(s,credit?undefined:scan(b.frame),trial.command,credit,trial);
    if(credit)opening=digest(b);
  });
  return {learner,opening};
}
export function projectExample(learner,a,budget,extend=false){
  const trace=[];
  const x=a[0],s=scan(x.view);
  const limited=learner.stats.limited;
  const choice=learner.propose(s,x.menu,budget);
  const first=learner.model;
  if(!first)return {status:'unrepresented',trace};
  const start=readout(first.g,first);
  const opening={candidate:choice?.command,exhausted:!learner.budget.search||!learner.budget.walks,
    limited:learner.stats.limited>limited,expanded:effort.search-learner.budget.search,observed:cmd(x)};
  for(const [i,x]of a.entries()){
    const m=learner.model;
    const c=cmd(x);
    if(typeof x.action!=='number')return {status:'host',start,opening,trace};
    const op=publicOperation(m.g,m.state,c);
    learner.prepare(c,i);
    const q=learner.pending?.forecast;
    const active=q?.indices.map(j=>q.projections[j].state)??[];
    const possible=active.some(t=>wins(m.g,t));
    const guaranteed=possible&&active.every(t=>wins(m.g,t));
    const mark={at:i+1,op,possible,guaranteed,count:active.length};
    const hidden=extend&&q&&anticipateReceivers(m,q);
    if(x.credit){
      trace.push({...mark,credit:true,match:possible});
      break;
    }
    const n=scan(a[i+1].view);
    const r=m.read(n,x.point?x.view:undefined);
    const old=m.state;
    if(hidden?.attempted){
      const {cases,...meter}=hidden;
      mark.extended={...meter,reply:classifyReceiver(hidden,r)};
    }
    const result=learner.observe(scan(x.view),n,c,false);
    const seen=learner.model;
    const exact=r&&active.some(u=>identify(u)===identify(r.state));
    const actor=r&&active.some(u=>u.turn===r.state.turn&&u.agents.every((p,i)=>p===r.state.agents[i]));
    const exposed=r&&seen?.g.gates.length>start.receivers;
    const positions=(k,states)=>states.every(t=>JSON.stringify(t[k]??[])!==JSON.stringify(r.state[k]??[]));
    const novel=r&&['agents','crates','mirrors','bridges','covered','threats'].filter(k=>positions(k,active));
    const entry={...mark,match:!!exact,actor:!!actor,
      moved:r&&old.agents[old.turn]!==r.state.agents[old.turn],
      read:!!r,repair:!!result?.rebound,exposed,novel,
      response:result?.roleTest,left:result?.remaining};
    trace.push(entry);
    if(!seen)return {status:'lost',start,opening,trace};
    learner.image=n;
  }
  const end=trace.at(-1);
  const mixed=trace.some(t=>!t.match);
  const status=!end?.credit?'incomplete':!end.possible?'goal':mixed?'prediction':'compatible';
  return {status,start,opening,trace};
}
export async function audit(folder,extend=false){
  const a=read('docs/unified/evidence/U609c-isolated.json.gz').summaries.find(t=>t.name==='silent');
  const known=read('docs/unified/evidence/U596e-admissions.json.gz').data;
  const records=[];
  assert.deepEqual(a.records.map(t=>t.code),cohort);
  for(const row of a.records){
    const code=row.code;
    assert(cohort.includes(code)&&!row.finished);
    const witness=read(join(folder,code+'.json.gz'));
    assert.equal(witness.digest,digest(witness.examples));
    assert.equal(witness.hash,known.find(t=>t.code===code).hash);
    const part=segment(witness.examples,row.won);
    const {learner,opening}=await beforeLevel(row,a.settings);
    const equal=checksum(part[0].view,part[0].menu,row.won+1)===opening;
    if(!equal){records.push({code,status:'different starting observation'});continue}
    const report=projectExample(learner,part,game.get(code).budgets[row.won],extend);
    records.push({code,level:row.won+1,starting:opening,witness:witness.digest,
      paid:row.cost.at(-1),length:part.length,...report});
  }
  return {scope:'Already solved development only. Fixed public prefix. No input to autonomous player.',records};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [folder,target,mode]=process.argv.slice(2);
  assert(!mode||mode==='extend');
  const result=await audit(folder,mode==='extend');
  if(target)save(target,result);
  for(const t of result.records)console.log(t.code,t.level,t.status,t.opening?.expanded,
    t.trace?.find(u=>!u.match)?.at,t.trace?.filter(u=>!u.match).length,t.length);
}
