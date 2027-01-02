// A receiver and an already engaged receiver can differ only in their
// filling. Ask if the larger inventory could account for ALL appearances.
// Never infer membership from a later choice or from a level transition.
import {skeleton} from '../../factors/grounds.mjs';
import {terrain} from '../../factors/terrain.mjs';
import {RoleDynamics} from '../../factors/role-dynamics.mjs';
import {images,indexWorld} from '../../factors/processes.mjs';
import {geometry} from './surface-facts.mjs';
import {describe} from './reachable.mjs';
import {components} from './walking-regions.mjs';
import {membership} from './admission-services.mjs';

// Control only. Keep the ordinary readings, movement and other
// revisions, but withdraw the conclusion about simultaneous exchange.
class FixedInteraction extends RoleDynamics{
  receive(projection,observed){
    const prior=this.g.simultaneous,operation=this.g.relation.op;
    const answer=super.receive(projection,observed);
    if(this.g.simultaneous!==prior){
      this.g.simultaneous=prior;
      delete this.g.jointRefusal;
      delete answer.concurrent;
      answer.revised=this.g.relation.op!==operation;
    }
    return answer;
  }
}

export function prefer(options,cost,o={},overlay){
  if(!options.length||!cost.assess(0,4*options.length))return;
  const best=Math.max(...options.map(t=>t.links));
  const tied=options.filter(t=>t.links===best);
  const score=t=>o.oppositeOrientation?-t.shared:t.shared;
  const support=Math.max(...tied.map(score));
  const top=tied.filter(t=>score(t)===support);
  const facts={'alternate-reading':true,'common-outline':true,'hollow-and-solid':!overlay,
    ...overlay&&{'same-boundary':true,'residual-obligation':true,'separate-mechanism':true},
    'same-role-count':true,'simultaneous-explanation':true,
    'strict-preference':top.length===1,
    'joint-access':!o.noAffinityOfAccess&&tied.length>1&&top.length===1,
    'differential-control':tied.length===1&&best>0};
  const proof=membership(facts,cost,o);
  if(!proof)return;
  const selected=proof.supported&&!o.passive&&!o.unlinked?top[0]:null;
  return {proof,selected};
}

// Each attempted reading consumes a branch. If the enumeration is cut,
// a locally unique winner does not establish preference over unseen rivals.
export function candidates(g,menu,cost,marks,sites,palette,Model,accounts){
  const pay=n=>cost.assess(0,n);
  const choices=[];
  const n=sites.length-1;
  const indices=Array.from({length:n},(_,i)=>i);
  for(;;){
    if(!pay(marks.length+n))return;
    const bodies=new Set(indices.map(i=>marks[i]));
    const tones=[g.frame.bodies[0].center,...Array.from(bodies,t=>t.center)];
    const extra=marks.filter(t=>!bodies.has(t)).map(t=>t.i);
    for(const signal of palette){
      if(!cost.assess(1,12*g.count+4*g.reflectors.length*Math.max(g.w,g.h)))return;
      const parsed=skeleton(g.frame.view,undefined,menu,{tones,signal,goal:g.goal});
      if(!parsed||parsed.bodies.length!==sites.length||
        parsed.bodies.slice(1).some(t=>!bodies.has(g.cells[t.i])))continue;
      const m=new Model(indexWorld(terrain(parsed)),{separate:true,calibrate:true});
      const report=describe(m);
      if(!report||m.g.sites.length!==sites.length||sites.some(t=>!m.g.sites.includes(t.i)))continue;
      const pairs=images(m.g,m.state,true);
      if(!pay(extra.length*(pairs.length+1)))return;
      if(accounts){
        const accepted=accounts(m,extra,pairs,pay);
        if(accepted==null)return;
        if(!accepted)continue;
      }else if(!extra.every(i=>pairs.some(t=>t.to===i&&m.state.agents.includes(t.from))))continue;
      if(!pay(6*g.count))return;
      const label=components(geometry(report),m.state,pay);
      if(!label)return;
      const origin=label[m.state.agents[0]];
      const shared=m.state.agents.filter(p=>origin>=0&&label[p]===origin).length;
      const links=m.g.conditions.reduce((sum,c)=>sum+c.linked.length,0);
      choices.push({m,report,links,shared,extra});
    }
    let i=n-1;
    while(i>=0&&indices[i]===marks.length-n+i)i--;
    if(i<0)break;
    indices[i]++;
    for(let j=i+1;j<n;j++)indices[j]=indices[j-1]+1;
  }
  return choices;
}

export function reconstruct(x,menu,cost,o={}){
  if(!x?.m||x.m.version||o.noLatent||o.noRecount)return;
  const {g}=x.m;
  if(!g.frame||!g.reflectors.length||!g.sites.length||!menu.includes(6)||!menu.includes(5))return;
  if(!cost.assess(0,g.count))return;
  const sites=g.cells.filter(t=>t.corner===g.goal);
  const mixed=sites.some(t=>t.flat);
  if(sites.length<=g.sites.length||!sites.some(t=>!t.flat))return;
  let overlay;
  if(!mixed){
    if(!o.overlayRole||!cost.assess(0,sites.length*(g.sites.length+g.gates.length+1)))return;
    const extra=sites.filter(t=>!g.sites.includes(t.i));
    if(!extra.length||!extra.every(t=>g.gates.some(q=>q.i===t.i&&q.dir)))return;
    overlay=extra.map(t=>t.i);
  }
  if(!cost.assess(0,2*g.count))return;
  const marks=g.cells.filter(t=>t!==g.frame.bodies[0]&&t.center!==g.floor&&
    t.center!==t.corner&&t.axial===t.ends.length&&!t.enclosed);
  if(marks.length<sites.length)return;
  // A mark already explained solely by an instrument is weak evidence
  // for a control convention. Require a second, independent occurrence.
  if(!cost.assess(0,g.reflectors.length))return;
  const assigned=new Set(g.reflectors.map(t=>t.i));
  const palette=[...new Set(g.cells.filter(t=>!t.flat&&t.corner!==g.floor&&t.corner!==g.goal&&
    (o.allSignals||!assigned.has(t.i)))
    .map(t=>t.corner))];
  if(!palette.length)return;
  const choices=candidates(g,menu,cost,marks,sites,palette,o.fixedInteraction?FixedInteraction:RoleDynamics);
  if(!choices)return;
  const pick=prefer(choices,cost,o,overlay);
  if(!pick)return;
  const {selected,proof}=pick;
  const latent={...overlay&&{overlay},prior:g.sites.length,possible:sites.length,proof,
    considered:choices.map(({links,shared,extra})=>({links,shared,extra})),
    applied:!!selected};
  if(selected){
    const {m,extra}=selected;
    if(o.assumeInteraction)m.g.simultaneous=true;
    latent.extra=extra;
    m.surface=x.m.surface;
    x.m=m;
    x.report=o.assumeInteraction?describe(m):selected.report;
  }
  return {latent};
}
