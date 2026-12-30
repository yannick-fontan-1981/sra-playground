// Compare the effects of the last operation in reachable paths. A
// movement into position is not a test of the receiver at the end.
import {separateRoles} from './compare-roles.mjs';
import {proposal} from './passage.mjs';
import {unit,at,key} from './scene.mjs';

export const contactCounts=()=>Object.fromEntries(
  'windows paths impending distant selected offered redirected continued declined changed issued missed approaches arrived tested ambiguous predicted supported refuted unknown remote credit losses revised joint local'.split(' ').map(k=>[k,0]));

const approaches=['site','local','combined','supported'];
const fields=['advance','remote','credit','loss'];
const vote=t=>t==null||t===.5?undefined:t>.5;
export function consequence(read){
  const {advance,remote,credit,loss}=read;
  if(vote(loss))return 'loss';
  if(vote(credit))return 'credit';
  if(vote(remote))return 'remote';
  if(vote(advance))return 'move';
  if(vote(advance)===false)return 'blocked';
}
export function endpoint(view,memory,plan,evidence){
  let p=view.actor.p;
  for(const {command:d}of plan.path.slice(0,-1))p=at(p,unit[d]);
  const d=plan.path.at(-1).command;
  if(key(at(p,unit[d]))!==plan.name)return;
  const here=plan.path.length===1;
  const q=proposal(here?view:{...view,actor:{...view.actor,p}},d,here?memory:undefined);
  const expectations=Object.fromEntries(fields.map(k=>[k,evidence.read(q,k)]));
  const predictions={};
  for(const reader of approaches){
    const values=Object.fromEntries(fields.map(k=>[k,expectations[k][reader]]));
    predictions[reader]=consequence(values);
  }
  predictions.appearance=consequence({credit:plan.early});
  const revised=fields.filter(k=>expectations[k].answer).map(k=>[k,expectations[k].answer.by]);
  const strength=Math.max(plan.early,plan.ancestral,expectations.remote.supported,expectations.credit.combined);
  return {name:plan.name,description:plan.description,plan,cost:plan.steps,risk:plan.risk,
    restore:plan.back?plan.steps:undefined,first:plan.path[0].command,predictions,revised,strength};
}

export function chooseContact(view,memory,paths,evidence,left,held,c){
  c.windows++;c.paths+=paths.length;
  const ranked=paths.filter(t=>t.steps<=left).sort((a,b)=>
    Number(b.description===held?.description)-Number(a.description===held?.description)||
    b.consensus/(b.risk+b.steps)-a.consensus/(a.risk+a.steps));
  const options=ranked.slice(0,12).map(t=>endpoint(view,memory,t,evidence)).filter(Boolean);
  for(const t of options){
    c[t.cost===1?'impending':'distant']++;
    for(const [,reason]of t.revised){
      c.revised++;if(reason==='joint')c.joint++;if(reason==='child')c.local++;
    }
  }
  const prior=held&&options.find(t=>t.description===held.description&&t.cost<held.steps);
  const keep=prior&&separateRoles([prior],left);
  const r=keep??separateRoles(options,left);
  if(!r){c.declined++;return}
  const {choice:q,proof,classes,conflict,value}=r;
  c.offered++;c.continued+=+!!keep;c.ambiguous+=+conflict;
  return {best:q.plan,first:q.first,value,parents:classes,conflict,continued:!!keep,
    effects:{...proof,revised:q.revised,retained:!!keep}};
}

export function readContact(reading){
  if(reading.kind==='credit'||reading.kind==='loss')return reading.kind;
  if(reading.kind!=='moves'&&reading.kind!=='stays')return;
  return reading.effects?'remote':reading.kind==='moves'?'move':'blocked';
}
export function measureContact(proof,reading,accepted,c){
  if(!accepted){c.missed++;return}
  c.issued++;c.changed+=+proof.changed;
  const actual=readContact(reading);
  if(actual==='credit')c.credit++;
  if(actual==='loss')c.losses++;
  if(proof.projected>1){c.approaches++;return}
  c.arrived++;
  if(!actual){c.unknown++;return}
  c.tested++;c.remote+=+(actual==='remote');
  for(const y of proof.effects.predictions)if(y!=null){
    c.predicted++;c[y===actual?'supported':'refuted']++;
  }
}
