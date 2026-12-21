// HID only. A count match and a shared visual attribute open a question.
// The display can report progress without being the cause of access.
import { WorldGraph } from './world-schema.mjs';
import { compileOntology } from './ontology.mjs';
import { landingOntology } from './landing-hypotheses.mjs';

const data=structuredClone(landingOntology.data);
for (const [id,from,to,roles,alternative] of [
  ['collectionDisplay','population','population',['participant','indicator'],'unrelated tally or temporary switch'],
  ['completionAccess','population','site',['participant','destination'],'optional objective or independent gate'],
]) {
  data.parents[id]=['dependence'];
  data.relations[id]=[from,to];
  data.schemas[id]={condition:id,from,to,roles,expects:'transformation',alternative,
    missing:id==='collectionDisplay'?'persistent change after departure':'change at completion and separate arrival',
    witness:'target',scope:'frame',exceptions:['unobservable','confounded'],source:'HID-02/collection'};
}
const ontology=compileOntology(data);
export function collectionGraph({frame,tick,marks,slots,goal,ink,changed}) {
  if (!marks.length || marks.length!==slots.length) return;
  const graph=new WorldGraph(frame,tick,ontology);
  graph.node('items','population',{points:marks,ink});
  graph.node('slots','population',{boxes:slots,ink});
  graph.node('gate','site',{point:goal,ink,changed});
  const count=graph.link('items','equalCount','slots');
  graph.echo(graph.link('items','collectionDisplay','slots','hypothesis'),[count]);
  graph.echo(graph.link('items','completionAccess','gate','hypothesis'),[{ink,changed,
    quantifier:'all',modes:['collected','pressed','transformed']}]);
  return graph;
}

// The caller selects participants by role. A display sharing their colour
// is not another participant. Each sample is a Map keyed by stable identity.
export function assessCompleteness(members,mode,samples) {
  if (!['collected','pressed','transformed'].includes(mode)) throw new RangeError('unknown completion mode');
  const satisfied=[],pending=[],unknown=[];
  for (const id of new Set(members)) {
    const values=samples.map(sample=>sample.get(id)?.[mode]);
    const current=values.at(-1);
    const met=mode==='collected' ? values.includes(true) : current===true;
    if (met) satisfied.push(id);
    else if (current===false) pending.push(id);
    else unknown.push(id);
  }
  const status=pending.length?'incomplete':unknown.length || !satisfied.length?'unknown':'complete';
  return {mode,status,satisfied,pending,unknown};
}

// Predicted states only. A repeated landing cannot count twice. Visiting a
// closed gate does not complete the plan, and unlocking is not arrival.
export function predictCollection(marks,goal,landings) {
  const remaining=new Set(marks.map(String));
  return landings.map(point=>{
    const collected=remaining.delete(String(point));
    const open=marks.length>0 && remaining.size===0;
    return {point,collected,filled:marks.length-remaining.size,open,
      reached:open && String(point)===String(goal)};
  });
}

export function readPanel(opening,frame,{slots,goal}) {
  const ink=opening[goal[1]][goal[0]];
  const states=slots.map(([x,y,u,v])=>{
    let empty=true,full=true;
    for(let j=y;j<=v;j++) for(let i=x;i<=u;i++) {
      if(frame[j][i]!==opening[j][i]) empty=false;
      if(frame[j][i]!==ink) full=false;
    }
    return empty?'empty':full?'filled':'unknown';
  });
  return {slots:states,goalCenter:frame[goal[1]][goal[0]]};
}

// A panel can reflect an event before its physical witness is readable.
// Keep the local reading, the persistent display and access as separate facts.
export function compareIndicator(samples) {
  const [prior,contact,released]=samples;
  const filledAtContact=contact.slots.flatMap((s,i)=>
    prior.slots[i]==='empty' && s==='filled' ? [i] : []);
  const retained=filledAtContact.filter(i=>released?.slots[i]==='filled');
  const site=prior.site!=='present' || contact.site!=='covered' ? 'unknown' :
    !released ? 'pending' : released.site==='present' ? 'restored' :
      released.site==='clear' ? 'absent-after-departure' : 'unknown';
  const complete=contact.slots.length===prior.slots.length && contact.slots.every(s=>s==='filled') && prior.slots.includes('empty');
  const changed=prior.goalCenter!=null && contact.goalCenter!=null && prior.goalCenter!==contact.goalCenter;
  return {site,filledAtContact,retained,
    gateSignal:complete && changed && released?.goalCenter===contact.goalCenter &&
      released.slots.every(s=>s==='filled') ? 'persistent-change-at-completion' : 'unresolved',
    association:site==='absent-after-departure' && retained.length===1 && filledAtContact.length===1
      ? 'consistent' : 'unresolved',
    causeEstablished:false,accessEstablished:false};
}

// Each run supplies one row per first collection, in arrival order. A fixed
// fill order and an item-specific indicator predict different correspondences.
export function compareOrders(a,b) {
  const distinct=(rows,key)=>new Set(rows.map(r=>r[key])).size===rows.length;
  const valid=rows=>rows.every(r=>r.item!=null && Number.isInteger(r.slot) && r.slot>=0) &&
    distinct(rows,'item') && distinct(rows,'slot');
  if (a.length<2 || a.length!==b.length || !valid(a) || !valid(b) ||
      a.every((r,i)=>r.item===b[i].item) ||
      !a.every(r=>b.some(s=>s.item===r.item) && b.some(s=>s.slot===r.slot))) return 'unresolved';
  if (a.every(r=>b.some(s=>s.item===r.item && s.slot===r.slot))) return 'item-linked';
  return a.every((r,i)=>r.slot===b[i].slot) ? 'order-linked' : 'unresolved';
}
