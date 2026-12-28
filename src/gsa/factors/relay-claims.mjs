import {closingGraph,requirements} from './closing-graph.mjs';
import {sign,applyContact,contactGoal,crossings} from './line-contact.mjs';
import {avoidUse} from './exclusions.mjs';
import {encoded} from './collections.mjs';

const signature=({bodies,focus})=>sign(bodies)+';'+focus;
const use=(actor,target)=>encoded([actor,target]);
const key=s=>signature(s)+';'+encoded([...s.labels].sort(([a],[b])=>a===b?0:a<b?-1:1));

// Retain individual provenance even if the display only distinguishes
// categories. Selection changes carry unit cost and introduce cycles.
export function relayProblem(field){
  const {law:h,bodies}=field;
  const initial={bodies,labels:new Map([...bodies.keys()].map((p,i)=>[p,i]))};
  function* successors({bodies,labels,focus}){
    for(const origin of bodies.keys()){
      for(const m of crossings(field,h,bodies,origin)){
        if(origin!==focus){
          yield {command:origin,state:{bodies,labels,focus:origin}};
          break;
        }
        const actor=labels.get(origin),target=labels.get(m.victim);
        const next=new Map(labels);
        next.delete(origin);next.delete(m.victim);next.set(m.end,actor);
        yield {command:m.click,actor,target,uses:[use(actor,target)],move:m,
          state:{bodies:applyContact(bodies,h,m),labels:next,focus:m.end}};
      }
    }
  }
  return {initial,key,accept:s=>contactGoal(h,s.bodies),successors};
}

export function studyRelays(field,limit=6000){
  if(field.bodies.size>16)return;
  const graph=closingGraph(relayProblem(field),limit);
  if(!graph.complete||!graph.goals.length)return;
  const survivors=requirements(graph,s=>s.labels.values());
  const categories=requirements(graph,s=>[...s.bodies.values()].map(a=>a[0]));
  const values=new Map(),contenders=new Map();
  for(const v of graph.nodes){
    const name=signature(v.state),d=graph.remaining.get(v)??Infinity;
    if(values.has(name)&&values.get(name)!==d)return;
    values.set(name,d);
    for(const e of v.out)if(e.move){
      if(!contenders.has(e.target))contenders.set(e.target,new Set());
      contenders.get(e.target).add(e.actor);
    }
  }
  const estimate=state=>values.get(signature(state));
  function review(path,left){
    const commands=path.flatMap(m=>m.cost===1?[m.click]:[m.origin,m.click]);
    let v=graph.root;
    const trace=[],classes=[];
    for(const command of commands){
      const step=v.out.find(t=>t.command===command);
      if(!step||!graph.remaining.has(step.state))return;
      if(step.move){
        const {actor,target}=step;
        const others=[...contenders.get(target)].filter(k=>k!==actor);
        if(others.length)classes.push({role:{actor,target,others},members:[use(actor,target)]});
        trace.push({actor,target,before:survivors(v),after:survivors(step.state)});
      }
      v=step.state;
    }
    if(!v.goal)return;
    const tests=graph.exclude(commands,classes,left);
    const competitions=[];
    // Is spending the same token with a different actor viable here?
    // Recompute successors after the expenditure, including new openings.
    for(const e of graph.root.out){
      for(const u of e.state.out){
        if(!u.move)continue;
        const {actor,target}=u;
        if(contenders.get(target).size<2)continue;
        const suffix=graph.route(u.state);
        competitions.push({actor,target,first:[e.command,u.command],
          remaining:suffix?.length??null,forced:suffix?.map(t=>t.command)??null});
      }
    }
    return {states:graph.size,transitions:graph.edges,ends:graph.goals.length,
      names:[...field.bodies.keys()],survivors:survivors(),categories:categories(),trace,tests,competitions};
  }
  return {estimate,review,graph};
}

// Remove each competing assignment independently. A truncated graph
// must never certify that a particular assignment is indispensable.
export function reserveRelays(field,path,left,limit=4500){
  const problem=relayProblem(field),commands=[];
  const groups=[];
  let state=problem.initial;
  for(const step of path){
    const sequence=state.focus===step.origin?[step.click]:[step.origin,step.click];
    for(const c of sequence){
      const available=[...problem.successors(state)].filter(t=>t.command===c);
      if(available.length!==1)return;
      const [actual]=available;
      if(actual.move){
        const alternatives=[...state.bodies.keys()].flatMap(origin=>{
          if(origin===state.focus)return [];
          const contender=[...crossings(field,field.law,state.bodies,origin)].some(t=>t.victim===actual.move.victim);
          return contender?[state.labels.get(origin)]:[];
        });
        if(alternatives.length)groups.push({role:{actor:actual.actor,target:actual.target,alternatives},members:actual.uses});
      }
      commands.push(c);
      state=actual.state;
    }
  }
  if(!groups.length||!problem.accept(state))return [];
  return avoidUse(problem,commands,groups,{remaining:left,limit:Math.floor(limit/groups.length)});
}
