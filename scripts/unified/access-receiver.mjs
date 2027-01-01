// The receiver only initializes a relation store. Local recognition,
// relevance and search are all the historical process's own.
import assert from 'node:assert/strict';
import {acceptAccess} from '../../src/gsa/knowledge/common/access-message.mjs';

export const styles=['joint','material','passage','marks','silent'];
export function receiveAccess(a,offer,digest){
  assert.deepEqual(Object.keys(offer).sort(),['message','style']);
  assert(a.continuity==null&&styles.includes(offer.style));
  const {style}=offer,statement=acceptAccess(offer.message);
  const {motion,conversion,passage,stride:d,actor:tag,cargo:contact,mark:goal}=statement;
  const id=digest(statement),episode='observed/'+id,law=motion.effects[0];
  const loaded=style!=='silent';
  const turns=!!passage&&['joint','passage'].includes(style);
  const material=!!conversion&&['joint','material'].includes(style);
  const restriction={episode,conversions:material?[{
    ...conversion,ref:episode+'/change',entered:episode+'/entered',used:episode+'/left'
  }]:[]};
  // Only occupancy by cargo was demonstrated. The ordinary reader can
  // still revise this hypothesis after a discriminating observation.
  if(turns)Object.assign(restriction,{old:passage.before,now:passage.after,
    change:episode+'/full',crossed:episode+'/passage',acceptsActor:false});
  if(loaded)a.continuity={tag,d,contact,h:[law.initial,0],k:[law.final,0],
    goal,episode,floor:[],...(turns||material)&&{restriction}};
  return {id,loaded,turns,material,choices:0,usage:[]};
}

// Inspect after a fixed decision. No result of this measurement is
// available to the pilot, including the future part of its own plan.
export function observeUse(receiver,question){
  receiver.choices++;
  const t=question?.dependent?.conditions;
  if(t?.episode!=='observed/'+receiver.id)return;
  const {sites,passages,converted,mutable,remote}=t;
  const note={at:receiver.choices,sites:sites?.length??0,gates:passages?.length??0,
    substrates:mutable.length,transformed:converted.length,forecasts:remote.length};
  receiver.usage.push(note);
  const d=question.dependent.stride;
  const material=structuredClone(converted),door=structuredClone(remote);
  return (before,after)=>{
    note.material=compare(d,material,before,after);
    note.passage=compare(d,door,before,after);
  };
}

function patch(d,p,rows){
  const radius=Math.floor((d-1)/2),x=p[0]-radius,y=p[1]-radius;
  if(x<0||y<0||y+d>rows.length||x+d>rows[0].length)return null;
  return rows.slice(y,y+d).map(r=>r.slice(x,x+d).join('.')).join('/');
}
export function compare(d,predictions,before,after){
  const counts={matched:0,different:0,absent:0,changed:0};
  for(const {p,expected}of predictions){
    const start=patch(d,p,before),end=after&&patch(d,p,after);
    if(end==null||start==null)counts.absent++;
    else if(end!==expected)counts.different++;
    else {counts.matched++;if(start!==end)counts.changed++}
  }
  return counts;
}