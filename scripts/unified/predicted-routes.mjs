// The proposal, its range, and its rival are fixed before any label is
// read. There is no ground-truth "best next action" in a successful path.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {approved} from './semantic-choice-audit.mjs';
import {read,save,evidence,digest} from './harness.mjs';
import {inspect,decode} from './distill-records.mjs';
import {scan,move} from '../../src/gsa/factors/scene.mjs';
import {routeEvidence} from '../../src/gsa/factors/route-evidence.mjs';
import {ContactExperiments} from '../../src/gsa/factors/contact-experiments.mjs';

const counts=()=>Object.fromEntries(
  'offers first correct stayed other replay delivered firstCredit extraCredit premature denied alternativeChance raised'.split(' ').map(k=>[k,0]));

export function episodeDecision(study,s,menu,horizon){
  study.propose(s,menu,horizon);
  return routeEvidence(study,menu);
}
export function score(data,events,i,study,n,credit,ended){
  const {terms,t,exact,other}=data;
  const same=events[i].d===t.command.d;
  const predicted=same&&!!n&&study.effect(n,t);
  const stayed=same&&!!n&&n.objects.some(z=>z.signature===study.pending.all.actor.signature);
  const replay=exact.commands.every((d,j)=>events[i+j]?.d===d&&
    (j===t.suffix-1||!events[i+j].credit&&!ended(i+j)));
  const earned=replay&&events[i+t.suffix-1].credit;
  const rival=other.some(a=>a.commands[0]===events[i].d);
  return {terms,first:same,correct:predicted&&!stayed,stayed,other:same&&!!n&&!predicted&&!stayed,
    replay,delivered:earned,firstCredit:same&&credit,extraCredit:!same&&credit,
    premature:same&&credit&&!t.contact,denied:same&&!credit&&t.contact,alternativeChance:rival,
    raised:other.some(a=>a.cost===t.suffix&&a.commands[0]===events[i].d)};
}
export function measure(group,horizon=30){
  const totals={},inputs=[],proofs=[];
  const see=t=>scan(decode(t.frame,t.w));
  let paid=0,commands=0,goals=0,predictions=0,chosen=0;
  for(const {source,trace,audit}of group){
    inspect(source,trace);inputs.push(trace.proof);
    const p=new ContactExperiments({order:'late',surface:true,extend:true,terrain:true});
    const stop=i=>audit.rows[i].after.state==='GAME_OVER';
    let current;
    for(const [i,t]of trace.events.entries()){
      if(!move(t.d)){p.boundary();current=undefined;continue}
      commands++;if(t.credit)goals++;
      const s=current??see(t);
      const plan=episodeDecision(p,s,t.menu,horizon);
      predictions+=Number(!!p.pending);
      const next=trace.events[i+1],n=next&&!t.credit&&!stop(i)?see(next):undefined;
      current=n;
      if(plan){
        const {terms,...row}=score(plan,trace.events,i,p,n,t.credit,stop);
        proofs.push([terms,row]);chosen++;
        for(const k of terms){
          const a=totals[k]??=counts();
          a.offers++;
          for(const [j,v]of Object.entries(row))a[j]+=Number(v);
        }
        if(row.first)paid++;
      }
      p.observe(s,n,{d:t.d},t.credit);
    }
  }
  return {scope:'Paid directional gestures of the 60 admitted successes. Fixed analytical horizon. Labels first, replay, delivered denote agreement with a trace, including coincident actions.',
    horizon,input:digest(inputs),proof:digest(proofs),commands,goals,predictions,chosen,paid,totals};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const file=evidence+'U373a-routes.json',r=measure(approved());
  console.log(r.commands,r.goals,r.predictions,r.chosen,r.paid);
  for(const [k,t]of Object.entries(r.totals))console.log(k,t.offers,t.first,t.replay,t.delivered,t.firstCredit,t.extraCredit,t.denied);
  if(process.argv.includes('--save'))save(file,r);else assert.deepEqual(read(file),r);
}
