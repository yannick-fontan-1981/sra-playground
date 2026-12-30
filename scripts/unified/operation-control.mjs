// Offline controls. Score responses of a whole scene independently
// from the availability of stable object identities and the final credit.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {changedOperation,contrastsAcross} from '../../src/gsa/factors/changed-operation.mjs';
import {move} from '../../src/gsa/factors/scene.mjs';
import {read,save,evidence,digest} from './harness.mjs';
import {eventId} from './sample-motion-contrasts.mjs';
import {collect} from './diagnostic-preparations.mjs';

const kind=(t,level)=>t.levelsCompleted>=level?'credit':t.state==='NOT_FINISHED'?'ordinary':'terminal';
const plain=['changed','activity','materials','outside','gained','lost','both','erased'];
const fields=[...plain,'varying','selective','remote','remoteSelective','distinct'];
const freq=(a,f)=>Object.fromEntries([...Map.groupBy(a,f)].map(([k,v])=>[k,v.length]));

export function options(examples,entries,i,level){
  const a=examples[i],b=examples[i+1],eligible=a.menu.filter(d=>move(d)&&b.menu.includes(d));
  const requests=eligible.map(d=>{
    const u=entries.get(eventId(i,d)),v=entries.get(eventId(i+1,d));
    assert(u&&v);
    const first=kind(u,level),second=kind(v,level);
    const view=first===second&&first==='ordinary'?changedOperation(a.view,b.view,u.frame,v.frame):undefined;
    const outcome=first!==second?'changed':first!=='ordinary'?'shared':!view?'incomparable':'ordinary';
    return {d,first,second,outcome,view};
  });
  const views=requests.filter(t=>t.view);
  const stats=contrastsAcross(views.map(t=>t.view));
  let j=0;
  return requests.map(({view,...r})=>view?{...r,...stats[j++]}:r);
}
export function trajectory(examples,t,menus,limit=t.end){
  const times={};
  let first=examples[t.at].view,second=examples[t.at+1].view,compared=0,reason='end';
  for(const {k,observation}of t.history){
    if(k>limit)break;
    const a=kind(observation,t.level),b=examples[k].credit?'credit':'ordinary';
    const j=k-t.at;
    if(a!==b||a!=='ordinary'){
      reason=a!==b?'different outcome':'shared outcome';break;
    }
    const next=examples[k+1].view;
    const change=changedOperation(first,second,observation.frame,next);
    if(!change){reason='incomparable';break}
    compared++;
    if(j===1&&move(examples[k].action)){
      const expected=menus.find(t=>t.d===examples[k].action);
      if(expected)for(const field of plain)assert.equal(expected[field],change[field]);
    }
    for(const name of plain)if(change[name]&&!times[name])times[name]=j;
    first=observation.frame;second=next;
  }
  return {compared,times,reason};
}
export function identify(examples,t,entries,earlier,deadline){
  const menus=options(examples,entries,t.at,t.level);
  const next=examples[t.at+1].action;
  const direct=menus.find(o=>o.d===next);
  let end=t.at;
  while(end<t.last&&move(examples[end+1].action))end++;
  const run=trajectory(examples,t,menus,end);
  const old=earlier?.first??null;
  if(old)assert(old>=run.times.changed,'Identical effects cannot move an unchanged unique mask differently');
  return {at:t.at,menus,old,next,offered:!!direct,lost:!t.won,level:t.level,
    deadline:deadline?.initial,noCue:deadline?.noCue,run,
    follow:end!==t.last&&t.end===t.last?trajectory(examples,t,menus,t.last):undefined};
}
const any=(a,f)=>a.some(f);
const count=(a,f)=>a.filter(f).length;
export function summary(a){
  const q=a.flatMap(t=>t.menus);
  const used=a.filter(t=>t.offered);
  const only=(t,name)=>t.menus.find(o=>o.d===t.next)?.[name]>0;
  const modes=Object.fromEntries(fields.map(name=>[name,{
    pairs:count(q,t=>t[name]),available:count(a,t=>any(t.menus,u=>u[name])),
    used:count(used,t=>only(t,name)),lost:count(used,t=>only(t,name)&&t.lost),
    ...plain.includes(name)&&{ever:count(a,t=>t.run.times[name]),
      full:count(a,t=>(t.follow??t.run).times[name])}
  }]));
  const timing=a.filter(t=>t.deadline>0);
  const locate=f=>freq(timing,t=>!f(t)?'absent':f(t)<t.deadline?'early':f(t)>t.deadline?'late':'exact');
  return {n:a.length,offered:used.length,lost:count(a,t=>t.lost),delayed:count(a,t=>t.old>1),
    pairs:freq(q,t=>t.outcome),outcome:count(a,t=>any(t.menus,r=>r.outcome==='changed')),
    control:count(a,t=>count(t.menus,r=>r.outcome==='ordinary')>=2),
    timing:{n:timing.length,first:locate(()=>1),old:locate(t=>t.old),
      ...Object.fromEntries(plain.map(k=>[k,locate(t=>t.run.times[k])]))},modes};
}
export function development(root){
  const [omitted,recipients,timed]=['U560b-delays','U560c-delayed-motion','U562b-deadline']
    .map(k=>read(evidence+k+'.json.gz'));
  for(const a of [omitted,recipients,timed])assert.equal(a.summary.proof,digest(a.records));
  const reference=read(evidence+'U554b-motions.json');
  assert.equal(reference.summary.proof,digest(reference.records));
  const records=omitted.records.map(r=>{
    const file=r.code+'.json.gz',example=read(join(root,'U435-events',file));
    assert.equal(example.hash,r.reference);assert.equal(example.digest,digest(example.examples));
    const data=read(join(root,'U560-no-preparation',file));assert.equal(r.hash,digest(data.items));
    const {entries}=read(join(root,'U554-probes',file));
    assert.equal(reference.records.find(v=>v.code===r.code).hash,digest(entries));
    const lookup=new Map(entries.map(t=>[eventId(t.i,t.d),t.seen]));
    const cases=recipients.records.find(v=>v.code===r.code);
    const table=timed.records.find(v=>v.code===r.code);
    const items=data.items.filter(t=>!t.recovery).map(t=>{
      const earlier=cases.items.find(v=>v.at===t.at);assert(earlier);
      const delay=table?.experiments.find(v=>v.at===t.at);assert.equal(!!delay,earlier.first>1);
      return identify(example.examples,t,lookup,earlier,delay);
    });
    return {code:r.code,items};
  });
  return {records,parents:[omitted,recipients,timed].map(r=>r.summary.proof)};
}
// Rescore the directions frozen in U563 without supplying the branch
// replies to the predictor. This exploratory target is broader than U559.
export function forecastScore(prediction,menus,key){
  const informative=new Set(menus.filter(t=>t[key]).map(t=>t.d));
  const score=field=>{
    const best=Math.max(...prediction.options.map(t=>t[field]??0));
    const tied=prediction.options.filter(t=>best-(t[field]??0)<=1e-10);
    return tied.filter(t=>informative.has(t.d)).length/tied.length;
  };
  return {cases:informative.size>0,random:informative.size/menus.length,sum:score('sum'),best:score('best')};
}
export async function diagnostic(root){
  const {examples,predictions,probes,omissions,locks}=await collect(root);
  const prior=read(evidence+'U563c-preparations.json.gz');
  assert.equal(prior.summary.proof,digest(prior.records));assert.deepEqual(prior.summary.locks,locks);
  const lookup=new Map(probes.entries.map(t=>[eventId(t.i,t.d),t.seen]));
  const items=omissions.items.map((t,i)=>{
    const priorCase=prior.records[i];assert.equal(t.at,priorCase.at);
    const facts=identify(examples,t,lookup,{first:priorCase.short});
    assert.equal(predictions[i].i,t.at);
    const score=Object.fromEntries(['changed','varying','remoteSelective'].map(k=>[k,forecastScore(predictions[i],facts.menus,k)]));
    return {...facts,strict:!!priorCase.rank.cases,tracked:!!priorCase.long,score};
  });
  return {records:[{code:omissions.code,items}],parents:[prior.summary.proof]};
}
export function report(data){
  const {records,parents}=data;
  const t=records.flatMap(w=>w.items);
  const groups={all:()=>true,late:t=>t.old>1,noCue:t=>t.noCue,absent:t=>!t.old,
    without:t=>!t.old&&t.lost,won:t=>!t.lost,failed:t=>t.lost,
    none:t=>!t.menus.some(r=>r.varying),now:t=>!t.run.times.changed&&t.lost,
    ...t[0].strict!=null&&{other:t=>!t.tracked&&!t.strict,intervening:t=>!t.offered,
      unseen:t=>!t.tracked&&!t.strict&&t.lost}};
  const scores=t[0].score&&Object.fromEntries(Object.keys(t[0].score).map(k=>[k,
    Object.fromEntries(Object.keys(t[0].score[k]).map(f=>[f,t.reduce((s,r)=>s+Number(r.score[k][f]),0)]))]));
  return {protocol:digest(read(evidence+'U564a-protocol.json')),proof:digest(records),parents,...scores&&{scores},
    ...Object.fromEntries(Object.entries(groups).map(([k,f])=>[k,summary(t.filter(f))]))};
}
if(import.meta.main){
  const disclosed=process.argv.includes('--diagnostic'),root=process.argv[2];
  const data=disclosed?await diagnostic(root):development(root),s=report(data);
  const stem=evidence+(disclosed?'U564c':'U564b')+'-operations.json';
  if(process.argv.includes('--save')){
    save(stem,s);save(stem+'.gz',{summary:s,records:data.records});
  }
  console.log(s.all.timing);
  for(const [k,v]of Object.entries(s))if(v.modes)console.log(k,v.n,v.lost,
    Object.values(v.modes).map(t=>t.available+'/'+t.used).join(' '));
}
