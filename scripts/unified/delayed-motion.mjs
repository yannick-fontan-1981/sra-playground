// Track the very same observable component through the common prefix.
// An excluded participant cannot reappear in the middle as if nothing
// had happened. Compare alternative directions only in the initial pair.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {read,save,evidence,digest,sum} from './harness.mjs';
import {eventId} from './sample-motion-contrasts.mjs';
import {sameGround} from './changed-responses.mjs';
import {scan,key,vector,unit} from '../../src/gsa/factors/scene.mjs';

const only=(t,s)=>s?.kinds.get(t.kind)?.length===1?s.kinds.get(t.kind)[0]:undefined;
const same=(t,u)=>t.signature===u?.signature;
const moved=v=>v.some(Boolean);
const along=(d,[x,y])=>{
  if(!unit[d])return false;
  const [i,j]=unit[d];
  return x*j===y*i&&x*i+y*j>0;
};
export function alternatives(t,views){
  let different=0,unknown=0;
  for(const [a,b]of views){
    const x=only(t,a),y=only(t,b);
    if(!x||!y)unknown++;
    else if(!same(x,y))different++;
  }
  return different?'different':!views.length||unknown?'unknown':'same';
}
export class Continuity{
  constructor(initial,prepared){
    this.initial=initial;this.prepared=prepared;
    this.subjects=initial.objects.filter(t=>t.copies===1&&same(t,only(t,prepared)))
      .map(t=>({start:t,prior:t,shifts:0,changes:0}));
    this.distinct=[];this.unknown=0;this.steps=0;
  }
  update(left,right,omitted,reference,d){
    this.steps++;
    this.subjects=this.subjects.filter(t=>{
      const {prior}=t,x=only(prior,omitted),y=only(prior,reference);
      if(!x||!y){this.unknown++;return false}
      const a=vector(prior.p,x.p),b=vector(prior.p,y.p);
      if(key(a)===key(b)){
        if(moved(a)){
          t.shifts++;
          if(t.previous&&key(t.previous)!==key(a))t.changes++;
          t.previous=a;
        }
        t.prior=x;return true;
      }
      const route=[a,b];
      const now=sameGround(left,right,prior,route);
      const then=sameGround(this.initial,this.prepared,prior,route);
      this.distinct.push({id:t.start.i,j:this.steps,d,earlier:t.shifts,turns:t.changes,a,b,
        location:prior.p,from:t.start.p,now,then,
        change:!moved(a)?'enabled':!moved(b)?'stopped':'different',
        aligned:along(d,b),extension:t.previous&&key(t.previous)===key(b)});
      return false;
    });
  }
}
export function inspectCase(t,examples,scanAt,initialReplies){
  const {at,end,reason}=t;
  const initial=scanAt(at),prepared=scanAt(at+1);
  const flow=new Continuity(initial,prepared);
  let left=initial,right=prepared;
  const size=flow.subjects.length;
  let limit='complete';
  for(const {k,observation}of t.history){
    if(k>end)break;
    if(examples[k].credit||observation.state!=='NOT_FINISHED'||observation.levelsCompleted>=t.level){
      limit='outcome';break;
    }
    const a=scan(observation.frame),b=scanAt(k+1);
    if([a,b].some(s=>s.h!==initial.h||s.w!==initial.w)){limit='resize';break}
    flow.update(left,right,a,b,examples[k].action);
    left=a;right=b;
  }
  const offered=initialReplies(at);
  for(const r of flow.distinct)r.immediate=alternatives(initial.all[r.id],offered);
  const first=flow.distinct[0]?.j??null;
  return {at,level:t.level,end,reason,removed:t.won,length:t.sequence.length,steps:flow.steps,
    size,limit,first,unknown:flow.unknown,subjects:flow.distinct};
}
function measure(root,w,control){
  const file=w.code+'.json.gz';
  const events=read(join(root,'U435-events',file)),data=read(join(root,'U560-no-preparation',file));
  assert.equal(data.reference,events.hash);assert.equal(data.reference,w.reference);
  assert.equal(w.hash,digest(data.items));assert.equal(events.digest,digest(events.examples));
  const source=read(join(root,'U554-probes',file));
  assert.equal(digest(source.entries),control.hash);
  const found=new Map(source.entries.map(t=>[eventId(t.i,t.d),t.seen]));
  const scanAt=i=>scan(events.examples[i].view);
  const items=[];
  for(const t of data.items){
    if(t.recovery)continue;
    const view=(i,d)=>{
      const v=found.get(eventId(i,d));
      if(v.state==='NOT_FINISHED'&&v.levelsCompleted<t.level)return scan(v.frame);
    };
    const initialReplies=i=>events.examples[i].menu.filter(d=>unit[d]&&d&&events.examples[i+1].menu.includes(d))
      .map(d=>[view(i,d),view(i+1,d)]);
    items.push(inspectCase(t,events.examples,scanAt,initialReplies));
  }
  return {code:w.code,items};
}
const useful=t=>t.first>1;
const group=(items,key)=>Object.fromEntries([...Map.groupBy(items,key)].map(([k,v])=>[k,v.length]));
export function summarize(records){
  const all=records.flatMap(w=>w.items.map(t=>({...t,code:w.code})));
  const score=items=>({n:items.length,worlds:new Set(items.map(t=>t.code)).size,
    lost:items.filter(t=>['terminal','complete'].includes(t.reason)).length,acquired:items.filter(t=>t.removed).length,
    blocked:items.filter(t=>!['terminal','complete','credit'].includes(t.reason)).length});
  const pick=f=>score(all.filter(f));
  const atFirst=(t,p)=>t.subjects.some(s=>s.j===t.first&&p(s));
  const delays=p=>pick(t=>useful(t)&&atFirst(t,p));
  const late=(t,p)=>t.subjects.some(s=>s.j>1&&p(s));
  return {all:score(all),ordinary:pick(t=>t.steps>0),second:pick(t=>t.steps>1),
    immediate:pick(t=>t.first===1),delayed:pick(useful),absent:pick(t=>t.first===null),late:pick(t=>late(t,()=>true)),
    shifts:delays(s=>s.earlier>0),extension:delays(s=>s.extension),
    enabled:delays(s=>s.change==='enabled'),stopped:delays(s=>s.change==='stopped'),redirected:delays(s=>s.change==='different'),
    original:delays(s=>!s.then.swept),surface:delays(s=>!s.now.swept),
    visible:delays(s=>!s.now.swept&&!s.then.swept),
    same:delays(s=>s.immediate==='same'),allEqual:pick(t=>useful(t)&&t.subjects.filter(r=>r.j===t.first).every(s=>s.immediate==='same')),
    remote:delays(s=>s.immediate==='same'&&s.now.swept),remoteOriginal:delays(s=>s.immediate==='same'&&s.now.swept&&s.then.swept),
    trajectory:delays(s=>s.immediate==='same'&&s.earlier&&s.change==='enabled'&&s.aligned),
    stable:delays(s=>s.immediate==='same'&&s.earlier&&s.change==='enabled'&&s.aligned&&!s.then.swept&&!s.now.swept),
    certain:pick(t=>useful(t)&&!t.unknown),time:group(all,t=>t.first??'none'),steps:sum(all,t=>t.steps)};
}
export function main(root){
  const prior=read(evidence+'U560b-delays.json.gz'),control=read(evidence+'U554b-motions.json');
  assert.equal(prior.summary.proof,digest(prior.records));
  assert.equal(prior.summary.parent,digest(control.records));
  const records=prior.records.map(w=>measure(root,w,control.records.find(t=>t.code===w.code)));
  const summary={parent:prior.summary.proof,proof:digest(records),...summarize(records)};
  assert.equal(summary.all.n,prior.summary.checked);
  if(process.argv.includes('--save')){
    save(evidence+'U560c-delayed-motion.json',summary);
    save(evidence+'U560c-delayed-motion.json.gz',{summary,records});
  }
  console.log(JSON.stringify(summary));
}
if(import.meta.main)main(process.argv[2]);
