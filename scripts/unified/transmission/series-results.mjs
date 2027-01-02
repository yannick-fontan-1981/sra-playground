// Examiner only. Recompute the forecast conjunctions, the first
// divergence of each ablation and the paired downstream exposure.
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {paired,contrast,focus} from './series.mjs';
import {execute} from './matched.mjs';
import {by,contrastOf} from './impact.mjs';
import {general as earlier} from './supply-results.mjs';

const source='d729a6ef1ed8f71567f300e5b28088cb51c7ab24';
const outputs=['cases','general','levels'].map(k=>'docs/unified/evidence/U882b-'+k+'.json.gz');
const previous='docs/unified/evidence/U879b-general.json.gz';
const read=e=>e.review?.reads.find(t=>t.relation==='registration');
const acquisition=e=>e.proof.acquisition;
const point=(a,b)=>contrastOf(a,b).first?.at;

export function checkSeries(r){
  assert.equal(r.finished,true);
  assert.equal(r.events.length,r.steps.length);
  const starts=[],teaching=[],receipt=[];
  let prior;
  for(const [i,e]of r.events.entries()){
    const x=acquisition(e),p=x.planned;
    assert(p);
    const proved=read(e);
    assert.equal(proved.status,'confirmed');
    const t=e.proof.command;
    assert.equal(t.d,p.edit==='run'?5:6);
    assert.equal(e.review.credit,p.finish);
    if(!prior||prior.level!==r.steps[i].level){
      assert.equal(p.at,0);
      const {ground:f,selected:a}=x;
      assert.equal(f.directions.length,4);
      assert(f.directions.every(([d,v])=>d.every((n,j)=>n*f.scale===v[j])));
      assert.equal(a.ticks+a.edits.length,p.left);
      assert.equal(p.left,r.cost[starts.length]);
      assert.deepEqual(f.retained,teaching.at(-1)?.after??[]);
      starts.push({at:i+1,axes:f.axes,sites:f.sites,supported:f.complete,roles:f.positions.length,
        old:f.retained.length,passive:f.passive.length,capacity:f.capacity,
        attempts:x.attempts,edits:a.edits.length,ticks:a.ticks,word:a.word});
    }else{
      assert.equal(p.at,prior.at+1);
      assert.equal(p.left,prior.left-1);
    }
    if(p.finish){
      assert.equal(p.left,1);
      const {distinguished,after}=proved.succession;
      for(const t of distinguished)assert(!p.contrasts.some(v=>v.color===t.color&&v.alsoFinish));
      teaching.push({at:i+1,distinguished,after});
    }else{
      assert(proved.actual.pixels>0);
      assert.deepEqual(proved.actual.visible.map(t=>t.c),p.word);
      receipt.push({at:i+1,pixels:proved.actual.pixels,excluded:proved.revision.distinguished});
    }
    prior={...p,level:r.steps[i].level};
  }
  assert.equal(starts.length,r.won);
  assert(teacherAmbiguity(teaching));
  return {starts,teaching,receipt};
}
const teacherAmbiguity=t=>t.some(x=>!x.distinguished.length);

function targeted({groups,report}){
  const row=k=>by(groups,k,'STCK');
  const base=row('combined');
  const check=checkSeries(base);
  report.combined.evidence=check;
  report.combined.source=Object.fromEntries(Object.keys(contrast).map(k=>{
    const r=row(k);
    return [k,{won:r.won,n:r.steps.length,first:point(base,r)??null,branches:Math.max(...r.events.map(e=>e.proof.cost.branches)),
      levels:r.cost,paid:r.events.filter(t=>acquisition(t)?.ground).length}];
  }));
  for(const k of ['reply','effects','neither','previous','onlypush','noaxis','noorder','single','reversed','backward'])assert.equal(row(k).won,0);
  for(const k of ['cold','forget','merged','prior','silent','untimed','safe'])assert.equal(row(k).won,1);
  for(const k of ['passiveink','onlyloss'])assert.equal(row(k).won,3);
  for(const k of ['nospan','flat','plain'])assert.equal(row(k).hash,base.hash);
  for(const k of ['earliest','inverted']){
    assert.equal(row(k).won,base.won);assert(row(k).steps.length>base.steps.length);
    checkSeries(row(k));
  }
  for(const k of ['single','nospan']){
    const a=acquisition(row(k).events[0]),b=acquisition(base.events[0]);
    for(const tag of ['planned','selected','ground','attempts','consultation'])assert.deepEqual(a[tag],b[tag]);
  }
  assert.equal(point(base,row('single')),1);
  assert.equal(point(base,row('forget')),7);
  assert.equal(point(base,row('passiveink')),23);
  for(const code of focus.filter(t=>t!==base.code)){
    const ref=by(groups,'combined',code);
    for(const k of Object.keys(contrast)){
      const r=by(groups,k,code);
      if(k==='noorder'&&code==='SEQN')assert(r.won<ref.won);
      else assert.equal(r.hash,ref.hash);
    }
  }
}

export function general(s){
  earlier(s);
  const {groups,report}=s;
  const x=by(groups,'active','STCK');
  report.active.evidence=checkSeries(x);
  for(const name of ['passive','unlinked','empty'])assert.equal(by(groups,name,x.code).won,0);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
  execute({source,outputs,previous,paired,contrast,focus,targeted,general});
