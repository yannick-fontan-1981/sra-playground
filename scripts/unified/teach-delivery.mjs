// Predict the application of a marked source. Candidate alternatives
// depend on Y alone. Z and the public response without the first action
// can change the labels but cannot change the vocabulary or candidates.
import {pathToFileURL} from 'node:url';
import {decode} from './distill-records.mjs';
import {experiment} from './relation-experiment.mjs';
import {scan,locus,move} from '../../src/gsa/factors/scene.mjs';
import {frame,account,skills,destination,variables,validateDelivery} from '../../src/gsa/factors/delivery.mjs';

function alternatives(q,b){
  const t=b.xy&&locus(q.mid,b.xy);
  if(b.xy&&!t)return;
  const yes=[destination(q,{d:b.d,p:t?.point})];
  const no=[];
  for(const d of b.menu){
    if(d===6){
      for(const o of q.mid.objects)if(o!==t)no.push(destination(q,{d,p:o.point}));
    }else if((move(d)||d===5)&&b.d!==d)no.push(destination(q,{d}));
  }
  return no.length?{yes,no}:undefined;
}
export function observe(source,rows){
  const tests=Object.fromEntries(skills.filter(k=>k!=='receiver').map(k=>[k,{yes:[],no:[]}]));
  const chronology=[],receiver=[],counts={},evidence=[];
  const add=(k,n=1)=>counts[k]=(counts[k]??0)+n;
  let cache=new Map();
  function scene(i){
    if(!cache.has(i)){
      const e=source.events[i];
      cache.set(i,scan(decode(e.frame,e.w)));
    }
    return cache.get(i);
  }
  for(const r of rows){
    const i=r.index,[a,b]=source.events.slice(i,i+2);
    if(a.d!==6||r.same||r.credit||b.credit||r.status==='stopped')continue;
    add('available');
    for(const k of cache.keys())if(k<i)cache.delete(k);
    const q=frame(scene(i),a.xy,scene(i+1));
    if(!q)continue;
    add('anchored');
    const c={d:b.d,p:b.xy},mask=destination(q,c),group=alternatives(q,b);
    const effect=account(q,c,scene(i+2),decode(r.frame,a.w));
    if(!effect)continue;
    const {delivery,packets,copies,release,residence}=effect;
    const label=(k,value)=>tests[k][value?'yes':'no'].push(mask);
    label('delivery',delivery);
    label('transport',packets.length>0);
    if(q.mark)label('release',release);
    if(delivery)add('delivery');
    if(packets.length)add('transport');
    if(copies.length)add('copies');
    if(q.mark){
      add(release?'release':'residence');
      if(delivery)add('markedDelivery');
    }
    if(group){
      chronology.push(group);
      if(delivery)receiver.push(group);
    }
    if(q.mark||delivery)evidence.push({index:i,before:r.from,without:r.after,with:r.reference,
      mask,delivery,packets:packets.map(t=>[t.count,t.stayed]),copies:copies.map(t=>t[1]),
      release,residence,alternatives:group?.no.length??0});
  }
  const results={chronology,receiver};
  for(const [k,t] of Object.entries(tests))results[k]=t.yes.length||t.no.length?[t]:[];
  return {results,counts,evidence};
}
const lab=experiment({topic:'delivery',file:'U75-delivery',skills,vocabulary:variables,
  observe,validate:validateDelivery,target:'receiver'});
export const transferFor=lab.select;
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)lab.run(...process.argv.slice(2));
