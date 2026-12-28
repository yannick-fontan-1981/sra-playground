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
