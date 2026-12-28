import {encoded as encode} from './collections.mjs';
// Alternative values of a relation survive a change of context. Only a
// directly observed, unambiguous reading can write a version. A recalled
// value is a forecast and cannot reinforce its own source.
const copy=v=>JSON.parse(encode(v));
export class Versions {
  #slots=new Map();
  #recent=new Map();
  #number=0;
  read(slot,context){
    const t=this.#slots.get(encode([slot,context]));
    if(!t)return;
    const current=t.versions.at(-1);
    return {number:current.number,first:current.first,last:current.last,value:copy(current.value),
      sightings:current.sightings,versions:t.versions.length,
      conflicts:t.versions.length-1,active:this.#recent.get(encode(slot))===t};
  }
  alternatives(slot,context){
    const record=this.#slots.get(encode([slot,context]));
    return record?.versions.map(t=>copy(t))??[];
  }
  observe({slot,context,value,ref,visible,intervention}){
    if(slot==null||context==null||ref==null||value==null||visible!==true)return;
    const lookup=encode([slot,context]),id=encode(slot);
    const t=this.#slots.get(lookup)??{versions:[]};
    const previous=t.versions.at(-1),recent=this.#recent.get(id);
    const changed=previous&&encode(value)!==encode(previous.value);
    if(previous?.last===ref&&changed)throw Error('Incompatible readings from a single observation');
    let event;
    if(!previous||changed){
      const revision={number:++this.#number,value:copy(value),first:ref,last:ref,sightings:1};
      if(intervention!=null)revision.intervention=copy(intervention);
      if(previous)revision.replaces=previous.number;
      t.versions.push(revision);
      this.#slots.set(lookup,t);
      event=previous?'revised':'new';
    }else{
      event=recent!==t?'reactivated':'confirmed';
      if(previous.last!==ref)previous.sightings++;
      previous.last=ref;
    }
    this.#recent.set(id,t);
    return {event,current:this.read(slot,context),...changed&&{previous:previous.number}};
  }
  // An undo or reset breaks the current observation chain. Former
  // contexts can be recognized again but no longer count as current.
  interrupt(){this.#recent.clear()}
}

// A disposition is independently testable from the exact successor. If
// multiple readings disagree, take their common consequences only.
export function agreement(candidates,readings){
  if(!candidates?.length||!readings?.length)return;
  const wanted=new Set(candidates.map(encode));
  const answers=new Set(readings.map(t=>wanted.has(encode(t))));
  return answers.size===1?[...answers][0]:undefined;
}
export function compareEffect(forecast,seen){
  const axes=[...new Set(seen.map(t=>t.axis))],values=[...new Set(seen.map(t=>t.value))];
  const axis=agreement(forecast.axis?[forecast.axis]:[],axes);
  const exact=agreement(forecast.values,values);
  return {axes,values,axis,exact,separable:axis===true&&exact===false};
}

// Version a relation by the configuration of its independently visible
// arguments. Missing readings can query the archive, never extend it.
// A transition is conditioned on both the starting version and the
// intervening operation. A contradiction revokes only that prediction.
export class Configurations{
  #scopes=new Map();
  #transitions=new Versions();
  #live;
  interrupt(){this.#live=undefined;this.#transitions.interrupt()}
  predict(operation){
    const last=this.#live;
    if(!last||operation==null)return;
    const item=this.#transitions.read(operation,[last.scope,last.id]);
    if(!item||item.conflicts)return;
    return {from:last.id,to:item.value,proof:item.last,tests:item.sightings};
  }
  inspect(keys,samples){
    const page=this.#match(keys,samples);
    if(!page)return;
    return {complete:page.complete,known:page.archive.length,versions:page.candidates.map(t=>t.id),lookup:page.lookup};
  }
  #match(keys,samples){
    const ids=keys.map(encode).sort(),name=encode(ids);
    if(!ids.length||new Set(ids).size!==ids.length)return;
    const fields=new Map();
    for(const t of samples){
      if(t.visible!==true||t.value==null)continue;
      const k=encode(t.slot);
      if(!ids.includes(k))continue;
      if(fields.has(k)&&encode(fields.get(k))!==encode(t.value))return;
      fields.set(k,copy(t.value));
    }
    const archive=this.#scopes.get(name)??[];
    const candidates=fields.size?archive.filter(r=>
      [...fields].every(([k,v])=>encode(v)===encode(r.fields.get(k)))):[];
    const lookup=slot=>{
      const k=encode(slot);
      if(!candidates.length||!ids.includes(k)||fields.has(k))return;
      const value=candidates[0].fields.get(k);
      if(!candidates.every(r=>encode(r.fields.get(k))===encode(value)))return;
      return {value:copy(value),sources:candidates.map(r=>r.last),versions:candidates.map(r=>r.id)};
    };
    return {scope:name,fields,archive,candidates,lookup,complete:fields.size===ids.length};
  }
  observe(keys,samples,ref,intervention){
    const page=this.#match(keys,samples),previous=this.#live;
    if(!page||!page.complete||ref==null){this.interrupt();return}
    const {scope,fields,archive,candidates}=page;
    const old=previous?.scope===scope?previous:undefined;
    const same=old?.ref===ref;
    const operation=old&&!same&&old.ref===intervention?.source?intervention?.operation:undefined;
    const predicted=this.predict(operation);
    const active=candidates[0];
    if(same&&active?.id!==old.id)throw Error('Conflicting configurations for one observation');
    const item=active??{fields,id:archive.length+1,first:ref,tests:0};
    const status=!active?'new':item.id===old?.id?'maintained':'reactivated';
    if(!active){
      archive.push(item);
      this.#scopes.set(scope,archive);
    }
    if(item.last!==ref)item.tests++;
    item.last=ref;
    const change=old&&old.id!==item.id;
    let transition;
    if(operation!=null){
      const result=this.#transitions.observe({slot:operation,context:[scope,old.id],
        value:item.id,visible:true,ref,intervention:operation});
      transition={operation:copy(operation),source:old.ref,revision:result.event,
        conflicts:result.current.conflicts,...predicted&&{predicted,matches:predicted.to===item.id}};
    }
    this.#live={scope,id:item.id,ref};
    return {version:item.id,status,first:item.first,tests:item.tests,known:archive.length,
      ...change&&{from:old.id},...transition&&{transition}};
  }
}
