// Rebind an outcome by its arguments, keeping evidential scope.
// The same search can serve a rendezvous, an appearance class of
// destinations or a family of assignments. No coordinates cross scenes.
import {mode,unit,at,move} from './scene.mjs';
import {distinct} from './collections.mjs';
import {frequent} from './effects.mjs';
import {regularField} from './role-field.mjs';

const shape=t=>({rectangular:t.rectangular,aspect:t.a/t.b,colour:t.color});
const similar=(t,prior)=>t.rectangular===prior.rectangular&&t.a/t.b===prior.aspect;
const order=(a,b)=>a.p[0]-b.p[0]||a.p[1]-b.p[1];

export function outcomeFrom(plan,extend){
  if(plan.route?.length!==1||!plan.terms?.length)return;
  const endpoint=extend&&['contact','correspondence'].includes(plan.relation)&&plan.terms.length===2;
  const outcome=endpoint?'arrival':plan.outcome;
  if(!outcome)return;
  const terms=(endpoint?plan.terms.slice(0,1):plan.terms.slice()).sort(order),first=terms[0];
  if(!terms.every(t=>t.kind===first.kind))return;
  const roles=terms.map(t=>plan.bodies.find(b=>b.t.i===t.i));
  if(roles.some(r=>!r?.observation?.moves||!r.rate))return;
  const substrate=mode(roles.map(r=>frequent(r.observation.floor)).filter(v=>v!=null));
  if(substrate==null||substrate===first.color)return;
  const stride=mode(roles.map(r=>r.rate/first.scale)),signs=roles.map(r=>r.sign.slice());
  if(endpoint){
    const target=plan.terms[1];
    if(plan.bodies.some(t=>t.t.i===target.i)||target.color===substrate)return;
    return {outcome,signs,substrate,stride,...shape(first),target:{...shape(target),size:target.scale/first.scale}};
  }
  return {outcome,signs,substrate,stride,...shape(first)};
}

export function bindOutcomes(prior,field,targets){
  const primary=field.groups[0];
  if(prior.outcome==='common')return [{common:[primary]}];
  if(prior.outcome==='arrival'){
    const choices=distinct(targets.map(t=>field.site(t.p)).filter(i=>i!=null));
    if(choices.length)return [{assignments:primary.map(i=>[i,choices])}];
  }
  return [];
}
function targetSet(s,prior,subjects){
  if(!prior.target)return [];
  const candidates=s.objects.filter(t=>!subjects.includes(t)&&t.color!==prior.substrate&&
    similar(t,prior.target)&&t.scale===prior.target.size*subjects[0].scale);
  const same=candidates.filter(t=>t.color===prior.target.colour);
  return same.length?same:candidates.length===1?candidates:[];
}
export function sceneBinding(s,menu,prior,extend=false){
  if(!menu.some(move))return;
  const adaptable=extend&&prior.outcome==='common'&&prior.signs.every(p=>String(p)===String(prior.signs[0]));
  const candidates=[...s.kinds.values()].filter(rows=>(rows.length===prior.signs.length||
    adaptable&&rows.length>1&&rows.length<=4)&&rows.every(t=>similar(t,prior)&&t.color!==prior.substrate));
  const same=candidates.filter(rows=>rows[0].color===prior.colour);
  const choices=same.length?same:candidates;
  if(choices.length!==1)return;
  const subjects=choices[0].slice().sort(order);
  const stride=prior.stride*subjects[0].scale;
  const targets=targetSet(s,prior,subjects);
  if(prior.target&&!targets.length)return;
  let substrate=prior.substrate;
  if(extend&&Number.isSafeInteger(stride)){
    const surfaces=subjects.flatMap(t=>unit.slice(1).map(d=>s.label(at(t.p,d,stride))?.color))
      .filter(x=>x!=null&&x!==subjects[0].color&&!targets.some(t=>t.color===x));
    // Treat a consistent replacement as evidence for a new substrate.
    if(surfaces.length>=3&&distinct(surfaces).length===1)substrate=surfaces[0];
  }
  const field=regularField(s,subjects,stride,substrate,menu,targets);
  if(!field||(!field.linked.length&&field.groups.length===1))return;
  const lead=field.groups[0];
  const signs=field.places.map((_,i)=>(lead.includes(i)?prior.signs[i]??prior.signs[0]:[1,1]).slice());
  const state={mode:0,places:field.places};
  const goals=bindOutcomes(prior,field,targets);
  if(!goals.length)return;
  const merge=prior.outcome==='common'?[lead]:[];
  return {state,signs,field,goals,colours:field.colours,merge,forbidden:new Set(),repairs:0};
}
