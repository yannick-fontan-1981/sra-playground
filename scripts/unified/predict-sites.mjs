// Measure location and direction separately. A unique changed pixel
// outside both edits is not necessarily a third participant.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {read,save,digest,sum,evidence} from './harness.mjs';
import {interaction,classify} from './interference.mjs';
import {proposeSites} from '../../src/gsa/factors/emerging-sites.mjs';

const total=a=>sum(a,t=>+!!t);
const hits=(a,b)=>total([...a].map(k=>b.has(k)));
const union=(a,b)=>new Set([...a,...b]);
export function score({w,h,room,left,right},initial,ab,ba){
  for(const f of [initial,ab,ba])assert.equal(f.length,h);
  const first=new Set(),second=new Set(),common=new Set();
  for(const k of room){
    const j=Math.floor(k/w),i=k%w,x=initial[j][i],a=ab[j][i],b=ba[j][i];
    if(a===b){
      if(x!==a)common.add(k);
      continue;
    }
    if(a!==x)first.add(k);
    if(b!==x)second.add(k);
  }
  const target=union(first,second),arms={};
  for(const name of Object.keys(left)){
    const l=left[name],r=right[name],q=union(l,r);
    const found=hits(q,target),same=hits(q,common);
    let direct=0,opposite=0;
    for(const k of q){
      if(l.has(k)===r.has(k)||first.has(k)===second.has(k))continue;
      if(l.has(k)===first.has(k))direct++;else opposite++;
    }
    arms[name]={size:q.size,found,same,direct,opposite};
  }
  return {room:room.size,first:first.size,second:second.size,target:target.size,common:common.size,arms};
}
export function summarize(a){
  const n=a.length,positive=a.filter(t=>t.target);
  const names=Object.keys(a[0]?.arms??{}),metrics={};
  for(const name of names){
    const get=t=>t.arms[name],hits=positive.filter(t=>get(t).found),yes=a.filter(t=>get(t).size);
    const total=sum(a,t=>get(t).size),correct=sum(a,t=>get(t).found);
    const expected=sum(a,t=>t.room?get(t).size*t.target/t.room:0);
    metrics[name]={offered:yes.length,hit:hits.length,complete:hits.filter(t=>get(t).found===t.target).length,
      hitInAbsent:a.filter(t=>!t.target&&get(t).size).length,size:total,correct,incorrect:total-correct,
      same:sum(a,t=>get(t).same),expected,direct:sum(a,t=>get(t).direct),opposite:sum(a,t=>get(t).opposite),
      macroPrecision:sum(yes,t=>get(t).found/get(t).size)/(yes.length||1),
      macroRecall:sum(positive,t=>get(t).found/t.target)/(positive.length||1),
      macroNull:sum(positive,t=>get(t).size/t.room)/(positive.length||1)};
  }
  return {n,positive:positive.length,either:a.filter(t=>t.target||t.common).length,
    commonOnly:a.filter(t=>t.common&&!t.target).length,both:a.filter(t=>t.first&&t.second).length,
    cells:sum(a,t=>t.target),common:sum(a,t=>t.common),metrics};
}
function association(a){
  const left=summarize(a.filter(t=>t.required)),right=summarize(a.filter(t=>!t.required));
  const delta=left.n&&right.n?left.positive/left.n-right.positive/right.n:null;
  return {left,right,delta};
}
export function paired(records){
  const rows=records.map(({code,items})=>{
    const {left,right,delta}=association(items);
    return {code,required:[left.positive,left.n],other:[right.positive,right.n],delta};
  }).filter(r=>r.delta!=null);
  const differences=rows.map(t=>t.delta);
  return {n:rows.length,positive:differences.filter(x=>x>0).length,negative:differences.filter(x=>x<0).length,
    average:rows.length?sum(differences)/rows.length:null,rows};
}
export function main(path){
  const p=read(evidence+'U514a-protocol.json'),ref=read(evidence+'U514b-fixtures.json');
  const old=read(evidence+'U509b-effects.json.gz'),s=read(evidence+'U513b-activity.json.gz');
  assert.equal(digest(p),ref.protocol);assert.equal(digest(ref.links),ref.proof);
  assert.equal(digest(old.data),ref.parent);assert.equal(digest(s.records),s.summary.proof);
  const records=[];
  for(const {code,n,source,proof}of ref.links){
    const {frames}=read(join(path,code+'.json.gz'));
    assert.equal(digest(frames),proof);assert.equal(n,frames.length);
    const origin=old.data.find(t=>t.code===code),refItems=s.records.find(t=>t.code===code).items;
    assert.equal(origin.hash,source);
    const items=[];
    for(const {i,views}of frames){
      const refs=refItems.filter(t=>t.i===i);
      if(!refs[0]?.four)continue;
      const {kind,required}=refs[0];
      assert(refs.every(t=>t.four&&t.required===required&&t.kind===kind));
      assert.equal(sum(refs,t=>t.mass),1);
      const [x,a,b]=views;
      const q=proposeSites(x,a,b);
      const inv=proposeSites(x,b,a);
      assert.deepEqual(q.left,inv.right);assert.deepEqual(q.right,inv.left);
      const f=score(q,x,views[3],views[4]),old=origin.items.find(t=>t.i===i).contrast;
      assert.deepEqual(interaction(...views),old);assert(classify(old).both);
      const c=old.patterns;
      assert.equal(f.target,(c.aaaba??0)+(c.aaaab??0)+(c.aaabc??0));
      assert.equal(f.common,c.aaabb??0);
      items.push({i,kind,required,...f});
    }
    assert.equal(items.length,new Set(refItems.filter(t=>t.four).map(t=>t.i)).size);
    records.push({code,items});
  }
  const all=records.flatMap(t=>t.items),kinds=[...new Set(all.map(t=>t.kind))].sort();
  const groups=Object.fromEntries(kinds.map(k=>[k,association(all.filter(t=>t.kind===k))]));
  const both=association(all);
  const summary={protocol:digest(p),parents:[ref.proof,s.summary.proof],proof:digest(records),
    both,pooled:summarize(all),worlds:paired(records),groups,
    outsideMotion:summarize(all.filter(t=>t.kind!=='move.move'))};
  if(process.argv.includes('--save')){
    save(evidence+'U514c-sites.json.gz',{summary,records});save(evidence+'U514c-sites.json',summary);
  }
  const {rows,...stats}=summary.worlds;
  console.log(JSON.stringify([both.left.positive,both.left.n,both.right.positive,both.right.n,stats]));
  for(const [k,t]of Object.entries(summary.pooled.metrics))
    console.log(k,t.offered,t.hit,t.complete,t.size,t.correct,Math.round(t.expected),t.direct,t.opposite);
}
if(import.meta.main)main(process.argv[2]);
