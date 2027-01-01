// Additional observations and one local transition relation. The caller
// supplies no desired role, task, question, source identity or first move.
import {record} from '../atlas/catalogue.mjs';
import {directAccount} from '../atlas/direct.mjs';
import {pairedSurface,layeredWorld,illustrated} from '../atlas/insignia.mjs';
import {locateLayers} from '../atlas/contact-observation.mjs';
import {stamp,step} from '../atlas/pledges.mjs';
import {conditioned} from './conditioned.mjs';
import {assemble,interpret} from './occupation.mjs';

function surface(s,menu,cost,settings){
  if(![1,2,3,4].every(d=>menu.includes(d)))return {lack:'missing-axis'};
  if(cost.available<9||!cost.assess(0,s.w*s.h))return {lack:'sensor-budget'};
  const q=cost.q??directAccount({limit:cost.available});
  let exhausted=false;
  const meter={ask(...args){
    if(cost.available<7||!cost.assess(1)){exhausted=true;return {}}
    return q.ask(...args);
  }};
  const p=pairedSurface(s,menu,meter);
  if(!p||exhausted)return {lack:exhausted?'sensor-budget':'no-paired-participants'};
  const g=layeredWorld(p,meter);
  if(!g||exhausted)return {lack:exhausted?'sensor-budget':'unresolved-correspondence'};
  const signs=illustrated(g,s,meter,true);
  if(exhausted)return {lack:'diagram-budget'};
  const defaultRole=i=>g.tones.flatMap((_,layer)=>i===layer?[]:[{role:'agent',layer}]);
  const supports=signs.map((t,i)=>!t?.support||settings.noDiagram?defaultRole(i):
    t.support.flatMap(({role,layer})=>role==='ground'?[]:[{role,layer}]));
  const laws=signs.map(t=>settings.noContact?1:t?.contact??1);
  const marks=g.destinations.flatMap((site,layer)=>site==null?[]:[{site,layer,role:'agent'}])
    .concat(g.cargo.flatMap((c,layer)=>c.sites.map(site=>({site,layer,role:'cargo'}))));
  const report={relation:'mobility',places:g.cells.map(t=>t.source),step:g.step,
    owners:g.owners.slice(),state:g.initial,laws,supports,marks,
    ties:g.ties.map(({site,receivers})=>({site,receivers}))};
  // The same public swatch may denote a surface and a bearer.
  const echoes=signs.map(t=>settings.noDiagram?[]:g.tones.flatMap((tone,i)=>
    t?.support?.some(a=>a.color===tone)?[i]:[]));
  return {x:{g,report,echoes,settings,denied:new Set()}};
}

const same=(a,b)=>a&&b&&stamp(a)===stamp(b);
function alternative(x,state,op,echoes,cost){
  const i=x.state.turn,site=state.agents[i];
  if(op<0||x.state.boxes!==state.boxes||x.owners[site]!==i||
     !x.marks.some(t=>t.site===site&&t.role==='agent'&&t.layer===i))return;
  const owners=x.step.slice(1).map(a=>x.owners[a[site]]).filter(j=>j>=0&&j!==i);
  if(!owners.length||!cost.assess(1,owners.length))return;
  const term='reasoning.induction.mode';
  const q=cost.q??directAccount({limit:1});
  const counts=q.ask(term,{[term+'#examples']:owners.map(()=>site),[term+'#outcomes']:owners},
    'disputed-underlay').value;
  if(!counts?.length)return;
  const [,other,margin]=counts[0];
  if(!echoes[i].includes(other)||x.state.agents[other]===site)return;
  return {site,other,neighbors:owners,margin,appearedAs:x.supports[i].some(t=>t.layer===other&&t.role==='agent')};
}
function forecast({report:x,echoes},s,command,cost){
  const op=interpret(x,x.state,command);
  if(op==null||!cost.assess(1,3))return;
  const next=step(x,x.state,op,x);
  if(!next)return;
  const under=alternative(x,next,op,echoes,cost);
  const ways=[{effect:'expected',state:next},{effect:'stationary',state:x.state,...under&&{under}}];
  if(op>0){
    const laws=x.laws.slice();
    laws[x.state.turn]*=-1;
    const rival=step(x,x.state,op,{...x,laws});
    if(rival&&!same(rival,next)){
      if(!cost.assess(1,1))return;
      ways.push({effect:'opposed-contact',state:rival});
    }
  }
  return {op,ways,view:{change:'relative-position',from:x.state,ways}};
}
function inspect(x,before,after,{op,ways},cost){
  const r=x.report,s=r.state;
  if(!cost.assess(0,x.g.owners.filter(t=>t>=0).length*x.g.stride**2+ways.length))return {status:'unmeasured',stop:'measurement-budget'};
  const {state:seen,latent}=locateLayers(after.rows,x.g,s);
  if(!seen)return {status:'unmeasured',stop:'unreadable-participants'};
  r.state=seen;
  const observations={actual:seen,latent};
  const accepted=ways.find(t=>same(t.state,seen));
  if(accepted?.effect==='expected')return {...observations,status:'confirmed'};
  const reject=key=>{
    if(x.denied.has(key))return true;
    x.denied.add(key);
    return false;
  };
  const mismatch={...observations,status:'contradicted'};
  if(accepted?.effect==='opposed-contact'&&!x.settings.fixed){
    const i=s.turn;
    if(reject('direction/'+i))return {...mismatch,stop:'unstable-contact'};
    r.laws[i]*=-1;
    return {...mismatch,revision:'contact-direction',participant:i};
  }
  if(accepted?.under&&!x.settings.fixed&&!latent.length){
    const i=s.turn,{site,other,appearedAs}=accepted.under;
    // The refusal is evidence against the first prediction. A later
    // supported crossing must still establish whether the repair worked.
    if(!reject('underlay/'+site)){
      r.owners[site]=other;
      if(!appearedAs)r.supports[i]=[...r.supports[i],{role:'agent',layer:other}];
      return {...mismatch,revision:'disputed-underlay',site,from:i,to:other,provisional:true};
    }
  }
  return {...mismatch,stop:accepted?'unchanged-after-order':'unexpected-participants'};
}

export const createInquiry=options=>movementInquiry(options);
export function movementInquiry({movement={},...other}={},shared,extension){
  record(movement,[],['noDiagram','noContact','fixed','joint','staticHolder','actorsOnly',
    'cargoOnly','noTies','withoutSupport','temporal','personal','instant','qualify','exposure','track','inclusive','observe','disabled','independent','recover','guided','finalSupport','repair']);
  if(Object.values(movement).some(v=>typeof v!=='boolean'))throw Error('Invalid physical control');
  if(movement.personal&&movement.instant)throw Error('Conflicting service hypotheses');
  if(movement.disabled)return conditioned(other,extension);
  return conditioned(other,{
    activate(v,menu,cost){
      const {x,lack}=surface(v.scene,menu,cost,movement);
      if(x)v.available.set('mobility',x);
      else if(shared)shared.measure(v,menu,cost,lack);
      else v.missing.mobility=lack;
      extension?.activate(v,menu,cost);
    },
    measurements:{...extension?.measurements,mobility:shared?[
      (x,...args)=>x.report.pool?shared.forecast(x,...args):forecast(x,...args),
      (x,...args)=>x.report.pool?shared.inspect(x,...args):inspect(x,...args)
    ]:[forecast,inspect]},
    effects:{...extension?.effects,align:(items,context)=>items[0].relation.pool?shared.project(items,context):assemble(items,context,{...movement,direct:!!other.direct})}
  });
}
