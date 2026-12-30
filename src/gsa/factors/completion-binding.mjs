// Bind public measurements to the existing completion calculus. The
// producer describes places and conditions. It does not pass an action
// sequence, a simulation result or even an estimate of remaining cost.
import {apply,assemble,contract,fluents,permits} from './completion.mjs';
import {regress} from './inquiry-methods.mjs';
import {costGoal} from './search.mjs';
import {by} from './scene.mjs';

export function asCompletion({sites,start,goal,facts=[],inputs=[],transitions=[]},{limit=4096,horizon=Infinity,directed=false,guarded=false}={}){
  const pool=fluents(),laws=new Map(),allowed=new Set();
  const bits=ids=>(ids??[]).reduce((v,t)=>v|pool.bit(t),0n);
  const guard=t=>({require:bits(t.need),exclude:bits(t.avoid)});
  const flags=bits(facts);
  for(const s of sites){
    allowed.add(s.id);
    Object.assign(contract(laws,s.id),guard(s));
  }
  if(!allowed.has(start)||!allowed.has(goal.at)||!permits(flags,laws.get(start)))return {status:'empty',expanded:0};
  if(start===goal.at&&permits(flags,guard(goal)))return {status:'found',steps:[],expanded:0};
  // Dropping all guards and retaining every possible displacement
  // gives a consistent lower bound here. No implicit redirections.
  const costs=directed?regress({goals:[goal.at],edges:transitions.map(t=>({start:t.from,end:t.to}))}).costs:undefined;
  if(costs&&!costs.has(start))return {status:'impossible',expanded:0};
  const options=[];
  const writes=t=>{
    const e={flip:bits(t.flip),set:bits(t.add),clear:bits(t.drop)};
    if(e.flip&(e.set|e.clear)||e.set&e.clear)throw Error('Conflicting modifications');
    return e;
  };
  for(const [command,group] of by(transitions,t=>t.input)){
    const edges=new Map();
    for(const t of group){
      const old=edges.get(t.from);
      if((!t.checkAfter&&(t.flip||t.add||t.drop))||old&&!guarded||!allowed.has(t.to)||!allowed.has(t.from))
        throw Error('Expected a deterministic change of place');
      const next={to:t.to,...guard(t),...t.checkAfter&&{...writes(t),checkAfter:true}};
      if(!guarded){edges.set(t.from,next);continue}
      // Different targets for the same command at one place require
      // guards that can never be simultaneously true.
      if(old?.some(e=>!(e.require&next.exclude)&&!(e.exclude&next.require)))
        throw Error('Overlapping alternatives');
      if(old)old.push(next);else edges.set(t.from,[next]);
    }
    options.push({command,edge:guarded?s=>edges.get(s.at)?.find(e=>permits(s.flags,e)):s=>edges.get(s.at)});
  }
  for(const t of inputs){
    if(t.to!=null)throw Error('Use a transition to change place');
    const effect={...writes(t),...guard(t)};
    options.push({command:t.input,edge:s=>{
      if((t.from!=null&&t.from!==s.at)||t.except?.has(s.at))return;
      // Staying in place after an intervention is itself conditional.
      if(!permits(apply(s.flags,effect),laws.get(s.at)))return;
      return {...effect,to:s.at};
    }});
  }
  if(!options.length)return {status:'empty',expanded:0};
  const objectives=[{...costGoal(()=>false),at:goal.at,...guard(goal)}];
  const {paths,expanded,cut}=assemble({start,flags,options,laws,goals:objectives,remaining:horizon,limit,
    ...costs&&{estimate:s=>costs.get(s.at)??Infinity,complete:s=>s.at===goal.at&&permits(s.flags,objectives[0])}});
  if(paths.length){
    const path=paths[0].path;
    return {status:'found',expanded,steps:path.map(e=>e.command),arrivals:path.map(e=>e.edge.state.at)};
  }
  return {status:cut||Number.isFinite(horizon)?'bounded':'impossible',expanded};
}
