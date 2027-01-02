// The investigation is finished and sealed before generating any new
// request for the decision process. Teaching and assessment are separate.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {execFileSync} from 'node:child_process';
import {room,leased} from './sealed-room.mjs';
import {build,bill} from './service-trials.mjs';
import {recall} from '../../../src/gsa/knowledge/common/induce-services.mjs';
import {rules,syllabus} from './prior-receipts.mjs';
import {digest,read,save} from '../harness.mjs';

export const version=()=>execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
export const instructor=()=>{
  const names=build().manifest.listing.map(([p])=>p).filter(p=>p.startsWith('src/'))
    .map(p=>p.split('/').at(-1).slice(0,-4));
  return room('contrast-reader',[...names,'invent-observations']);
};
const lab=(people=4,links=true)=>({people,links});
export const arms={
  discover:[lab(),{}],prior:[lab(),{max:0}],short:[lab(),{max:1}],
  noLinks:[lab(4,false),{}],small:[lab(3),{}],unit:[lab(),{unitOnly:true}],
  cheap:[lab(),{blind:true}],reverse:[lab(),{reverse:true}],
  plain:[lab(),{direct:true}],unbound:[lab(),{uncalibrated:true}]
};

// A distinct reference for exactly two complete observations.
export function respond(event,rule,limits){
  assert.deepEqual(Object.keys(event).sort(),['authority','frames','original']);
  const {frames,authority,original}=event;
  assert.equal(frames.length,2);
  assert(frames.every(v=>v.length===limits.people&&v.every(x=>x===0||x===1)));
  assert.equal(frames[0][original],1);
  assert(authority.length<=Number(limits.links));
  const sets=frames.map(row=>new Set(row.flatMap((x,i)=>x?[i]:[])));
  const good=q=>q.size>=(rule.strength==='single'?1:2)&&(rule.identity!=='initial'||q.has(original));
  const [a,b]=sets;
  if(!good(b))return 'no';
  if(rule.interval==='use')return 'yes';
  if(!good(a))return 'no';
  const bridge=authority.some(([i,j])=>a.has(i)&&b.has(j));
  return rule.handover==='open'||!a.isDisjointFrom(b)||rule.handover==='delegated'&&bridge?'yes':'no';
}

export function population(){
  const a=read('docs/unified/evidence/U883b-learning.json.gz');
  assert.equal(digest(a),'cc23c0a59121337f3b1676f7b55186466b1660a67aed36bc9022dacfa73c386e');
  assert.deepEqual(a.manifest,build().manifest);
  const {examples}=syllabus();
  const schedule=rules('maintain').map((_,b)=>[(5*b)%rules('allocate').length,b]);
  for(const b of [5,6,10,11,12])schedule.push([20,b]);
  assert.equal(a.sessions.length,schedule.length);
  return schedule.map(([i,j],n)=>{
    const s=a.sessions[n];
    assert.equal(digest(examples(i,j)),s.prior);
    const memory=recall(s.result.first.result.memory);
    return {memory,exposure:s.prior,a:i,b:j};
  });
}
const encode=t=>Object.values(t).join('/');
export function checkInquiry(before,limits,truth,rows){
  const {allocate,maintain}=before;
  let live=maintain;
  const sent=new Set();
  assert(rows.length>=1&&rows.length<=3);
  for(const [i,{result:t}]of rows.entries()){
    bill(t.cost);
    assert.equal(t.cost.calls,i+1);
    assert.equal(t.cost.spent.probes,sent.size+Number(!!t.proposal));
    assert.equal(t.cost.spent.investigations,t.cost.spent.probes);
    assert.equal(t.remaining,live.length);
    if(t.trail){
      assert.deepEqual(t.trail.terms,live.map(encode));
      for(const candidate of t.trail.cases){
        const possible=live.filter(k=>respond(candidate.sample,k,limits)==='yes');
        assert.deepEqual(candidate.ifYes,possible.map(encode));
        assert.equal(candidate.tested,live.length);
        assert.equal(candidate.gain,possible.length*(live.length-possible.length));
      }
    }
    if(!t.proposal){
      assert.equal(i,rows.length-1);
      assert.deepEqual(t.memory,{allocate,maintain:live});
      return t.memory;
    }
    assert(!sent.has(digest(t.proposal)));
    sent.add(digest(t.proposal));
    const contrast=t.trail.cases.find(c=>digest(c.sample)===digest(t.proposal));
    assert.equal(contrast.gain,t.value);
    const out=respond(t.proposal,truth,limits);
    live=live.filter(k=>respond(t.proposal,k,limits)===out);
    assert(live.length);
  }
  assert.fail('Missing final receipt');
}

export async function investigate(){
  const bundle=instructor(),terms=rules('maintain'),sessions=[];
  const names=Object.keys(arms);
  for(const [i,v] of population().entries()){
    const record={};
    for(const name of names.slice(i%names.length).concat(names.slice(0,i%names.length))){
      const [limits,control]=arms[name];
      const cycle=await leased(bundle,{control},async reader=>{
        const records=[];
        let next={memory:v.memory,limits};
        for(let attempt=0;attempt<3;attempt++){
          const data=await reader.send(next);
          records.push(data);
          if(!data.result.proposal)break;
          next={received:respond(data.result.proposal,terms[v.b],limits)};
        }
        checkInquiry(v.memory,limits,terms[v.b],records);
        return records;
      });
      record[name]=cycle;
    }
    sessions.push({source:v.exposure,arms:record});
  }
  return {revision:version(),manifest:bundle.manifest,sessions};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const path=process.argv[2];
  assert(path&&!existsSync(path));
  const product=await investigate();
  save(path,product);
  assert.equal(digest(read(path)),digest(product));
  console.log(product.revision,product.manifest.seal,digest(product));
}
