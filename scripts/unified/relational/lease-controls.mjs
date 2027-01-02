// Examiner. Consumable facilities are independent of the truth of the
// handover law. Neither the rule nor a recommended test enters the room.
import {pathToFileURL} from 'node:url';
import {existsSync} from 'node:fs';
import assert from 'node:assert/strict';
import {digest,read,save} from '../harness.mjs';
import {population} from './measurement-series.mjs';
import {respond,version} from './contrast-school.mjs';
import {room,leased} from './sealed-room.mjs';
import {rules} from './prior-receipts.mjs';

export const arms={active:{},trade:{trade:true},inherited:{inheritedValidity:true},withdrawn:{withholdValidity:true},
  disabled:{noEffect:true},direct:{directValidity:true},reverse:{reverseValidity:true},
  reordered:{reverseCandidates:true},permanent:{keepExpired:true},immediate:{urgentOnly:true},
  aim:{stopAtAnswer:true},uncharged:{ignoreQuantity:true},first:{staticOrder:1},
  last:{staticOrder:-1},skipExpiry:{ignoreAbsent:true},fewest:{fewest:true}};
export function bundle(){
  const files=('affinity-inquiry bounded-enquiry compose-services descriptive-classes disagreement-value '+
    'effect-methods effect-properties evidence-preservation finite-allocations generation induce-services '+
    'knowledge method-outlook realize-services recover-measurements relevant-partitions service-domains '+
    'service-properties service-session service-window source-allocation support-channels witness-continuity '+
    'obligation-profiles conditional-effort duration-of-need remaining-evidence leased-observations').split(' ');
  return room('lease-reader',files);
}

const codes=mask=>[0,1].filter(i=>mask&(1<<i));
function pair(a,b,temp=0){
  return {width:2,readers:[a,b].map((v,i)=>({requires:i,consumes:codes(v),minimum:i,maximum:i})),
    temporary:codes(temp)};
}

export function contexts(){
  const list=[];
  // Two adjustable resources, all release sets, both directions and
  // simultaneous expiration. The first request is independent of these.
  for(let temp=0;temp<4;temp++)for(let a=0;a<4;a++)for(let b=0;b<4;b++)
    list.push({kind:'regular',bench:pair(a,b,temp)});
  for(const k of [0,1]){
    const bench=pair(3,3);
    bench.width++;
    bench.readers.push({requires:2,consumes:[2],minimum:k,maximum:k});
    list.push({kind:'substitute',bench});
    const only=pair(1+k,1+k);
    list.push({kind:'mismatch',bench:only,actual:pair(2-k,2-k)});
    list.push({kind:'missing',bench:{...only,readers:[only.readers[k]]}});
  }
  return list;
}

export function first(task,bench,settings={}){
  return {memory:task.memory,sample:task.next.sample,limits:{people:6,links:true},bench,settings};
}
export function observe(task,bench,prior,{sample,instrument}){
  const d=bench.readers[instrument],n=sample.authority.length;
  assert(d&&prior[d.requires]&&n>=d.minimum&&n<=d.maximum);
  // Recompute independently of the estimate, from the actual facility.
  const available=prior.slice();
  for(const k of [...bench.temporary,...d.consumes])available[k]=false;
  const received=respond(sample,rules('maintain')[task.current.b],{people:6,links:true});
  return {available,received};
}
export async function study(){
  const b=bundle(),data=population(),conditions=contexts(),runs={};
  for(const [arm,settings]of Object.entries(arms)){
    runs[arm]=await leased(b,{mode:'plan'},async worker=>{
      const rows=[];
      for(const {bench,actual=bench}of conditions)for(const task of data){
        let active=await worker.send(first(task,bench,settings));
        const steps=[active];
        let stock=Array(bench.width).fill(true);
        while(active.result.proposal){
          assert(steps.length<4);
          const receipt=observe(task,actual,stock,active.result.proposal);
          stock=receipt.available;
          active=await worker.send(receipt);
          steps.push({...active,receipt});
        }
        rows.push(steps);
      }
      return rows;
    });
  }
  return {revision:version(),manifest:b.manifest,cohort:digest(data),conditions,runs};
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const out=process.argv[2];
  assert(out&&!existsSync(out));
  const q=await study();
  save(out,q);
  assert.equal(digest(read(out)),digest(q));
  console.log(q.revision,q.manifest.seal,Object.keys(q.runs).length,q.runs.active.result.length,digest(q));
}