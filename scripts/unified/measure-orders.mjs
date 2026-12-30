// Teacher-only. Inspect both public first steps. No knowledge of either
// second step's actual result is required to generate these measurements.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {existsSync} from 'node:fs';
import {digest,evidence,save,read,sum} from './harness.mjs';
import {admitted} from './observed-repertoire.mjs';
import {bench,signature} from './interventions.mjs';
import {dispatcher} from '../hid/native.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {recentlyMoved,readContributions} from '../../src/gsa/factors/credited-relations.mjs';
import {OrderReader,subtract,general} from '../../src/gsa/factors/order-readings.mjs';

const cmd=t=>({d:t.action,...t.point&&{p:[t.point.x,t.point.y]}});
function actual(s,a,n,motion,b){
  const prior={s,command:a,motion};
  const simple=general(readContributions(s,prior,motion)(b));
  const present=general(readContributions(n,prior,recentlyMoved(s,a,n,motion))(b));
  return subtract(present,simple);
}
function ready(state,b,level){
  return state.state==='NOT_FINISHED'&&state.levelsCompleted<level&&state.availableActionIds.includes(b.d);
}
function oneSide(s,a,n,motion,b,record){
  return {models:record.models,predicted:record.predictions,measured:actual(s,a,n,motion,b)};
}
async function measure(row,records,limits){
  const h=dispatcher(row.seed),b=bench(h,row),questions=new Map(records.items.map(t=>[t.i,t]));
  const reader=new OrderReader(limits),items=[];
  try{
    let state=await b.prefix(0),s=scan(state.frame);
    for(const [i,t]of row.steps.entries()){
      assert.equal(signature(state),b.expected(i));
      const a=cmd(t),q=questions.get(i);
      let candidate;
      if(q){
        const other=row.steps[q.j],c=cmd(other);
        assert(state.availableActionIds.includes(c.d));
        const read=reader.prepare(s,true);
        const first=read(a,c),second=read(c,a);
        const expected=q.sign>0?first:second;
        const {models,predictions,...check}=expected;
        assert.deepEqual(check,q.record);
        const branch=await b.call(other);
        const ref=signature(branch),film=digest(branch.frames);
        const good=ready(branch,a,t.level),after=good?scan(branch.frame):undefined;
        const result=await b.restore(i,branch,branch.levelsCompleted>=t.level,i===0||row.steps[i-1].level!==t.level);
        assert.equal(signature(result.state),b.expected(i));
        candidate={c,first,second,good,after,ref,film,method:result.restoration};
      }
      state=await b.advance(i);
      const credit=state.levelsCompleted>=t.level,after=scan(state.frame);
      if(q){
        const {c,first,second,good,after:delayed,ref,film,method}=candidate;
        const item={i,j:q.j,ref,film,method,firstReadable:ready(state,c,t.level),otherReadable:good};
        if(item.firstReadable&&good){
          const right=oneSide(s,a,after,reader.motion,c,first),left=oneSide(s,c,delayed,reader.motion,a,second);
          item.sides=q.sign>0?[right,left]:[left,right];
        }
        items.push(item);
      }
      reader.observe(s,a,after,credit);
      s=after;
    }
    assert.equal(state.state,'WIN');
    return {code:row.code,source:row.hash,costs:b.costs,items};
  }finally{h.close()}
}
export async function main(input,out,part,count){
  const cfg=read(evidence+'U496a-protocol.json'),p=read(evidence+'U499a-protocol.json');
  const base=read(evidence+'U496b-readings.json.gz');
  assert.equal(base.summary.protocol,digest(cfg));assert.equal(base.summary.proof,digest(base.records));
  const {rows}=admitted(input),data=[],protocol=digest(p);
  // The most expensive native dispatchers are staggered by prefix length.
  const ordered=rows.toSorted((x,y)=>y.steps.length-x.steps.length);
  for(const [index,row]of ordered.entries()){
    if(part>=0&&index%count!==part)continue;
    const record=base.records.find(t=>t.code===row.code);
    assert.equal(row.hash,record.source);
    const path=join(out,row.code+'.json.gz'),parent=digest(record);
    if(!existsSync(path)){
      assert(part>=0);
      const result=await measure(row,record,cfg);
      save(path,{protocol,parent,...result});
    }
    const entry=read(path);
    assert.equal(entry.protocol,protocol);assert.equal(entry.parent,parent);assert.equal(entry.source,row.hash);
    data.push(entry);console.log(index,entry.costs.paid,entry.items.length);
  }
  if(part<0){
    const controls=read(evidence+'U493c-adjacent.json.gz');assert.equal(digest(controls.all),controls.summary.proof);
    for(const d of data){
      const q=controls.all.find(t=>t.code===d.code);assert.equal(d.source,q.source);
      for(const item of d.items){
        const t=q.cases.find(r=>r.i===item.i).trials[0];assert.equal(t.at,1);
        assert.equal(t.history[0].after,item.ref);assert.equal(t.history[0].film,item.film);
      }
    }
    const costs=Object.fromEntries(Object.keys(data[0].costs).map(k=>[k,sum(data,w=>w.costs[k])]));
    const all=data.flatMap(t=>t.items),n=all.length;
    assert.equal(costs.paid,sum(rows,t=>t.steps.length)+n+costs.attempted+costs.repeated);
    const summary={protocol,proof:digest(data),parents:[base.summary.proof,controls.summary.proof],n,
      measured:all.filter(t=>t.sides).length,costs};
    save(evidence+'U499b-material.json.gz',{summary,data});console.log(JSON.stringify(summary));
  }
}
if(import.meta.main){
  const [input,out,i,n]=process.argv.slice(2);
  await main(input,out,Number(i),Number(n));
}
