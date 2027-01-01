// A profile describes what could be obtained. No past use, frequency,
// native name, observed solution or pre-attached successor belongs here.
import {compileAtlas} from '../atlas/catalogue.mjs';

const key=t=>t.kind+'|'+t.space;
export function profiles(atlas=compileAtlas(),annotations=[]){
  const descriptions=new Map(),properties=new Map();
  const producers=new Map(),consumers=new Map(),hazards=new Map(),byRole=new Map();
  const freeze=o=>{
    if(o&&typeof o==='object'&&!Object.isFrozen(o)){
      for(const v of Object.values(o))freeze(v);
      Object.freeze(o);
    }
    return o;
  };
  const add=(table,k,item)=>{
    if(!table.has(k))table.set(k,[]);
    table.get(k).push(item);
  };
  for(const form of atlas.rules){
    const p=atlas.explain(form.id);
    const output={...p.principle.produces,role:form.effect.role};
    const inputs=p.model.map((x,i)=>({...x,position:i}));
    const gates=p.principle.requires;
    const record={id:form.id,version:form.version,parents:p.inheritance.parents,
      function:p.family,scope:p.scope,question:p.question,inputs,output,
      gates,challenge:p.experiment,revision:p.revision,
      limits:{sufficient:null,price:null,authority:'none'},claims:[]};
    descriptions.set(form.id,record);
    for(const input of inputs)add(byRole,input.name,{id:form.id,input});
  }
  // The additional properties are assertions about single operations,
  // never a table of pairs. Keys constrain the search, not its verdict.
  for(const annotation of annotations){
    const {id,requires,effect,assumptions,exceptions,price}=annotation;
    const profile=descriptions.get(id);
    if(!profile||profile.gates.length||!Number.isSafeInteger(price)||price<=0||
        !assumptions?.length||!exceptions?.length||
        requires.length!==profile.inputs.length||!effect.kind||!effect.space||
        effect.type!==profile.output.type||
        requires.some((t,i)=>t.type!==profile.inputs[i].type||!t.kind||!t.space))
      throw Error('Incompatible faculty assertion');
    if(properties.has(id))throw Error('Repeated faculty assertion');
    const claim=freeze({...structuredClone(annotation),origin:'supplied'});
    properties.set(id,claim);profile.claims.push(claim);
    add(producers,key(effect),claim);
    for(const term of new Set(claim.requires.map(key)))add(consumers,term,claim);
    for(const risk of claim.exceptions)add(hazards,risk,claim);
  }
  for(const map of [producers,consumers,hazards])
    for(const xs of map.values())Object.freeze(xs);
  const inspect=id=>structuredClone(descriptions.get(id));
  function exactConsumers(id,limit,cost){
    const d=descriptions.get(id);
    if(!d||!Number.isSafeInteger(limit)||limit<0||limit>32)
      throw Error('Unbounded property query');
    const list=byRole.get(d.output.name)??[],out=[];
    if(!cost.assess(0,1))return {out,complete:false};
    for(const ref of list){
      if(out.length===limit||!cost.assess(1,1))return {out,complete:false};
      if(ref.id!==id)out.push({...structuredClone(ref),status:'signature-only'});
    }
    return {out,complete:true};
  }
  return Object.freeze({
    size:descriptions.size,enhanced:properties.size,inspect,exactConsumers,
    candidates(port){return producers.get(key(port))??[]},
    uses(port){return consumers.get(key(port))??[]},
    concerns(risk){return hazards.get(risk)??[]},
    claim(id){return properties.get(id)}
  });
}
