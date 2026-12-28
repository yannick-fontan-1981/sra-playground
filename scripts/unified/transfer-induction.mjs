// Teach single, isolated transitions and test never-visited networks.
// The planner receives the public labels on the arcs, the participating
// roles and the objective. Only the environment and the grader can use
// the hidden transition relation. No paths or demonstrations are stored.
import assert from 'node:assert/strict';
import {indices,encoded} from '../../src/gsa/factors/collections.mjs';
import {inferConsequences,reviewConsequences} from '../../src/gsa/factors/conditional-effects.mjs';
import {relays} from '../../src/gsa/factors/relays.mjs';
import {generated,stream,ledger,judge} from './transfer-networks.mjs';
import {save,read,evidence,digest,sum} from './harness.mjs';

function shuffled(n,next){
  const a=indices(n);
  for(let i=n-1;i>0;i--){
    const j=next(i+1);
    [a[i],a[j]]=[a[j],a[i]];
  }
  return a;
}
// A new codebook at each replication. The printed marks have neither
// a stable order nor a stable association with a kind of consequence.
function alphabet(seed){
  const next=stream(seed+121138);
  const slots=shuffled(6,next);
  const letters=[3,3,3,4,2,4].map(n=>shuffled(n,next));
  return function expose(a,decoy,participant,shift=0,unseen=false){
    const values=[a.need+1,a.write+1,a.cost-1,a.hazard,+(a.by!=null),decoy];
    const marks=Object.fromEntries(values.map((v,i)=>{
      const table=letters[i];
      return ['p'+slots[i],table[(v+(Array.isArray(shift)?shift[i]:shift))%table.length]+(unseen?8:0)];
    }));
    return {start:a.from,end:a.to,participant,marks};
  };
}
const describe=(op,access)=>({...op.marks,access});
function observe(before,op,after,ref){
  const facts=describe(op,before.access);
  if(!after)return {ref,facts,effects:{moves:false}};
  const effects={moves:true,access:after.access,effort:after.cost-before.cost,loss:after.risk-before.risk};
  if(before.owner!==op.participant)effects.reassigned=after.owner===op.participant;
  return {ref,facts,effects};
}
// The teaching environments have one operator, two endpoints and distinct
// roles. A fresh intervention is run on each. The measured outcome of a
// rejected intervention does not reveal its price, loss or write effect.
function experiences(seed,expose,n,shift=0){
  const next=stream(seed+4200000);
  return indices(n).map(i=>{
    const before={site:0,owner:0,cost:0,risk:0,access:next(2)};
    const a={from:0,to:1,by:next(2)?1:null,need:next(3)-1,write:next(3)-1,cost:1+next(3),hazard:next(4)};
    const op=expose(a,next(4),1,shift);
    const after=ledger({arcs:[a],budget:4,riskLimit:4},before,0);
    return observe(before,op,after,[seed,shift,i].join('/'));
  });
}
const tuple=facts=>encoded(Object.keys(facts).sort().map(k=>[k,facts[k]]));
function memorize(samples){
  const bank=new Map(samples.map(t=>[tuple(t.facts),t.effects]));
  return facts=>bank.get(tuple(facts))??{};
}
function view(task,expose,seed,shift=0,unseen=false){
  const {access,goal,required,recipients,budget,riskLimit,weight}=task;
  const next=stream(8000000+seed);
  const signs=task.arcs.map(a=>expose(a,next(4),a.by??next(task.actors),shift,unseen));
  return {access,goal,required,recipients,budget,riskLimit,weight,signs};
}

export function planVisible(publicTask,predict){
  const {access,goal,required,recipients,budget,riskLimit,weight,signs}=publicTask;
  const routes=signs.map((op,command)=>({command,project(s){
    if(op.start!==s.site)return;
    const e=predict(describe(op,s.access));
    if(e.moves!==true||[e.access,e.reassigned,e.effort,e.loss].some(t=>t==null))return;
    return {state:{site:op.end,access:e.access},cost:e.effort,risk:e.loss,
      by:e.reassigned?op.participant:null};
  }}));
  const r=relays({site:0,access},{from:0,site:0,recipients,operators:()=>routes,
    identify:s=>[s.site,s.access],advance:(s,i,j,z)=>({site:z.state.site,by:z.by}),
    accept:(s,p)=>p===goal&&(required<0||required===s.access),remaining:budget,
    riskLimit,riskWeight:weight,limit:4096});
  assert(!r.cut);
  return r;
}
const modes=['empty','whole','unary','factored','newLetters','relabelled','relearned'];
export function learnPanel({decks=24,worlds=128,lessons=96}={}){
  const reports=[],rows=[];
  for(const k of indices(decks)){
    const expose=alphabet(k);
    const training=experiences(k,expose,lessons);
    const revised=experiences(k+decks,expose,lessons,1);
    const memory=memorize(training),simple=inferConsequences(training,{width:1}),
      rules=inferConsequences(training),local=inferConsequences(revised);
    const describeModel=m=>[...m.models].map(([property,t])=>({property,rules:t.rules,cut:t.cut,attempts:t.attempts}));
    reports.push({deck:k,measured:training.length,observed:sum(training,t=>+t.effects.moves),
      training:digest(training),revised:digest(revised),laws:describeModel(rules),revision:describeModel(local)});
    for(let h=0;h<worlds;h++){
      const seed=100000+k*worlds+h,task=generated(seed);
      const start={site:0,access:task.access,owner:0,cost:0,risk:0};
      const opening=view(task,expose,seed),alien=view(task,expose,seed,0,true),shifted=view(task,expose,seed,1);
      const arms=[[opening,()=>({})],[opening,memory],[opening,simple.forecast],
        [opening,rules.forecast],[alien,rules.forecast],[shifted,rules.forecast],[shifted,local.forecast]];
      // Seal all seven decisions before asking for any result.
      const runs=arms.map(([t,predict])=>planVisible(t,predict));
      const plans=runs.flatMap(r=>r.plans);
      const {exact,results}=judge(task,start,plans);
      const analysis=runs.map(run=>results.splice(0,run.plans.length));
      assert.equal(results.length,0);
      for(const j of [0,1,2,3,4,6])assert(analysis[j].every(t=>t.correct));
      const novel=analysis[3].filter(t=>{
        let s=start;
        for(const j of t.choice){
          if(!('moves' in memory(describe(opening.signs[j],s.access))))return true;
          s=ledger(task,s,j);
        }
        return false;
      });
      rows.push({seed,deck:k,receivers:exact.size,actions:analysis.map(r=>r.map(t=>t.choice)),
        expanded:runs.map(r=>r.expanded),correct:analysis.map(r=>sum(r,t=>+t.correct)),
        invalid:analysis.map(r=>sum(r,t=>+!t.correct)),optimal:analysis.map(r=>sum(r,t=>+t.optimal)),
        newCombinations:novel.length,states:[task.actors,task.sites]});
    }
  }
  const summary={decks,lessons,worlds:rows.length,possible:sum(rows,t=>+(t.receivers>0)),
    recipients:sum(rows,t=>t.receivers),unseen:sum(rows,t=>t.newCombinations),
    byMode:Object.fromEntries(modes.map((name,i)=>[name,{
      solved:sum(rows,t=>+(t.correct[i]>0)),reached:sum(rows,t=>t.correct[i]),
      minimal:sum(rows,t=>t.optimal[i]),invalid:sum(rows,t=>t.invalid[i]),
      expanded:sum(rows,t=>t.expanded[i])}]))};
  return {summary,reports,proof:digest(rows),rows};
}

// Learning curve under limited local testing. Stable, partially changed,
// and entirely remapped conventions are interleaved. The observer is not
// told which convention changed. One probe is a fresh isolated operator.
// Each solver gets the same probes, graph and execution budget.
export function changePanel({decks=24,worlds=48,steps=[4,8,16,32,64,96]}={}){
  const rows=[],archives=[];
  for(const k of indices(decks)){
    const expose=alphabet(k);
    const prior=inferConsequences(experiences(k,expose,96));
    const shift=[0,[1,0,0,0,0,0],[0,0,0,1,0,0],1][k%4];
    const observations=experiences(k+1000,expose,Math.max(...steps),shift);
    for(const n of steps){
      const evidence=observations.slice(0,n);
      const reviewed=reviewConsequences(prior,evidence);
      const conflicts=[...reviewed.reviews].filter(([,t])=>t.contradictions.length).map(([name])=>name);
      archives.push({deck:k,n,conflicts,digest:digest(evidence)});
      for(let h=0;h<worlds;h++){
        const seed=300000+k*worlds+h,task=generated(seed);
        const publicTask=view(task,expose,seed,shift);
        const root={site:0,access:task.access,owner:0,cost:0,risk:0};
        const runs=[prior.forecast,reviewed.local.forecast,reviewed.forecast,reviewed.calibrated].map(predict=>planVisible(publicTask,predict));
        const {exact,results}=judge(task,root,runs.flatMap(t=>t.plans));
        const scores=runs.map(r=>{
          const plans=results.splice(0,r.plans.length);
          return [+(plans.some(t=>t.correct)),sum(plans,t=>+!t.correct),sum(plans,t=>+t.optimal)];
        });
        rows.push({seed,deck:k,n,possible:+!!exact.size,scores});
      }
    }
  }
  const summary=steps.map(n=>{
    const a=rows.filter(t=>t.n===n);
    const values=['prior','local','reviewed','calibrated'].map((method,j)=>[method,
      {solved:sum(a,t=>t.scores[j][0]),invalid:sum(a,t=>t.scores[j][1]),optimal:sum(a,t=>t.scores[j][2])}]);
    return {n,worlds:a.length,possible:sum(a,t=>t.possible),...Object.fromEntries(values),
      positive:sum(a,t=>+(t.scores[2][0]>t.scores[1][0])),negative:sum(a,t=>+(t.scores[2][0]<t.scores[1][0]))};
  });
  return {summary,archives,proof:digest(rows),rows};
}
if(import.meta.main){
  const mode=process.argv[2]??'--check',file=evidence+'U211o-induction.json.gz';
  const r={...learnPanel(),adaptation:changePanel()};
  if(mode==='--write')save(file,r);
  else{assert.equal(mode,'--check');assert.deepEqual(read(file),JSON.parse(JSON.stringify(r)))}
  console.log(JSON.stringify(r.summary));
  for(const row of r.adaptation.summary)console.log(JSON.stringify(row));
}
