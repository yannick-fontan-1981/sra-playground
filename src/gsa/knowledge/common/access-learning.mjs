// A credited episode can suggest a way to provide access. All observations
// precede the credit. A transition with no return image has no visual effect.
// The explanation never gets a game, a route, a target or a policy name.
import {materialUse,passageUse} from './access-checks.mjs';
import {scan} from '../../factors/scene.mjs';
import {axial,conversion,access} from './access-effects.mjs';
export {conversion,access};
import {surveys,skeleton} from '../../factors/grounds.mjs';
import {terrain} from '../../factors/terrain.mjs';
import {emblems,signature} from '../../factors/marks.mjs';
import {acceptAccess} from './access-message.mjs';
import {acceptMotion} from './motion-message.mjs';

const equal=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
const asSet=(a,b)=>a.length===b.length&&a.every(i=>b.includes(i));
const uniform=(x,y)=>equal(x.agents,y.agents)&&asSet(x.crates,y.crates)&&asSet(x.bridges,y.bridges);
const fields=s=>[s.agents,s.crates,s.bridges,s.threats,s.mirrors];
const measured=s=>s&&fields(s).every(Array.isArray);
const safe=(s,n)=>s.agents.length===1&&!s.mirrors.length&&!s.threats.length&&
  fields(s).every(v=>v.every(i=>Number.isSafeInteger(i)&&i>=0&&i<n));
const only=items=>items.length===1?items[0]:undefined;
function costFor(limit){
  const {left,branches}=limit,spent={branches:0,tests:0,edges:0};
  function spend(n,tests,edges){
    if(n+spent.branches+branches>32||tests+spent.tests>left.tests||edges+spent.edges>left.edges)return false;
    spent.branches+=n;spent.tests+=tests;spent.edges+=edges;
    return true;
  }
  return {spend,spent};
}

const pair=t=>t?{before:t.before,after:t.after}:null;
function proof(x){
  if(!x)return null;
  const {site,before,after,...evidence}=x;
  return evidence;
}

export function explain(opening,history,limit,direct=false){
  const {spend,spent}=costFor(limit);
  const stop=(why,extra={})=>({why,spent,...extra});
  if(!history.length||!history.some(t=>t.a.crates.length))return stop('no-contact');
  const {frame,menu}=opening,h=frame.length,w=frame[0].length;
  if(history.some(t=>t.after.length!==h||t.after.some(row=>row.length!==w))||
    !menu||![1,2,3,4].every(x=>menu.includes(x)))return stop('no-frame');
  if(!spend(1,2,2*h*w))return stop('budget');
  const view=only([...surveys(scan(frame))]);
  const grid=view&&skeleton(view,undefined,menu);
  if(!grid?.bodies?.length)return stop('ambiguous-grid');
  const g=terrain(grid),d=g.m.stride;
  if(d>24||!g.gates.length||!g.conditions.length||!g.base.crates.length||
    g.base.agents.length!==1||g.tones.length!==1||!uniform(g.base,history[0].a))return stop('unbound');
  const options=g.conditions.filter(c=>c.plates.length&&c.linked.some(p=>!p.open));
  const width=options.reduce((n,c)=>n+c.linked.length,0);
  if(!width)return stop('no-differential');
  const n=history.length;
  if(!spend(1+width,4+n*(width+2),12*g.count+n*(6*g.base.crates.length+(3+width*4)*d*d)))return stop('budget');
  const shifts=new Map();
  for(const [j,{a,b}]of history.entries()){
    if(!safe(a,g.count)||!safe(b,g.count)||j&&!uniform(a,history[j-1].b))return stop('broken-continuity');
    const shift=axial(g,a,b);
    if(shift)shifts.set(JSON.stringify(shift),shift);
  }
  const shift=only([...shifts.values()]);
  if(!shift)return stop('unsettled-motion');
  const m=emblems(g.m);
  const label=sites=>signature(m,sites.map(i=>m.cells[i]));
  const actor=label(g.base.agents),cargo=label(g.base.crates);
  if(!actor||!cargo||actor===cargo||Number(actor.split('/')[0])!==g.tones[0])return stop('ambiguous-roles');
  const material=(direct?materialUse:conversion)(g,history),marks=[];
  for(const c of options){
    if(!history.some(t=>c.plates.every(x=>t.b.crates.includes(x))))continue;
    for(const p of c.linked){
      if(p.open)continue;
      const mark=label(c.plates);
      if(!mark||mark===actor||mark===cargo)continue;
      const passage=(direct?passageUse:access)(g,history,c.plates,p.i);
      marks.push({mark,passage});
    }
  }
  const proved=marks.filter(t=>t.passage);
  const link=only(proved.length?proved:marks);
  const observations={conversion:proof(material.live),passage:proof(link?.passage),
    rejected:material.candidates.filter(t=>t.rejected).length};
  if(!link||!material.live&&!link.passage)return stop('insufficient-witness',{observations});
  const candidate={actor,cargo,mark:link.mark,stride:d,conversion:pair(material.live),passage:pair(link.passage)};
  const warrant={...shift,sign:g.tones[0]};
  return {spent,observations,candidate,warrant};
}

// Compact public measurements only. Neither routes nor decisions from the
// historical specialist can reach this extractor. Measurements are bounded
// within a level and the entire buffer is destroyed at every boundary.
export function acquireAccess(direct=false){
  let opening,history=[],missing,known,disputed=false;
  function clear(){opening=missing=undefined;history=[]}
  function observe(input,reply,record){
    if(reply.credit){
      const v=missing?{why:missing,spent:{branches:0,tests:0,edges:0}}:
        explain(opening,history,record.review.cost,direct);
      const {candidate,warrant,...evidence}=v;
      if(candidate){
        const next={candidate,warrant};
        if(known&&JSON.stringify(known)!==JSON.stringify(next))disputed=true;
        else known=next;
      }
      clear();
      return {...evidence,retained:!!candidate&&!disputed,disputed};
    }
    if(missing)return;
    const r=only(record.review.reads.filter(t=>t.relation==='mobility'));
    const f=only(record.applied.forecasts.filter(t=>t.from?.agents));
    if(r?.actual&&f&&(!measured(r.actual)||!measured(f.from)||!f.ways?.every(t=>measured(t.state))))
      missing='different-representation';
    else if(!f||!r?.actual||r.status!=='confirmed'||r.obscured?.some(t=>t.used)||
      !f.ways.some(t=>uniform(t.state,r.actual)))missing='unmeasured';
    else if(history.length>=160)missing='window';
    if(missing){history=[];opening=undefined;return}
    if(!opening)opening={frame:input.frame,menu:input.menu};
    history.push({before:input.frame,after:reply.frame,a:f.from,b:r.actual,
      supports:r.supports?.map(t=>t.site)??[]});
  }
  function release(message){
    if(!known||disputed)return null;
    const motion=acceptMotion(message),x=only(motion.effects),r=known.warrant;
    if(!x||motion.population.length!==1||x.sign!==r.sign||x.initial!==r.initial||
       x.final!==r.final||x.area!==null||x.range!==null||x.chain!==null)return null;
    return acceptAccess({...known.candidate,motion});
  }
  return Object.freeze({observe,release,boundary:clear});
}