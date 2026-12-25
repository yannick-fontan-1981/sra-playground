// Audit only public frames from an independent replay. A recorded
// provenance must identify the last visible value at the same point
// after the last restoration. Repeated uses do not add observations.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {join} from 'node:path';
import {collect} from './factored-results.mjs';
import {read,save,sum,digest} from './harness.mjs';
import {replay} from './replay.mjs';

function screen(frame){
  const freq=new Map();
  for(const row of frame)for(const v of row)freq.set(v,1+(freq.get(v)??0));
  const ranked=[...freq].sort((a,b)=>b[1]-a[1]);
  if(ranked[0][1]>=(frame.length*frame[0].length)/3&&ranked[0][1]!==ranked[1]?.[1])return ranked[0][0];
}
export function origin(memory,frame,reference){
  const records=[];
  for(const [x,y,color] of reference.places){
    const prior=memory.get(x+','+y);
    assert(prior);
    assert.equal(prior.color,color);
    assert.notEqual(frame[y][x],color);
    records.push([x,y,color,prior.i]);
  }
  const claimed=new Set(reference.refs);
  const actual=new Set(records.map(([x,y])=>memory.get(x+','+y).ref));
  assert.deepEqual(actual,claimed);
  assert(records.length>0);
  return records;
}
function requests(decision){
  const q=decision.modeling?.question;
  const used=q?.calculation?.recalled;
  const learned=decision.modelReceipt?.accord?.learned??[];
  return [...used?[{kind:'decision',record:used}]:[],
    ...learned.filter(t=>t.recalled).map(t=>({kind:'update',record:t.recalled,conditional:t.conditional}))];
}
export async function verify(row,decisions){
  const {code,hash,won}=row;
  assert.equal(decisions.length,row.steps.length);
  let masked=0,intervals=0,protectedLaws=0;
  const discoveries=[],uses=[];
  for(const [i,d]of decisions.entries()){
    const q=d.modeling?.question;
    const receipt=d.modelReceipt;
    if(receipt?.surface?.active)masked++;
    if(q?.discovery){
      const {support,contrary,expected,radius,cells,via,reserve}=q.discovery;
      assert(support>contrary&&cells>0&&radius>0&&expected>=0);
      assert(q.steps.length>0&&q.steps.length<=reserve);
      if(via)assert(via<=q.steps.length);
      const index=q.hypotheses.findIndex(h=>h.relation==='freshEvidence');
      assert.equal(index>=0,expected>0);
      let outcome;
      if(expected){
        const r=receipt.observed[index];
        assert.equal(q.hypotheses[index].id,r.id);
        assert.equal(q.hypotheses[index].expect,true);
        outcome=r.actual??null;
        assert.equal(r.matched,outcome);
      }
      discoveries.push({i,level:row.steps[i].level,cells,expected,...expected&&{outcome}});
    }
    for(const {upper,free,distance}of receipt?.accord?.push??[]){
      if(!upper)continue;
      intervals++;
      assert.deepEqual(Object.keys(upper),Object.keys(free));
      for(const k in free)assert(upper[k]>=free[k]);
      if(Object.keys(free).some(k=>free[k]<distance&&distance<=upper[k]))protectedLaws++;
    }
  }
  let checked;
  if(decisions.some(d=>requests(d).length)){
    let level,shade;
    const memory=new Map();
    checked=await replay(row,(before,after,i,step)=>{
      const d=decisions[i];
      if(level!==before.level){
        memory.clear();
        level=before.level;
        shade=screen(before.frame);
      }
      if(step.action==='reset'||step.action==='undo'){
        assert.equal(requests(d).length,0);
        level=undefined;
        return;
      }
      for(let y=0;y<before.frame.length;y++)for(let x=0;x<before.frame[y].length;x++){
        const color=before.frame[y][x];
        if(color!==shade)memory.set(x+','+y,{ref:d.source,color,i});
      }
      for(const {kind,record,conditional}of requests(d)){
        assert(shade!=null);
        const provenance=origin(memory,before.frame,record);
        for(const [x,y,,j]of provenance){
          assert(j<i);
          assert.equal(before.frame[y][x],shade);
          assert.equal(row.steps[j].level,level);
        }
        uses.push({i,level,kind,provenance,...kind==='update'&&{conditional}});
      }
    });
  }
  return {code,hash,won,masked,intervals,protectedLaws,discoveries,uses,...checked&&{checked}};
}
export function totals(list){
  const uses=list.flatMap(t=>t.uses),checks=list.flatMap(t=>t.discoveries);
  const plans=uses.filter(x=>x.kind==='decision'),updates=uses.filter(x=>x.kind==='update');
  const asked=checks.filter(x=>x.expected);
  return {mask:list.filter(x=>x.masked).map(x=>x.code),search:list.filter(x=>x.discoveries.length).map(x=>x.code),
    map:list.filter(x=>x.uses.length).map(x=>x.code),explorations:checks.length,
    tested:asked.length,positive:asked.filter(x=>x.outcome===true).length,
    negative:asked.filter(x=>x.outcome===false).length,unknown:asked.filter(x=>x.outcome==null).length,
    uses:plans.length,points:sum(plans,t=>t.provenance.length),updates:updates.length,
    conditional:updates.filter(x=>x.conditional).length,protectedLaws:sum(list,x=>x.protectedLaws),
    intervals:sum(list,x=>x.intervals),replayed:sum(list,x=>x.checked?.count??0)};
}
export async function inspect(folder){
  const {manifest,proof,rows:source}=collect(folder);
  const rows=[];
  for(const row of source)rows.push(await verify(row,read(join(folder,row.code+'.json.gz')).receipt.unified.decisions));
  return {manifest,proof,rows,summary:totals(rows),hash:digest(rows)};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [file,...folders]=process.argv.slice(2),show=folders[0]==='--show';
  const arms=show?read(file):[];
  if(!show)for(const folder of folders)arms.push(await inspect(folder));
  for(const arm of arms){
    assert.equal(digest(arm.rows),arm.hash);
    assert.deepEqual(totals(arm.rows),arm.summary);
    console.log(arm.manifest.policy,arm.summary);
  }
  if(!show)save(file,arms);
}
