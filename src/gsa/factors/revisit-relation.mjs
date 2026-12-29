import {reachableAgain} from './variations/recursion.mjs';
import {firstCredits} from './variations/conditionality.mjs';
import {key} from './scene.mjs';

export const recheckCounts=()=>({examined:0,ambiguous:0,known:0,reassigned:0,returned:0,
  applied:0,plans:0,issued:0,one:0,both:0,none:0,checked:0,verified:0,rejected:0,incomplete:0});
export function affectedBy(current,member){
  // Q14.050. Fresh incidence replaces old incidence, including for members
  // which have already satisfied their own requirements.
  const graph=[];
  for(const {place,kind}of current){
    if(kind==null)continue;
    const vertex='k/'+kind;
    graph.push(['p/'+place,vertex],[vertex,'p/'+place]);
  }
  const reachable=reachableAgain(graph,'p/'+member);
  return current.filter(r=>reachable.includes('p/'+r.place)).map(r=>r.place);
}
export function reconnect(h,a,b,source,local,counts){
  const id=t=>key(t.source),member=id(a),partner=id(b),trace=h.reading.trace;
  counts.examined++;
  const here=h.reading.related.map(t=>({place:id(t),kind:t.pattern}));
  const linked=affectedBy(here,member);
  if(linked.length!==2||!linked.includes(partner)){counts.ambiguous++;return}
  const old=source?.graph.predict(member);
  const changed=old?.exit!=null&&old.exit!==partner;
  const supported=[false,true].filter(k=>{
    const r=local(k);
    return r&&!r.rejected&&r.examples.size;
  });
  if(supported.length!==1)return;
  const offset=supported[0];
  const visits=firstCredits(trace.visits,[member,partner]);
  counts.known++;
  counts[changed?'reassigned':'returned']++;
  return {offset,changed,increment:visits.added,before:trace.visits.size,total:visits.total};
}
