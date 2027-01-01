// A credited episode can suggest a way to provide access. All observations
// precede the credit. A transition with no return image has no visual effect.
// The explanation never gets a game, a route, a target or a policy name.
import {materialUse,passageUse} from './access-checks.mjs';
import {scan} from '../../factors/scene.mjs';
import {extract} from '../../factors/tiling.mjs';
import {surveys,skeleton} from '../../factors/grounds.mjs';
import {terrain} from '../../factors/terrain.mjs';
import {emblems,signature} from '../../factors/marks.mjs';
import {acceptAccess} from './access-message.mjs';
import {acceptMotion} from './motion-message.mjs';

const equal=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
const occupied=(s,i)=>s.agents.includes(i)||s.crates.includes(i);
const asSet=(a,b)=>a.length===b.length&&a.every(i=>b.includes(i));
const uniform=(x,y)=>equal(x.agents,y.agents)&&asSet(x.crates,y.crates)&&asSet(x.bridges,y.bridges);
const fields=s=>[s.agents,s.crates,s.bridges,s.threats,s.mirrors];
const measured=s=>s&&fields(s).every(Array.isArray);
const safe=(s,n)=>s.agents.length===1&&!s.mirrors.length&&!s.threats.length&&
  fields(s).every(v=>v.every(i=>Number.isSafeInteger(i)&&i>=0&&i<n));
const only=items=>items.length===1?items[0]:undefined;
function pattern(g,frame,i){
  const p=g.m.cells[i];
  return extract(frame,p.x,p.y,g.m.stride).code;
}
const step=(g,i,j)=>Math.abs(g.m.cells[i].p[0]-g.m.cells[j].p[0])+Math.abs(g.m.cells[i].p[1]-g.m.cells[j].p[1])===1;
// An isolated translation can distinguish a push, a pull and an exchange.
// Do not identify a long shift of a chain with the jump of a single object.
function axial(g,a,b){
  const x=a.agents[0],y=b.agents[0];
  if(!step(g,x,y)||a.crates.length!==b.crates.length)return;
  const lost=only(a.crates.filter(i=>!b.crates.includes(i)));
  const added=only(b.crates.filter(i=>!a.crates.includes(i)));
  if(lost==null||added==null)return;
  const stride=y-x;
  const initial=(lost-x)/stride,final=(added-x)/stride;
  if(!step(g,x,lost)||![-1,1].includes(initial)||!(final===0||final===initial+1)||
    final===2&&!step(g,y,added))return;
  return {initial,final};
}
function costFor(limit){
  const {left,branches}=limit,spent={branches:0,tests:0,edges:0};
  function spend(n,tests,edges){
    if(n+spent.branches+branches>32||tests+spent.tests>left.tests||edges+spent.edges>left.edges)return false;
    spent.branches+=n;spent.tests+=tests;spent.edges+=edges;
    return true;
  }
  return {spend,spent};
}

// Require a measured disappearance paired with K's support reading,
// subsequent entry and departure, then the visible persistence of the
// substitute. Once observed, a later unoccluded reversal cancels the claim.
export function conversion(g,history){
  const candidates=[];
  for(const [j,t]of history.entries()){
    const {before,after,a,b}=t;
    for(const c of candidates){
      if(c.rejected)continue;
      if(b.agents.includes(c.site)&&a.agents[0]!==b.agents[0]&&c.enter==null)c.enter=j+1;
      if(occupied(b,c.site))continue;
      if(!b.bridges.includes(c.site)||pattern(g,after,c.site)!==c.after)c.rejected=true;
      else if(c.enter&&a.agents.includes(c.site)&&!c.leave)c.leave=j+1;
    }
    if(b.crates.length+1!==a.crates.length)continue;
    const i=only(b.bridges.filter(z=>!a.bridges.includes(z)));
    if(i==null||!t.supports.includes(i)||!g.water[i]||occupied(a,i)||occupied(b,i))continue;
    const old=pattern(g,before,i),now=pattern(g,after,i);
    if(old!==now&&g.m.cells[i].code===old)candidates.push({site:i,before:old,after:now,changed:j+1});
  }
  const live=candidates.filter(c=>!c.rejected&&c.leave);
  return {candidates,live:live.length&&live.every(c=>c.before===live[0].before&&c.after===live[0].after)?live[0]:null};
}

// Test the same transition against empty, partly and fully occupied
// marks. Only an unoccluded change followed by actual entry qualifies.
// Covariation does not prove every mark necessary or the actor ineligible.
export function access(g,history,sites,i){
  const full=s=>sites.every(x=>s.crates.includes(x));
  const old=g.m.cells[i].code;
  let change,entered;
  for(const [j,{before,after,a,b}]of history.entries()){
    if(!full(a)&&full(b)&&!occupied(a,i)&&!occupied(b,i)){
      const was=pattern(g,before,i),now=pattern(g,after,i);
      if(was!==old||now===old)return;
      if(change&&change.after!==now)return;
      change={before:was,after:now,changed:j+1};
      entered=undefined;
    }
    if(!occupied(b,i)){
      const actual=pattern(g,after,i);
      if(actual!==(change&&full(b)?change.after:old))return;
    }
    if(!change||entered||!full(a)||!full(b)||occupied(a,i)||b.agents[0]!==i)continue;
    if(step(g,a.agents[0],i)&&pattern(g,before,i)===change.after)entered=j+1;
  }
  if(entered)return {...change,entered};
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