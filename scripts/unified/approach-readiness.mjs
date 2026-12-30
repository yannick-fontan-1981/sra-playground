// Separately score availability, the site, the remaining path and the
// last operation. Historical commands supply the next observation, never
// the planner's choice. Reference coordinates are read only by the scorer.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,save,digest,evidence} from './harness.mjs';
import {successes} from './admitted-games.mjs';
import {image,forGroup} from './arrival-views.mjs';
import {key,move,unit,at} from '../../src/gsa/factors/scene.mjs';
import {routes} from '../../src/gsa/factors/receiver-route.mjs';
import {PreparedVisits} from '../../src/gsa/factors/prepared-visits.mjs';

const horizon=64;
function make(code,options){
  const movingPriors={receiving:forGroup('U396b-rules',code),destinations:forGroup('U397c-rules',code)};
  return new PreparedVisits({movingPriors,...options});
}
const sum=(a,t)=>{for(const [k,v]of Object.entries(t))a[k]=(a[k]??0)+v;return a};
const position=(m,ref)=>m.stride===ref.pitch&&String(m.phase)===String(ref.phase);
function propose(study,s,menu){
  const {view,offers}=study.read(s);
  const test=study.propose(s,menu,horizon);
  if(!view||!offers.size)return {view,test,goals:new Set()};
  const goals=new Set([...offers.values()].filter(u=>u.open&&
    !study.settled.has(u.name+'|'+u.t.id+'|'+u.t.value)).map(u=>u.name));
  if(!goals.size||test)return {view,offers,test,goals};
  const {receiving,destinations}=study.options.movingPriors;
  const scan=avoid=>routes(view,study.sensor,receiving,destinations,menu,horizon,
    study.refusals,new Set(),undefined,{goals,avoid}).plans;
  const ordinary=scan(study.changed);
  const restored=ordinary.length?[]:scan(new Set());
  return {view,offers,test,goals,ordinary,restored};
}
function measure(now,ref,d,final){
  const {view,offers,test,goals,ordinary,restored}=now;
  const t={readings:1,ready:+!!view,issued:+!!test,open:+!!goals.size,terminal:+!!final};
  if(!view)return t;
  const {m,actor}=view;
  const exact=position(m,ref);
  const target=m.hit(ref.finish);
  const n=target&&key(target.p);
  const last=move(d)&&m.at(at(actor.p,unit[d]));
  const contains=t=>t?.some(p=>p.name===n);
  const correct=exact&&target&&test?.proof.destination===n;
  const active=exact&&target&&goals.has(n);
  return {...t,matched:+exact,visible:+!!(exact&&target&&target!==actor),
    varied:+!!(exact&&offers?.has(n)),active:+!!active,
    other:+!!(goals.size&&!active),proposed:+!!correct,same:+!!(correct&&test.command.d===d),
    tied:+!!(active&&contains(ordinary)),freed:+!!(active&&contains(restored)),
    missing:+!!(active&&!test&&!ordinary?.length&&!restored?.length),
    competing:+!!(active&&test&&!correct),witness:+!!(final&&exact&&target&&target===last),
    offeredEnd:+!!(final&&active),issuedEnd:+!!(correct&&final&&test.terminal&&test.command.d===d)};
}
export function investigate(packet,options={}){
  assert.equal(packet.hash,digest(packet.rows));
  assert.equal(packet.hash,read(evidence+'U402a-views.json').source);
  const stories=new Map(),rows=[],totals={},episodes={};
  for(const {code,observation,reference}of packet.rows){
    assert(successes.includes(code));
    if(!stories.has(code))stories.set(code,make(code,options));
    const study=stories.get(code);
    study.boundary();
    const data={};
    let s=image(observation[0]);
    for(const [i,t]of observation.entries()){
      const final=i+1===observation.length;
      if(typeof t.d==='string'){
        study.boundary();
        if(!final)s=image(observation[i+1]);
        continue;
      }
      const plans=propose(study,s,t.menu);
      sum(data,measure(plans,reference,t.d,final));
      const next=final?undefined:image(observation[i+1]);
      study.observe(s,next,{d:t.d},final);
      s=next;
    }
    sum(totals,data);
    for(const [k,v]of Object.entries(data))episodes[k]=(episodes[k]??0)+ +(v>0);
    rows.push({code,...data});
  }
  return {scope:'Admitted development demonstrations. The estimator receives a fixed action horizon and commands executed by the demonstrator after nomination. The target is used only in scoring. No alternative future is simulated after a substitution.',
    source:packet.hash,horizon,options,totals,episodes,rows};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const r=investigate(read(process.argv[2]),JSON.parse(process.argv[4]??'{}'));
  save(process.argv[3],r);console.log(JSON.stringify([r.totals,r.episodes]));
}
