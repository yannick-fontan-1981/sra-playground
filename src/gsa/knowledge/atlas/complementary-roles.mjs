// A visible opening can pose a problem before the first selection.
// A coloured example and a loose object might be counterparts. A
// matching empty silhouette is evidence independent of their colours.
// No slot, stock, direction, name or entry point is supplied by a host.
import {contains,inside} from '../../factors/scene.mjs';
import {rows} from '../../factors/populations.mjs';
import {expressions} from '../../factors/references.mjs';
import {infer} from '../../factors/expansion.mjs';
import {physical,scopes} from '../../factors/program-trace.mjs';
import {directAccount} from './direct.mjs';
import {opposite,reconcile} from './reading-order.mjs';

const query=cost=>cost.q??directAccount({limit:1});
const cells=t=>[t.a,t.b].join();
const distinct=(a,f)=>new Set(a.map(f)).size;

function fits(example,piece,cost){
  if(example.rectangular||example.mask.length>512||piece.a>=example.a||piece.b>=example.b)return false;
  const width=example.a+2,size=width*(example.b+2);
  if(!cost.test(size)||!cost.assess(1,4*size+piece.area))return;
  const holes=query(cost).ask('appearance.holes',{'appearance.stroke':example.mask},'negative-space').value;
  if(!holes)return;
  return holes.some(h=>{
    if(h.length!==piece.area)return false;
    const x=Math.min(...h.map(i=>i%width)),y=Math.min(...h.map(i=>Math.floor(i/width)));
    const set=new Set(h);
    return piece.mask.every(([u,v])=>x+u<width&&set.has((y+v)*width+x+u));
  });
}

function pairs(prior,parts,cost){
  const term='reasoning.factor.join';
  if(!cost.assess(1,prior.length*parts.length))return;
  // A relation through a common label, not an equality of positions.
  return query(cost).ask(term,{
    [term+'#keys']:[0,0],
    [term+'#first']:prior.map(t=>[t.color,t.i]),
    [term+'#second']:parts.map(t=>[t.color,t.i])
  },'possible-bindings').value;
}

// A separately marked container can anchor an otherwise ambiguous
// expansion. Require distinct surrounding components with the same
// scale and colour, so the background cannot count several times.
function emphasis(scene,e){
  const emphatic=[];
  for(const {name,body}of e.problem.groups){
    const entry=body.find(t=>t.hole!=null);
    if(!entry)continue;
    const t=e.holes[entry.hole].container;
    const corners=[t.x,t.r].flatMap(x=>[t.y,t.s].map(y=>[x,y]));
    const marks=scene.objects.filter(o=>o.area<t.area&&!inside(t.bbox,o.bbox)&&
      corners.filter(p=>contains(o.bbox,p)).length===1);
    if(marks.length===corners.length&&corners.every(p=>marks.some(o=>contains(o.bbox,p)))&&
      distinct(marks,u=>[u.color,u.area,cells(u)].join())===1)emphatic.push(name);
  }
  return emphatic.length===1?emphatic[0]:undefined;
}

function search(problem,cost){
  const b=cost.budget;
  const fan=problem.supply.length+2;
  const n=Math.min(18000,b.search-1,Math.floor(b.edges/fan)-1);
  if(n<=0||!b.walks||!cost.assess(1))return;
  b.walks--;
  const result=infer(problem,n);
  b.search-=result.expanded;
  if(!cost.assess(0,result.expanded*fan)||result.cut)return;
  return result;
}

export function project(problem,solution,cost){
  const limit=Math.min(18000,cost.budget.search,cost.budget.edges);
  if(limit<2||!cost.assess(1))return;
  const route=scopes(problem,solution,null,limit);
  // The interpreter dispatches a read or leaves a frame, at most once
  // per step. Charge a terminal check, even on an unfinished expansion.
  const steps=Math.min(limit,1+route.reads.length+route.calls.length);
  cost.budget.search-=steps;
  if(!cost.assess(0,steps)||route.stop||route.difference!==-1)return;
  return {output:route.output,calls:route.calls.map(t=>t.name),cycles:route.cycles,
    reads:physical(problem,route).used};
}

function solve(scene,e,cost,options,d){
  const p=e.problem;
  if(!cost.assess(0,scene.objects.length*p.groups.length*4))return;
  const anchor=options.noEmphasis?undefined:emphasis(scene,e);
  if(anchor!=null)p.roots=[anchor];
  const linked=p.supply.some(t=>t.reference!=null)||p.groups.some(g=>g.body.some(t=>t.reference!=null));
  if(options.literalsOnly&&linked)return false;
  if(options.ignoreLabels||options.simpleAlignment){
    const free=new Set(p.supply.map((_,i)=>i));
    const bindings=e.members.map((t,i)=>{
      // Directly read the sample as a sequence of available slots.
      if(!options.simpleAlignment)return i;
      const j=[...free].find(v=>t.color===p.expected[v])??free.values().next().value;
      free.delete(j);
      return j;
    });
    return {e,solutions:[{bindings,root:anchor??p.groups[0].name}],anchor,expanded:0,baseline:true};
  }
  const backward=options.compareOrder&&opposite(e,d);
  const forward=sequences(p,cost,linked,options);
  if(!forward)return;
  if(!backward){
    if(!forward.solutions.length)return false;
    return {e,anchor,...forward};
  }
  const reverse=sequences(backward,cost,linked,options);
  if(!reverse)return;
  if(!forward.solutions.length&&!reverse.solutions.length)return false;
  const order=reconcile(scene,e,d,forward.solutions,reverse.solutions,backward,cost);
  if(!order)return;
  return {e,anchor,...order,expanded:forward.expanded+reverse.expanded};
}

function sequences(p,cost,linked,options){
  let result=search(p,cost);
  if(!result)return;
  let expanded=result.expanded;
  if(!result.solutions.length&&linked&&!options.noCycle){
    p.prefixDemand=true;
    result=search(p,cost);
    if(!result)return;
    expanded+=result.expanded;
  }
  const solutions=result.solutions.filter(t=>!t.cycle||!options.noCycle);
  return {solutions,expanded};
}

export function interpretations(scene,cost,options={}){
  const stats={fits:0,joins:0,expressions:0,plans:0};
  const stop=lack=>({lack,stats});
  const plans=[];
  if(!cost.assess(0,scene.objects.length*4))return stop('scene-budget');
  const lines=rows(scene).filter(t=>t.colours>1);
  const vacancies=[...scene.kinds.values()].filter(g=>g.length>1&&g.some(t=>t.container));
  const seen=new Set(),compatibility=new Map();
  for(const cue of lines){
    const d=cue.axis,example=cue.members[0];
    if(!options.noAperture&&example.rectangular)continue;
    const prior=scene.shapes.get(example.shape);
    for(const rack of lines){
      if(rack.axis!==d)continue;
      if(!cost.test())return stop('pair-budget');
      const k=rack.members[0],key=[d,example.shape,k.shape,k.p[1-d]].join(':');
      if(seen.has(key)||k.shape===example.shape)continue;
      seen.add(key);
      const binds=new Set(prior.map(t=>t.color));
      if(!cost.assess(0,prior.length*rack.members.length))return stop('comparison-budget');
      if(rack.members.some(u=>!binds.has(u.color)||prior.some(t=>inside(u.bbox,t.bbox)||inside(t.bbox,u.bbox))))continue;
      if(!options.noAperture){
        const signature=[example.shape,k.shape].join(':');
        if(!compatibility.has(signature))compatibility.set(signature,fits(example,k,cost));
        if(compatibility.get(signature)==null)return stop('missing-interior');
        if(!compatibility.get(signature))continue;
      }
      stats.fits++;
      const matches=pairs(prior,rack.members,cost);
      if(!matches)return stop('missing-join');
      if(distinct(matches,t=>t[0])<2)continue;
      stats.joins++;
      const line=scene.cells.get(cells(k)).filter(u=>u.p[1-d]===k.p[1-d]&&!prior.some(t=>inside(u.bbox,t.bbox)));
      for(const group of vacancies){
        if(!cost.test()||!cost.assess(0,group.length*(1+prior.length)))return stop('slot-budget');
        const locations=group.filter(m=>m.container&&m.p[1-d]!==k.p[1-d]&&!prior.some(t=>inside(m.bbox,t.bbox)));
        if(locations.length<line.length)continue;
        const t=group[0],n=scene.objects.length;
        if(!cost.assess(0,n*(2+prior.length+locations.length)+locations.length**2))return stop('expression-budget');
        const template={sample:example.shape,axis:d,width:k.a,height:k.b,occupied:k.shape,
          placeholder:t.shape,empty:t.kind};
        const e=expressions({old:scene,candidate:k},template);
        if(!e)continue;
        stats.expressions++;
        const plan=solve(scene,e,cost,options,d);
        if(plan==null)return stop('unfinished-search');
        if(!plan)continue;
        plans.push({...plan,axis:d,matches:matches.length,aperture:!options.noAperture});
        stats.plans++;
      }
    }
  }
  if(plans.length!==1)return stop(plans.length?'ambiguous-layout':'no-explanation');
  return {plan:plans[0],stats};
}
