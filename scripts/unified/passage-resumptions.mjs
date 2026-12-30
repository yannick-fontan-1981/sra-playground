// Examiner-only correspondence between public transitions and the
// actual demand-policy confirmation. Never send this file to a player.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {read,save,digest} from './harness.mjs';
import {inspect} from './panel.mjs';
import {verify} from './public-passages.mjs';

const set=()=>read('docs/unified/evidence/U595i-public.json.gz');
export function comparePublic(data){
  verify(data);
  const [a,b]=data.samples.map(s=>s.events);
  let id=0;
  while(id<Math.min(a.length,b.length)/3){
    const i=id*3;
    assert.deepEqual(a[i],b[i]);
    if(digest(a[i+1])!==digest(b[i+1]))return {id,before:digest(a[i].observation),
      choices:[a[i+1].command,b[i+1].command],responses:[a[i+2],b[i+2]].map(t=>digest(t.observation))};
    assert.deepEqual(a[i+2],b[i+2]);
    id++;
  }
  throw Error('Identical public prefix');
}

export function matchReturns(data,decisionLog,reference){
  const {events,audit}=data;
  const plans=decisionLog.map(t=>t.modeling?.question?.participantPlan);
  const selected=[],resumed=[];
  let anchor;
  for(const [i,p]of plans.entries()){
    if(!p){anchor=undefined;continue}
    if(p.invention)anchor={id:i,links:p.invention.links??[]};
    if(p.selection==null)continue;
    const next=plans[i+1],after=events[3*i+2];
    const checked=next&&next.verified===p.verified+1&&next.mode===p.selection;
    const item={id:i,control:p.mode,selected:p.selection,checked:!!checked,
      before:digest(events[3*i].observation),after:digest(after.observation)};
    selected.push(item);
    if(checked&&anchor&&anchor.links.some(t=>t.resume===i-anchor.id+1)){
      assert.equal(after.credit,false);assert.notEqual(item.before,item.after);
      assert(!next.invention);assert.deepEqual(events[3*i+3].observation,after.observation);
      resumed.push({...item,plan:anchor.id,afterSelection:i+1,reviewed:!!next.review,
        replaced:!!next.review?.replace});
    }
  }
  assert.equal(resumed.length,reference.resumed);
  return {group:audit.group,hash:audit.hash,selected,resumed};
}
export function auditReturns(root){
  const source=read('docs/unified/evidence/U575g-comparison.json.gz');
  const data=set(),first=comparePublic(data);
  const comparisons=data.samples.map(sample=>{
    const {group,code,hash}=sample.audit;
    const record=source.runs[group].find(x=>x.code===code);
    const raw=read(join(root,'native',record.policy,code+'.json.gz'));
    const row=inspect(raw);assert.equal(row.hash,hash);assert.equal(row.source,source.source);
    const q=raw.receipt.unified;
    assert.deepEqual(q.knowledge.factored.demand,record.demand);
    return matchReturns(sample,q.decisions,record.demand);
  });
  return {source:source.source,public:digest(data),first,comparisons};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const o=auditReturns(process.argv[2]);if(process.argv[3])save(process.argv[3],o);
  console.log(o.first.id,o.comparisons.map(t=>t.resumed.map(r=>r.id)),digest(o));
}
