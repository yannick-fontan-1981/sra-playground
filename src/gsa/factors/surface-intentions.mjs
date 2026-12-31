// A direct arrival and a complete visit are separate explanations.
// Seek a joint plan while both are possible. The response tells us
// which marks follow the address and which record a prior interaction.
import {tour} from './itinerary.mjs';
import {scan} from './scene.mjs';
import {indicatedSurfaces,indicatedCourses,nextIndications} from './surface-indications.mjs';
import {inferSurfaces,inspectMove,pigments,siteAt,surfaceBounds} from './surface-roles.mjs';
import {agrees} from './public-learner.mjs';

const empty=()=>({expanded:0,limited:false,proposals:0});
export function initialise(surface){
  const current=surface.roles.source.i;
  return {...surface,current,marks:surface.roles.source.marks,
    visited:new Set([current]),denied:new Map(),trail:[],memory:'unsettled',active:true};
}
function scenarios(world,menu,remaining,meter,options){
  const {current:start,roles,visited,edges,g,denied}=world;
  const valid=edges.map((list,i)=>list.filter(t=>menu.includes(t.command.d)&&!denied.get(i)?.has(t.to)));
  if(world.indication)return indicatedCourses(world,valid,remaining,meter,options);
  const candidates=[];
  for(const goal of roles.goals){
    if(goal===start)continue;
    function propose(required,scope){
      if(meter.proposals>=surfaceBounds.proposals||meter.expanded>=surfaceBounds.expansions){
        meter.limited=true;return;
      }
      meter.proposals++;
      const graph=required.length?valid.map(list=>list.filter(e=>!visited.has(e.to))):valid;
      const result=tour({edges:graph,start,goal,required,limit:remaining,propagate:true,
        meter,budget:surfaceBounds.expansions-meter.expanded});
      if(!result?.path.length)return;
      const path=result.path;
      const touched=new Set([...visited,...path.map(e=>e.to)]).size;
      candidates.push({goal,path,scope,touched,complete:touched===g.cells.length});
    }
    if(!options.completeOnly&&world.memory!=='persistent')propose([],'arrival');
    if(!options.arrivalOnly&&world.memory!=='released'){
      const rest=g.cells.filter(t=>!visited.has(t.i)).map(t=>t.i);
      if(rest.length&&rest.length<=remaining)propose(rest,'visit');
    }
  }
  // Pay for the extra obligations only when still plausible. An
  // unvisited site need not be relevant to a mere change of selection.
  candidates.sort((a,b)=>Number(!options.arrivalOnly&&world.memory==='unsettled')*
    (Number(b.complete)-Number(a.complete))||a.path.length-b.path.length);
  return candidates;
}
export function nextCourse(world,menu,remaining,meter,options={}){
  if(!world.active)return;
  const suffix=world.suffix;
  if(suffix?.path.length&&suffix.path.length<=remaining&&menu.includes(suffix.path[0].command.d)&&
    (!world.indication||world.indication.offered.includes(suffix.path[0].to))&&
    suffix.path[0].to!==world.current&&suffix.memory===world.memory)
    return {...suffix,resumed:true};
  const plans=scenarios(world,menu,remaining,meter,options);
  if(!plans.length)return;
  const [best]=plans;
  const rival=plans.find(p=>!agrees(p.path[0].command,best.path[0].command));
  return {...best,memory:world.memory,...rival&&{alternative:{
    scope:rival.scope,command:rival.path[0].command,length:rival.path.length,goal:rival.goal}}};
}
const block=(w,to)=>{
  if(!w.denied.has(w.current))w.denied.set(w.current,new Set());
  w.denied.get(w.current).add(to);
};
function destination(world,c){
  return c.d===6?siteAt(world.g,c.p):world.edges[world.current].find(e=>e.command.d===c.d)?.to;
}
// A change of interpretation need not cancel a route, provided that
// its projected destinations still satisfy the new obligations.
export function keepsCourse(world,plan,previous,options){
  if(!world.active||!plan||plan.path.length<2)return false;
  if(previous===world.memory)return true;
  if(!options.checkSuffix)return false;
  const remaining=plan.path.slice(1);
  if(remaining.at(-1)?.to!==plan.goal)return false;
  if(world.memory==='released')return plan.scope==='arrival';
  if(world.memory!=='persistent')return false;
  const reached=new Set(world.visited);
  for(const e of remaining){
    if(reached.has(e.to))return false;
    reached.add(e.to);
  }
  return reached.size===world.g.cells.length;
}
export function followMove(world,before,after,c,plan,options={}){
  const {g,current:from,marks}=world;
  const to=destination(world,c),previous=world.memory;
  world.suffix=undefined;
  if(!world.active||to==null||to===from)return {status:'outside'};
  const origin=g.cells[from].bbox,target=g.cells[to].bbox;
  const {moved,retained}=inspectMove(before,after,origin,target,marks);
  const expected=plan?.path[0].to===to;
  if(!moved.length){
    const now=pigments(after,origin);
    if(marks.some(k=>now.has(k))){
      block(world,to);
      return {status:'refused',from,to,expected};
    }
    world.active=false;
    return {status:'lost',from,to,expected};
  }
  // Only a positive displacement may narrow the role of the carrier.
  const left=pigments(after,origin),right=pigments(after,target);
  const common=world.trail.filter(k=>left.has(k)&&right.has(k));
  world.current=to;
  world.visited.add(to);
  world.marks=moved;
  const signal=world.indication&&nextIndications(world,after);
  if(!world.indication&&!options.fixed&&!options.arrivalOnly&&!options.completeOnly){
    world.trail=[...new Set([...common,...retained])];
    world.memory=world.trail.length?'persistent':'released';
    if(world.roles.goals.includes(to)&&world.visited.size<world.g.cells.length)
      world.memory='persistent';
  }
  if(expected&&keepsCourse(world,plan,previous,options)){
    const {path,scope,goal,touched,complete}=plan;
    world.suffix={path:path.slice(1),scope,goal,touched,complete,memory:world.memory,
      ...plan.required&&{required:plan.required.filter(i=>!world.visited.has(i))}};
  }
  return {status:'moved',from,to,expected,carried:moved.length,retained:world.trail.length,
    previous,now:world.memory,revised:world.memory!==previous,...signal&&{signal}};
}
export function createSurfaceReader(options={}){
  let worlds,input,choice,command;
  const budget=()=>({remaining:surfaceBounds.expansions});
  let credit=budget();
  return {
    boundary(){worlds=input=choice=command=undefined;credit=budget()},
    consider({frame,menu,remaining}){
      input=frame;choice=command=undefined;
      if(!worlds){
        const s=options.indicated&&menu.includes(6)?scan(frame):undefined;
        const contrast=s?indicatedSurfaces(s,menu,options):[];
        worlds=[...contrast,...inferSurfaces(frame,menu,options,s)].map(initialise);
      }
      const meter=empty(),used=surfaceBounds.expansions-credit.remaining;
      meter.expanded=used;
      for(const w of worlds){
        const p=nextCourse(w,menu,remaining,meter,options);
        credit.remaining=surfaceBounds.expansions-meter.expanded;
        if(!p)continue;
        const step=p.path[0];
        const terminal=p.path.length===1;
        choice={w,p};
        return {command:step.command,terminal,proof:{
          ...w.indication&&{contrast:{offsets:w.indication.offsets,offered:w.indication.offered,required:p.required}},
          need:terminal?'check completion':w.indication?'test a signalled displacement':p.memory==='unsettled'?'mark or carrier':'reach an inferred outcome',
          sites:w.g.cells.length,step:w.g.step,position:w.current,visited:w.visited.size,
          assumptions:w.roles.goals.length,scope:p.scope,goal:p.goal,length:p.path.length,
          memory:p.memory,complete:p.complete,to:step.to,resumed:!!p.resumed,
          alternative:p.alternative,terminal,calculations:{...meter,expanded:meter.expanded-used}}};
      }
    },
    commit(x){command=x.command;return {candidate:choice?.p.path[0].command,issued:command}},
    receive({frame,credit}){
      if(credit)return {status:'credit',predicted:!!choice&&choice.p.path.length===1&&
        destination(choice.w,command)===choice.p.goal};
      if(!frame||frame.length!==input.length||frame[0].length!==input[0].length){
        worlds=undefined;return {status:'unreadable'};
      }
      const answers=worlds.map(w=>followMove(w,input,frame,command,w===choice?.w?choice.p:undefined,options));
      const outcome=answers[worlds.indexOf(choice?.w)]??{status:'outside',answers};
      if(options.reconcile){
        // A command can be a valid test in several interpretations.
        // A carrier that stayed behind should not overrule a rival
        // which predicted both a transfer and its new neighbourhood.
        const explained=worlds.find((w,i)=>w.active&&answers[i].status==='moved'&&
          answers[i].signal?.consistent&&answers[i].signal.offered);
        if(explained){
          const rejected=[];
          for(const [i,w]of worlds.entries()){
            if(!w.active||!w.indication||answers[i].status!=='refused')continue;
            if(!w.indication.offered.includes(answers[i].to))continue;
            rejected.push(w.current);w.active=false;
          }
          if(rejected.length)outcome.revision={rejected,kept:explained.roles.source.i};
        }
      }
      return outcome;
    }
  };
}
