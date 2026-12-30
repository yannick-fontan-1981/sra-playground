// A change of movement is one possible witness, not the meaning of a
// task. Compare that witness to preservation of the original credit.
import assert from 'node:assert/strict';
import {collect} from './diagnostic-preparations.mjs';
import {digest,evidence,read,save,sum} from './harness.mjs';
import {eventId} from './sample-motion-contrasts.mjs';
import {inspectCase} from './delayed-motion.mjs';
import {control,margin,replies} from './directional-contrast.mjs';
import {scan,move,key} from '../../src/gsa/factors/scene.mjs';
import {differences} from '../../src/gsa/factors/paired-conditions.mjs';

export function strict(s,n,choices){
  const changes=differences(s,n);
  if(!changes)return [];
  const answers=[];
  for(const t of s.objects){
    const recipient=n.kinds.get(t.kind);
    if(t.copies!==1||recipient?.length!==1||recipient[0].signature!==t.signature)continue;
    const list=replies(t,choices);
    for(const r of list){
      if(key(r.before)===key(r.after))continue;
      const alternatives=list.filter(v=>v.d!==r.d);
      const c=control(r,alternatives);
      answers.push({d:r.d,id:recipient[0].i,free:margin(t,r,changes).untouched,
        different:c.different,baseline:c.unchanged,all:list.length===choices.length});
    }
  }
  return answers;
}
export function ranking(options,answers){
  const success=new Set(answers.map(t=>t.d));
  const scored=options.map(t=>({...t,hit:success.has(t.d)}));
  const top=(name)=>{
    const maximum=Math.max(...scored.map(t=>t[name]??0));
    const first=scored.filter(t=>maximum-(t[name]??0)<1e-10);
    return {score:first.filter(t=>t.hit).length/first.length,count:first.length};
  };
  const named=answers.filter(t=>options.find(x=>x.d===t.d)?.actors?.some(a=>a.id===t.id));
  return {directions:success.size,random:scored.filter(t=>t.hit).length/scored.length,
    matches:named.length,cases:answers.length,sum:top('sum'),best:top('best')};
}
const ordinary=(h,t)=>h?.state==='NOT_FINISHED'&&h.levelsCompleted<t.level;
export function analyze(input){
  const {row,probes,examples,omissions,predictions}=input;
  const entries=new Map(probes.entries.map(t=>[eventId(t.i,t.d),t.seen]));
  const views=examples.map(t=>scan(t.view)),scanAt=k=>views[k];
  return omissions.items.map((t,j)=>{
    const p=predictions[j],i=t.at,x=examples[i],next=examples[i+1];
    assert.equal(i,p.i);
    const get=(k,d)=>{
      const h=entries.get(eventId(k,d));
      if(ordinary(h,t))return scan(h.frame);
    };
    const all=p.menu.map(d=>({d,first:get(i,d),second:get(i+1,d)}));
    const answers=all.filter(t=>t.first&&t.second);
    const candidates=strict(views[i],views[i+1],answers);
    const alternatives=candidates.filter(t=>t.free&&t.different);
    const prefix=()=>all.map(t=>[t.first,t.second]);
    let end=i;
    while(end<t.last&&move(examples[end+1].action))end++;
    const short=inspectCase({...t,end},examples,scanAt,prefix);
    const long=end===t.last?short:inspectCase(t,examples,scanAt,prefix);
    if(short.first)assert.equal(short.first,long.first);
    const direction=move(next.action),at=long.first?i+long.first:null;
    const same=next.action===x.action&&next.point?.x===x.point?.x&&next.point?.y===x.point?.y;
    const earlier=examples.slice(t.first,i);
    const repeated=earlier.some(s=>s.action===x.action&&s.point?.x===x.point?.x&&s.point?.y===x.point?.y);
    const changed=differences(views[i],views[i+1]);
    const first=t.history.findIndex(h=>!h.same);
    const stats=ranking(p.options,alternatives);
    const matched=direction&&alternatives.some(u=>u.d===next.action);
    return {at:i,level:t.level,gesture:i+1-t.first,command:x.action,next:next.action,
      changed:x.changed,pixels:changed?.length,claims:p.claims,repeated,same,direction,
      measured:answers.length,unavailable:all.length-answers.length,
      rank:stats,matched,candidates,alternatives,
      short:short.first,long:long.first,step:at?examples[at].action:null,tracked:long.size,
      exposure:long.limit,unknown:long.unknown,compared:long.steps,
      subjects:long.subjects.filter(t=>t.j===long.first),intervening:!!long.first&&!short.first,
      reason:t.reason,success:t.won,joined:t.joined,diverged:t.diverged,departure:first,steps:t.history.length,
      expected:t.sequence.length,final:t.history.at(-1)?.after,
      evidence:digest(t.history.map(({observation,...h})=>h))};
  });
}
const count=(a,f)=>a.filter(f).length;
const hist=(a,f)=>Object.fromEntries([...Map.groupBy(a,f)].map(([k,t])=>[k,t.length]));
const rank=(a)=>({
  questions:a.length,directions:sum(a,t=>t.rank.directions),pairs:sum(a,t=>t.rank.cases),
  forecasted:sum(a,t=>t.rank.matches),random:sum(a,t=>t.rank.random),
  sum:sum(a,t=>t.rank.sum.score),best:sum(a,t=>t.rank.best.score),
  sumStrict:count(a,t=>t.rank.sum.count===1),bestStrict:count(a,t=>t.rank.best.count===1)
});
export function measure(a){
  return {n:a.length,lost:count(a,t=>!t.success),terminal:count(a,t=>t.reason==='terminal'),
    unchanged:count(a,t=>!t.pixels),immediateDirection:count(a,t=>t.direction),
    immediateAny:count(a,t=>t.candidates.length),immediateStrict:count(a,t=>t.rank.cases),
    usedStrict:count(a,t=>t.matched),short:count(a,t=>t.short),
    first:count(a,t=>t.long===1),later:count(a,t=>t.long>1),
    wider:count(a,t=>t.intervening),never:count(a,t=>!t.long),
    untilCredit:count(a,t=>!t.long&&t.exposure==='outcome'),
    earlierMismatch:count(a,t=>t.departure>=0),meet:count(a,t=>t.joined>=0),separate:count(a,t=>t.diverged)};
}
export function report(records){
  const groups={all:()=>true,failedSuffix:t=>!t.success,survives:t=>t.success,
    same:t=>t.same,already:t=>t.repeated,silent:t=>t.pixels===0,visible:t=>!!t.pixels,
    direction:t=>t.direction,preparation:t=>!t.direction,
    strict:t=>t.rank.cases>0,broad:t=>t.candidates.length,short:t=>t.short,
    long:t=>t.long,noTracking:t=>!t.tracked,extended:t=>t.intervening,
    other:t=>!t.long&&!t.rank.cases,otherSilent:t=>!t.pixels&&!t.long&&!t.rank.cases};
  return {measures:Object.fromEntries(Object.entries(groups).map(([k,f])=>[k,measure(records.filter(f))])),
    levels:Object.fromEntries([...Map.groupBy(records,t=>t.level)].map(([l,r])=>[l,measure(r)])),
    claims:sum(records,t=>t.claims),unanswered:sum(records,t=>t.unavailable),
    causes:hist(records,t=>t.reason),types:hist(records,t=>t.command),
    spans:hist(records,t=>t.long??'none'),responses:hist(records,t=>t.step??'none'),
    choices:rank(records),useful:rank(records.filter(t=>t.rank.cases)),
    usefulLost:rank(records.filter(t=>t.rank.cases&&!t.success)),
    used:rank(records.filter(t=>t.direction&&t.rank.cases))};
}
if(import.meta.main){
  const input=await collect(process.argv[2]);
  const records=analyze(input);
  const {locks,motion,control:omitted}=input;
  const proof=read(evidence+'U552g-inquiry.json').records.base.proof;
  assert.deepEqual(input.examples.flatMap((t,i)=>t.credit?[i+1]:[]),proof.reached);
  const summary={locks,motion,omitted,proof:digest(records),...report(records)};
  for(const k of ['all','failedSuffix','survives','strict','long','silent','other'])console.log(k,summary.measures[k]);
  console.log(summary.useful,summary.causes);
  if(process.argv.includes('--save')){
    save(evidence+'U563c-preparations.json',summary);
    save(evidence+'U563c-preparations.json.gz',{summary,records});
  }
}
