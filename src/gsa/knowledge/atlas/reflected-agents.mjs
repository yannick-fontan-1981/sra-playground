// A role can have been assigned to the drawing of a physical participant.
// Reuse the shape comparison for control questions. Rebind the role in
// the opening frame, then let the other roles be inferred again.
import {skeleton} from '../../factors/grounds.mjs';
import {terrain} from '../../factors/terrain.mjs';
import {images,indexWorld,identify} from '../../factors/processes.mjs';
import {RoleDynamics} from '../../factors/role-dynamics.mjs';
import {rivals} from './role-experiment.mjs';
import {measureMark,novelMark} from './projected-signs.mjs';

const same=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]);
const links=g=>g.conditions.map(c=>[c.plates,c.linked.map(t=>t.i)]);
const need=['ordinary physical participant','visible substrate continues under the mark'];

function footing(g,t,uncovered) {
  if(t.corner===g.floor)return 'ground';
  if(!t.corners||uncovered.base.bridges.includes(t.i)||!uncovered.water[t.i])return 'unknown';
  const near=g.step.slice(1).map(axis=>g.cells[axis[t.i]]);
  return near.some(x=>x?.flat&&x.center===t.corner&&g.water[x.i])?'gap':'unknown';
}

// Reject a *joint* interpretation, conditional on the premises. A
// floating participant or a hidden support would reopen the question.
export function inferSources(rows,q,settings={}){
  const supported=i=>need.length+2*i,role=i=>supported(i)+1;
  const premises=need.map((_,i)=>i);
  const rejected=q.ask('inference.rejected',{
    'inference.premises':premises,
    'inference.implications':rows.map((_,i)=>[supported(i),...premises,role(i)]),
    'inference.excluded':settings.dropFooting?[]:rows.flatMap((r,i)=>r.floor==='gap'?[supported(i)]:[])
  },'projected-participant');
  if(!rejected.value)return;
  const choices=rows.map((r,i)=>({...r,excluded:rejected.value.includes(role(i))}));
  const live=choices.filter((r,i)=>!r.excluded&&(i===0||settings.dropGeometry||r.reciprocal));
  const selected=live.length===1&&live[0].floor==='ground'?choices.indexOf(live[0]):-1;
  return {premises:need.slice(),choices,selected};
}

function reassign(g,site,k,menu,settings){
  const t=g.cells[site];
  const tones=g.tones.slice();tones[k]=t.center;
  const frame=skeleton(g.frame.view,undefined,menu,{tones,...(settings.holdContext&&{signal:g.signal})});
  if(!frame||!same(frame.tones,tones))return;
  const next=indexWorld(terrain(frame));
  const expected=g.base.agents.slice();expected[k]=site;
  if(!same(next.base.agents,expected)||!same(next.sites,g.sites)||next.floor!==g.floor||
    !same(next.base.crates,g.base.crates)||!same(next.base.mirrors,g.base.mirrors))return;
  return next;
}

export function distinguishSource(m,menu,open,q,budget,settings,limit){
  const {g,state:s}=m;
  if(s!==g.base||!g.frame?.view||!s.mirrors.length||s.mirrors.length>8||g.count>1024||
    !open.some(t=>!t.from&&!t.receivers.length&&t.sites.length===1))return;
  const span=2*s.mirrors.length*Math.max(g.w,g.h);
  if(q.cost.branches+3>limit||budget.tests<g.count+span)return;
  budget.tests-=g.count;
  const matches=rivals(m,g.cells,open,q,new Set());
  if(!matches.length||matches.length>6||q.cost.branches+matches.length+1>limit||
    !matches.every(t=>t.similar===matches[0].similar))return;
  budget.tests-=span;
  const old=matches[0].similar,k=s.agents.indexOf(old);
  if(k<0||k===s.turn)return;
  const original=images(g,s,true);
  const readings=[{source:old,material:g.tones[k]}],worlds=[g];
  for(const {site}of matches){
    if(budget.tests<g.count*2+span)return;
    budget.tests-=g.count*2+span;
    q.cost.branches++;
    const next=reassign(g,site,k,menu,settings);
    if(!next)return;
    const after=images(next,next.base,true);
    const reverse=original.find(p=>p.from===old&&p.to===site&&
      after.some(t=>t.from===site&&t.to===old&&t.i===p.i));
    const support=footing(g,g.cells[old],next);
    if(readings[0].floor&&readings[0].floor!==support)return;
    readings[0].floor=support;
    readings.push({source:site,material:next.tones[k],floor:footing(next,g.cells[site],g),
      reciprocal:!!reverse,...(reverse&&{via:reverse.i,radius:reverse.radius})});
    worlds.push(next);
  }
  const proof=inferSources(readings,q,settings);
  if(!proof)return;
  proof.participant=k;
  if(proof.selected<=0||settings.observeCasting)return {proof};
  const world=worlds[proof.selected];
  const selected=new RoleDynamics(world,{separate:true,calibrate:true});
  proof.before=links(g);
  proof.after=links(world);
  selected.surface={...m.surface,casting:proof};
  return {proof,selected};
}

// A new mark of the disputed material, away from the original, can
// give evidence for projection. Reserve the test for an unmarked site
// predicted by *all* live laws. Failure retracts this extrapolation,
// independently of movement and selection evidence.
export function anticipateSign(m,forecast,budget,rows) {
  const role=m?.surface?.casting;
  if(!role||role.result||!role.choices[role.selected]?.reciprocal||!forecast)return;
  const prior=role.choices[0];
  const states=new Map();
  for(const i of forecast.indices){
    const {state}=forecast.projections[i];
    states.set(identify(state),state);
  }
  const mark=novelMark(m.g,prior.material,new Set(role.choices.map(x=>x.source)),
    [...states.values()],budget,rows);
  if(mark&&[...states.values()].every(t=>t.agents.includes(mark.from)))return mark;
}
export function verifySign(m,test,rows){
  if(!test||!m?.surface?.casting)return;
  const reading=measureMark(test,rows);
  if(!reading)return;
  const result={site:test.site,from:test.from,expected:test.hue,reading,
    status:reading.matches?'corroborated':'unconfirmed'};
  m.surface={...m.surface,casting:{...m.surface.casting,result}};
  return result;
}
