// Recreate the evidence available at the time an input was chosen.
// Replay owns the terminal flag. A visible label belongs to the public
// scene, including for an input selected by an unrelated argument.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {join} from 'node:path';
import {read,digest,save,sum,game} from './harness.mjs';
import {collect} from './factored-results.mjs';
import {audits} from './public-audits.mjs';
import {receipt,confirmed} from './series-results.mjs';
import {trainingPacket} from './panel.mjs';
import {studentPolicy} from './teaching-removals.mjs';
import {readings} from '../../src/gsa/factors/induction.mjs';
import {configuration,tag} from '../../src/gsa/factors/agent.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {opKey} from '../../src/gsa/factors/effects.mjs';
import {readSites,same} from '../../src/gsa/factors/permutation.mjs';
import {Permutations,predictions,distributionProof} from '../../src/gsa/factors/allocation.mjs';

const plain=x=>JSON.parse(JSON.stringify(x));
function checkRoute(a,b){
  // The number of queue pops can change if another first step was
  // explored. The command, path, goal, and each premise must still fit.
  const {expanded,...given}=a,{expanded:unused,...again}=b;
  assert.deepEqual(given,plain(again));
  if(!a.trial)assert(Number.isInteger(expanded)&&expanded>0);
}
function reconstruct(policy,s,c,x,proof,session,remainder,tried){
  const plans=s.objects.map(t=>({command:{d:6,p:t.point},terms:[t],relation:'responseTo',utility:0}));
  for(const d of x.availableActionIds)if(d!==6)plans.push({command:{d},terms:[],
    relation:d===5?'activation':'response',utility:0});
  const first=opKey(c);
  // Only the actions already attempted from this appearance can be
  // withheld. This also reconstructs the comparison between probes.
  session.offer({tried},s,x.availableActionIds,remainder,plans);
  const plan=plans.find(t=>t.movement&&opKey(t.command)===first);
  assert(plan,'the claimed allocation does not follow from the visible transfers in '+policy);
  checkRoute(proof,distributionProof(plan.movement));
  return plan;
}
async function check(row,list,policy,visit){
  const options=configuration(studentPolicy(policy).replace(/^counted-/,'')),{code,won,hash}=row;
  const forecasts=[],events=[],entry={code,won,hash,forecasts,events};
  if(!options.permutations){
    for(const d of list){
      assert(!d.modeling?.question.distribution);
      assert.equal(receipt(d,'redistributed').length,0);
    }
    return entry;
  }
  const [lesson]=await trainingPacket(policy,code);
  const archive={},attempts=new Map();
  let session,level,previous,spent=0;
  const checked=await visit(row,(before,after,i,x)=>{
    const s=previous??scan(before.frame);
    if(level!==x.level){
      level=x.level;attempts.clear();
      if(options.probeByRole)readings(s,lesson.roles);
      session=new Permutations(s,lesson.transport,options,archive);
      spent=0;
    }
    const remaining=game.get(code).budgets[level-1]-spent++;
    if(typeof x.action!=='number'){session.restore(x.action,list[i].outcome==='restored');previous=scan(after.frame);return}
    const c={d:x.action,...x.point&&{p:[x.point.x,x.point.y]}},d=list[i];
    const proof=d.modeling?.question.distribution;
    const stamp=tag(s);
    if(!attempts.has(stamp))attempts.set(stamp,new Set());
    const tried=attempts.get(stamp);
    const plan=proof?reconstruct(policy,s,c,before,proof,session,remaining,tried):{command:c};
    tried.add(opKey(c));
    const prior=predictions(session,s,c,plan);
    const tests=receipt(d,'redistributed'),arrival=receipt(d,'jointPlacement');
    assert.deepEqual(tests.map(t=>t.basis),plain(prior.map(t=>t.proof)));
    assert.equal(arrival.length,Number(!!proof?.final));
    const credit=after.levelsCompleted>before.levelsCompleted;
    const n=credit?undefined:scan(after.frame);
    for(const [j,{g,proof:p}]of prior.entries()){
      const v=n&&readSites(g,n);
      const actual=n?!!v&&same(v,p.value):null;
      const match=confirmed(tests[j],actual);
      forecasts.push({i,level,match,hypothetical:p.guessed,shared:!proof,methods:p.methods,...p.link&&{link:p.link},
        ...p.period&&{period:p.period,phase:p.phase,determined:p.determined},
        ...p.relative&&{relative:p.relative},independent:p.support,refutations:p.refutations,competition:p.options,visible:!!v});
    }
    if(proof){
      if(proof.final)confirmed(arrival[0],credit);
      events.push({i,level,credit,probe:proof.trial,steps:proof.inputs?.length,
        controls:proof.controls,concurrent:sum(proof.target,v=>v.length),expanded:proof.expanded,...proof.links&&{links:proof.links},
        ...proof.period&&{period:proof.period,phases:proof.phases},
        ...proof.information&&{information:proof.information},last:!!proof.final,...proof.evidence&&{evidence:proof.evidence},assumed:proof.assumed?.filter(Boolean).length});
    }
    session.observe(c,s,n,plan);previous=n;
  });
  assert.equal(checked.physical,row.physical);
  return {...entry,checked};
}
export function summary(rows){
  const forecasts=rows.flatMap(t=>t.forecasts),events=rows.flatMap(t=>t.events);
  const outcomes=list=>({issued:list.length,checked:list.filter(t=>t.match!=null).length,
    confirmed:list.filter(t=>t.match).length});
  return {replayed:sum(rows,t=>t.checked?.count??0),worlds:rows.filter(t=>t.forecasts.length).length,
    selected:rows.filter(t=>t.events.length).map(t=>t.code),events:events.length,
    probes:events.filter(t=>t.probe).length,expanded:sum(events,t=>t.expanded??0),
    longest:Math.max(0,...events.map(t=>t.steps??0)),joint:events.filter(t=>t.concurrent>1).length,
    victory:events.filter(t=>t.credit).length,expected:events.filter(t=>t.last).length,
    verified:events.filter(t=>t.last&&t.credit).length,
    all:outcomes(forecasts),external:outcomes(forecasts.filter(t=>t.shared)),
    competing:outcomes(forecasts.filter(t=>t.competition>1)),opposite:outcomes(forecasts.filter(t=>t.hypothetical)),
    ordinal:outcomes(forecasts.filter(t=>t.methods.includes('order')))};
}
async function inspect(folder,visit){
  const {manifest,proof,rows:inputs}=collect(folder),rows=[];
  for(const r of inputs){
    const list=read(join(folder,r.code+'.json.gz')).receipt.unified.decisions;
    rows.push(await check(r,list,manifest.policy,visit));
  }
  return {manifest,proof,rows,summary:summary(rows),hash:digest(rows)};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [file,...folders]=process.argv.slice(2),show=folders[0]==='--show';
  const arms=show?read(file):[],audit=audits();
  if(!show)for(const name of folders)arms.push(await inspect(name,audit.visit));
  for(const arm of arms){
    assert.equal(digest(arm.rows),arm.hash);
    assert.deepEqual(summary(arm.rows),arm.summary);
    console.log(arm.manifest.policy,arm.summary);
  }
  if(!show){console.log(audit.counts);save(file,arms)}
}
