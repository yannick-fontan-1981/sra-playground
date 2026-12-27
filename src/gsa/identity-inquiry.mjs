import book from './identity-principles.json' with {type:'json'};
import {scan, at, unit, key} from './factors/scene.mjs';
import {observeCentre} from './grid-inquiry.mjs';
import {Knowledge} from './knowledge.mjs';

export {book};
export const contrastBook={...book,rules:[...book.rules,
  {id:'independent-control',when:['shared-motion','moves-alone','covers-responses'],then:'prefer-source'}]};


const pixel=(frame,[x,y])=>frame[y]?.[x];
const id=t=>key(t.centre)+'/'+t.d;
const direction=c=>Number(c.slice(6));
const target=(body,c)=>at(body.centre,unit[direction(c)],body.d);
export const inverse=c=>'ACTION'+[0,2,1,4,3][direction(c)];

function stable(before,after,{centre:[x,y],d}){
  const r=Math.floor(d/2);
  for(let j=y-r;j<=y+r;j++) for(let i=x-r;i<=x+r;i++)
    if(before[j]?.[i]===undefined || before[j][i]!==after[j]?.[i])return false;
  return true;
}

// A new location alone does not imply motion. Require disappearance at the
// source, arrival at the target, and a carried contrasting centre.
export function transports(before,after,command){
  if(!/^ACTION[1-4]$/.test(command))return [];
  const results=[];
  for(const t of scan(before).objects){
    if(t.a!==t.b||t.a<3||t.a%2===0||t.area<t.a*t.b/3)continue;
    const body={centre:t.p,d:t.a};
    const dest=target(body,command);
    const mark=pixel(before,t.p);
    if(mark===t.color||pixel(after,t.p)===mark||pixel(after,dest)!==mark||pixel(before,dest)===mark)continue;
    let carried=0;
    for(const [i,j] of t.mask){
      const p=[t.x+i,t.y+j],q=at(p,unit[direction(command)],body.d);
      if(pixel(after,p)!==t.color && pixel(before,q)!==t.color && pixel(after,q)===t.color)carried++;
    }
    if(2*carried>=t.area)results.push({...body,dest,carried,area:t.area});
  }
  return results;
}

// A rectangular fragment can have a contrasting isolated tip along its
// short dimension. Test the composite shape before and after translation.
function composites(rows){
  const scene=scan(rows), tips=new Map(scene.objects.filter(t=>t.area===1).map(t=>[key(t.p),t.color]));
  const result=[];
  for(const t of scene.objects){
    const d=Math.max(t.a,t.b);
    if(d%2===0||d<3||Math.abs(t.a-t.b)!==1||t.area<d)continue;
    const h=(d-1)/2;
    for(const sign of [-1,1]){
      const tip=t.a===d?[t.p[0],sign<0?t.y-1:t.s+1]:[sign<0?t.x-1:t.r+1,t.p[1]];
      if(!tips.has(key(tip)))continue;
      const centre=at(tip,t.a===d?[0,-sign]:[-sign,0],h);
      if(pixel(rows,centre)===t.color)
        result.push({centre,d,color:t.color,mark:tips.get(key(tip)),area:t.area});
    }
  }
  return result;
}

export function recoverMotion(before,after,command,readers=[]){
  const direct=transports(before,after,command);
  if(direct.length)return direct;
  if(readers.includes('arrival')){
    const reversed=transports(after,before,inverse(command));
    if(reversed.length)return reversed.map(m=>({...m,centre:m.dest,dest:m.centre,via:'arrival'}));
  }
  if(!readers.includes('composite'))return [];
  const destinations=composites(after),out=[];
  for(const t of composites(before)){
    const dest=target(t,command);
    if(pixel(before,dest)===t.color||pixel(after,t.centre)===t.color)continue;
    if(destinations.some(m=>m.d===t.d&&m.area===t.area&&m.color===t.color&&m.mark===t.mark&&key(m.centre)===key(dest)))
      out.push({...t,dest,via:'composite'});
  }
  return out;
}

export function readResponse(before,plan,command,after,credit=false,readers=[]){
  if(!/^ACTION[1-4]$/.test(command))throw Error('direction required');
  if(credit||!after?.length||before.length!==after.length||before.some((r,i)=>r.length!==after[i]?.length))
    return {command,state:'boundary',motions:[]};
  const anchor=plan.anchor;
  const motions=recoverMotion(before,after,command,readers);
  const state=anchor&&plan.candidates.some(c=>c.command===command)
    ?observeCentre(plan,command,after):'unreadable';
  if(state==='step'&&!motions.some(t=>id(t)===id(anchor)))
    motions.push({centre:anchor.centre,d:anchor.d,dest:target(anchor,command),via:'grid'});
  return {command,state,motions,stable:!!anchor&&stable(before,after,anchor)};
}

// Ground a finite set of positive rules in the existing revisable proof graph.
export function inferIdentity(scope,facts,rules=book.rules){
  if(!scope||rules.length>32)throw Error('invalid identity inquiry');
  const memory=new Knowledge(),claims=new Map();
  function claim(term){
    if(!claims.has(term))claims.set(term,memory.expect({scope,subject:'binding',relation:'has',object:term}));
    return claims.get(term);
  }
  const roots=facts.map(([term,ref])=>memory.justify(claim(term),true,{ref,kind:'public-response'}));
  for(const r of rules)memory.justify(claim(r.then),true,{ref:r.id,kind:'rule'},r.when.map(claim));
  const holds=term=>claims.has(term)&&memory.status(claims.get(term)).state==='supported';
  const report=()=>({supported:[...claims.keys()].filter(holds),
    fired:rules.filter(r=>r.when.every(holds)).map(r=>r.id),
    missing:rules.filter(r=>!holds(r.then)).map(r=>[r.id,r.when.filter(t=>!holds(t))])});
  return {memory,roots,claims,holds,report};
}

// Trials must be independent interventions from the same public opening.
// A stable region can be a useful reference AND the wrong actor.
export function diagnoseIdentity(before,plan,trials,policy=book){
  const readings=[],frames=new Map();
  for(const {command,after,credit} of trials){
    if(readings.some(r=>r.command===command))throw Error('duplicate intervention');
    const reading=readResponse(before,plan,command,after,credit,policy.readers);
    readings.push(reading);
    if(reading.state!=='boundary')frames.set(command,after);
  }
  const anchor=plan.anchor;
  const moves=readings.flatMap(r=>r.motions.map(m=>({...m,command:r.command})));
  const sources=new Set(moves.map(id));
  // A passenger may move on some commands. Require a contrast in which
  // the candidate moves alone AND participation in every observed movement.
  const active=readings.filter(r=>r.motions.length);
  const winner=moves.find(t=>active.some(r=>r.motions.length===1&&id(r.motions[0])===id(t))&&
    active.every(r=>r.motions.some(m=>id(t)===id(m))));
  const compare=policy.rules.some(r=>r.when.includes('shared-motion'));
  const evidence=compare&&sources.size>1&&winner?[
    ['shared-motion',active.filter(r=>r.motions.length>1).map(r=>r.command).join('+')],
    ['moves-alone',active.find(r=>r.motions.length===1).command],
    ['covers-responses',active.map(r=>r.command).join('+')]]:[];
  const preference=inferIdentity('compare/'+JSON.stringify([...sources]),evidence,policy.rules);
  const body=sources.size===1?moves[0]:preference.holds('prefer-source')?winner:undefined;
  const selected=body?moves.filter(m=>id(m)===id(body)):[];
  const accepted=readings.filter(r=>r.state!=='boundary');
  const facts=[...evidence],stops=[];
  const refs=accepted.map(r=>r.command).join('+');
  if(accepted.length && accepted.every(r=>r.stable))facts.push(['stable-patch',refs]);
  if(body){
    for(const m of selected)facts.push(['translated',m.command]);
    if(new Set(selected.map(m=>m.command)).size>1)facts.push(['replicated',refs]);
    if(anchor&&Math.max(...anchor.centre.map((v,i)=>Math.abs(v-body.centre[i])))>=(anchor.d+body.d)/2){
      facts.push(['separate-source',refs],['independent-motion',body.command]);
    }
    for(const r of accepted)if(!r.motions.length&&
      (stable(before,frames.get(r.command),body)||(anchor&&id(anchor)===id(body)&&r.state==='stay')))
      stops.push(r.command);
  }
  if(stops.length||(!body&&!sources.size&&accepted.some(r=>r.state==='stay')))
    facts.push(['stationary',stops.join('+')||refs]);
  const graph=inferIdentity(JSON.stringify([anchor?.centre,body?.centre,refs]),facts,policy.rules);
  const revised=graph.holds('rebind');
  const actor=body&&(revised||!anchor||id(anchor)===id(body))&&graph.holds('mobile')
    ?{centre:body.centre,d:body.d}:null;
  return {readings,facts,...graph.report(),actor,blocked:graph.holds('blocked')?stops:[],
    conflict:sources.size>1&&!body,goal:sources.size>1&&!body?'isolate source':graph.holds('misbound')&&!revised?
      'replicate motion':actor?'predict motion':'seek independent displacement'};
}
