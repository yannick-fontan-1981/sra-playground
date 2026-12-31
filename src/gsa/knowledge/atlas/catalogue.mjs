import {library} from './library.mjs';
import {vocabulary,conditions} from './vocabulary.mjs';
import {domains} from './contracts.mjs';
import {hierarchy} from './parents.mjs';

export const parents=hierarchy(library);

// Plain data only. Migrations cannot replace the operator, role types or rights.
export function record(input,required,optional=[]){
  if(!input||Object.getPrototypeOf(input)!==Object.prototype||
    Object.getOwnPropertySymbols(input).length||
    required.some(k=>!Object.hasOwn(input,k))||
    Object.entries(Object.getOwnPropertyDescriptors(input)).some(([k,d])=>
      !(required.includes(k)||optional.includes(k))||!d.enumerable||!('value' in d)))
    throw Error('Unknown, missing or non-data field');
}

const authorized=new Map(library.map(f=>[f.id,f]));
if(authorized.size!==library.length)throw Error('Duplicate operator');
const mandatory=new Map(conditions.map(({id,term})=>[id,term]));
const always=['rights.observe','rights.predict'];
export const inventory=Object.freeze(library.map(({id,version})=>
  Object.freeze({id,version,guards:Object.freeze(mandatory.has(id)?[mandatory.get(id)]:[])})));

export function migrate(item){
  record(item,['id','version'],['guards']);
  const f=authorized.get(item.id);
  if(!f)throw Error('Unknown operator');
  if(item.version===0&&!Object.hasOwn(item,'guards'))
    return structuredClone(inventory.find(row=>row.id===item.id));
  if(item.version!==f.version)throw Error('Unsupported operator version');
  const required=mandatory.get(item.id);
  if(!Array.isArray(item.guards)||new Set(item.guards).size!==item.guards.length||
     required&&!item.guards.includes(required)||item.guards.some(k=>typeof k!=='string'||k!==required&&!always.includes(k)))
    throw Error('Invalid or missing model condition');
  return {id:item.id,version:item.version,guards:item.guards.slice()};
}

const privateKey=(id,role)=>role==='$'?id:id+'#'+role;
const keys=['id','family','topic','question','effect','condition','review','observable',
  'input','output','type','symptom','guards','parent'];

function indicesFor(f){
  return {
    parent:f.parents,id:[f.id],family:[f.family],topic:[f.topic],question:[f.question],effect:[f.output],
    condition:[...f.inputs,...f.guards],review:[f.inputs[f.roles.findIndex(r=>r.role===f.revision.pivot)]],
    observable:[f.experiment.observable],input:f.roles.map(r=>r.key),output:[f.effect.key],
    type:[f.effect.type],symptom:[f.output],guards:f.guards
  };
}

export function compileAtlas(declarations=inventory){
  if(!Array.isArray(declarations)||declarations.length>library.length)throw Error('Bad inventory');
  const aliases=new Map(),terms=new Map(),rules=[],ids=new Set();
  const lookup=Object.fromEntries(keys.map(axis=>[axis,new Map()]));
  function term(name,type,meaning){
    if(terms.has(name)||!Object.hasOwn(domains,type)||!meaning)throw Error('Bad term '+name);
    terms.set(name,Object.freeze({name,type,meaning}));
  }
  for(const item of vocabulary){
    term(item.term,item.type,item.meaning);
    for(const port of item.ports){
      const i=port.lastIndexOf('.'),id=port.slice(0,i),name=port.slice(i+1);
      const form=authorized.get(id);
      const role=name==='$'?form?.effect:form?.roles.find(r=>r.role===name);
      const key=privateKey(id,name);
      if(!role||role.type!==item.type||aliases.has(key))throw Error('Invalid role mapping '+port);
      aliases.set(key,item.term);
    }
  }
  for(const {term:k,meaning,id} of conditions){
    if(!authorized.has(id))throw Error('Unknown guarded method');
    term(k,'b',meaning);
  }
  // Keep the vocabulary stable for withdrawal tests. A missing producer is
  // distinguishable from an ill-formed goal.
  for(const form of library){
    for(const r of [...form.roles,{role:'$',type:form.effect.type}]){
      const key=privateKey(form.id,r.role);
      if(!aliases.has(key))term(key,r.type,r.role==='$'?form.question:r.role);
    }
  }
  function keyFor(id,role='$'){
    const key=privateKey(id,role),tag=aliases.get(key)??key;
    if(!authorized.has(id)||!terms.has(tag))throw Error('No such port '+key);
    return tag;
  }
  for(const item of declarations){
    const {id,guards}=migrate(item);
    if(ids.has(id))throw Error('Repeated rule '+id);
    ids.add(id);
    const f=authorized.get(id),inputs=f.roles.map(r=>keyFor(id,r.role)),output=keyFor(id);
    if(new Set(inputs).size!==inputs.length||inputs.includes(output))throw Error('Ambiguous role '+id);
    const rule=Object.freeze({...f,parents:Object.freeze(parents.describe(id).lineage.slice(1)),guards:Object.freeze(guards),inputs:Object.freeze(inputs),output});
    rules.push(rule);
    for(const [axis,values] of Object.entries(indicesFor(rule)))for(const value of new Set(values)){
      const bucket=lookup[axis];
      if(!bucket.has(value))bucket.set(value,[]);
      bucket.get(value).push(rule);
    }
  }
  for(const map of Object.values(lookup))for(const rows of map.values())Object.freeze(rows);
  const none=Object.freeze([]);
  function find(axis,value){
    if(!Object.hasOwn(lookup,axis))throw Error('Unknown axis');
    return lookup[axis].get(value)??none;
  }
  function scan(axis,value){
    if(!Object.hasOwn(lookup,axis))throw Error('Unknown axis');
    if(axis==='effect')return rules.filter(f=>f.output===value);
    return rules.filter(f=>indicesFor(f)[axis].includes(value));
  }
  function properties(name){
    if(!terms.has(name))throw Error('Unknown term '+name);
    return terms.get(name);
  }
  function explain(id){
    const f=find('id',id)[0];
    if(!f)return;
    return {
      id,version:f.version,family:f.family,scope:f.scope,question:f.question,
      inheritance:parents.describe(id),
      model:f.inputs.map((key,i)=>({...properties(key),role:f.roles[i].role})),
      principle:{operator:id,requires:f.guards.map(properties),produces:properties(f.output)},
      experiment:{...f.experiment,term:f.output},
      revision:{...f.revision,term:keyFor(id,f.revision.pivot)}
    };
  }
  const sizes=Object.freeze(Object.fromEntries(keys.map(k=>[k,lookup[k].size])));
  return Object.freeze({find,scan,keyFor,properties,explain,parents,axes:Object.freeze(keys),
    size:rules.length,termCount:terms.size,sizes,rules:Object.freeze(rules)});
}

// Port types remain known after a method has been removed. This exposes
// neither an implementation nor a fact about its applicability.
export function signature(id){
  const form=authorized.get(id);
  if(!form)throw Error('Unknown signature');
  return {inputs:form.roles.map(t=>t.type),output:form.effect.type};
}

export function restrictAtlas(ids){
  if(!Array.isArray(ids)||ids.length>inventory.length||new Set(ids).size!==ids.length)
    throw Error('Invalid repertoire');
  const kept=new Set(ids);
  const selected=inventory.filter(t=>kept.has(t.id));
  if(selected.length!==ids.length)throw Error('Unknown rule in repertoire');
  return compileAtlas(selected);
}
