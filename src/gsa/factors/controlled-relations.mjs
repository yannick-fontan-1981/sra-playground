// A previously witnessed correspondence can be a value of a controlled
// variable. Lift equality at one instant into equality under a condition.
// No relation is installed on the strength of proximity alone.
import {by} from './scene.mjs';

export function controlledRelations({terms,processes,witnesses,identify=t=>t,limit=256}){
  const mutable=new Set(processes.flatMap(t=>t.ids));
  const stable=terms.filter(t=>!mutable.has(t.id));
  const index=by(stable,t=>identify(t.value));
  const edges=[],unresolved=[],observed=new Set();
  for(const c of processes){
    for(const [j,id]of c.ids.entries()){
      const values=c.states.map(row=>identify(row[j]));
      if(new Set(values).size<2)continue;
      for(const e of witnesses){
        if(e.from!==id&&e.to!==id)continue;
        const reverse=e.to===id,other=reverse?e.from:e.to;
        const prior=stable.find(t=>t.id===other);
        if(!prior||!values.includes(identify(prior.value)))continue;
        if(e.value!=null&&identify(e.value)!==identify(prior.value))continue;
        const named=JSON.stringify([id,reverse,e.input]);
        if(observed.has(named))continue;
        observed.add(named);
        for(const [i,state]of values.entries()){
          if(edges.length+unresolved.length>=limit)return {cut:true,edges:[],unresolved:[]};
          const partners=index.get(state);
          if(partners?.length!==1){
            unresolved.push({id,process:c,index:i,count:partners?.length??0});continue;
          }
          const peer=partners[0].id;
          edges.push({process:c,index:i,input:e.input,from:reverse?peer:id,to:reverse?id:peer,
            changed:!witnesses.some(a=>a.input===e.input&&a.from===(reverse?peer:id)&&
              a.to===(reverse?id:peer)&&(a.value==null||identify(a.value)===state))});
        }
      }
    }
  }
  return {edges,unresolved,cut:false};
}

// Attach the condition to the old operation, keeping its other effects.
// Where an endpoint has several possible outcomes, none may be used for
// free. States with unknown outcomes aren't licensed substitutions.
export function guardedRelations(problem,edges,register){
  const transitions=[...problem.transitions];
  const inputs=problem.inputs.map(t=>({...t,except:new Set(t.except)}));
  const sites=new Set(problem.sites.map(t=>t.id));
  for(const [input,acts]of by(edges,t=>t.input)){
    if(transitions.some(t=>t.input===input))return;
    for(const [from,arcs]of by(acts,t=>t.from)){
      const common=inputs.filter(t=>t.input===input&&(t.from==null||t.from===from));
      if(common.length>1||common[0]?.except.has(from)||!sites.has(from))return;
      const prior=common[0]??{};
      if(new Set(arcs.map(t=>t.process)).size!==1||new Set(arcs.map(t=>t.index)).size!==arcs.length)return;
      prior.except?.add(from);
      for(const t of arcs){
        const flags=register.get(t.process);
        if(!sites.has(t.to)||!flags?.[t.index])return;
        const need=[...prior.need??[],flags[t.index]],avoid=[...prior.avoid??[],...flags.filter((_,i)=>i!==t.index)];
        transitions.push({from,to:t.to,input,need,avoid,checkAfter:true,add:prior.add,drop:prior.drop,flip:prior.flip});
      }
    }
  }
  // The indicator cannot be read through its occupant. Require an
  // observable forecast when changing the value, even in the simulation.
  for(const c of new Set(edges.map(t=>t.process))){
    for(const t of inputs)if(t.input===c.input)for(const k of c.ids)t.except.add(k);
  }
  return {...problem,inputs,transitions};
}
