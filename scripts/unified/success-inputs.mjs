// Access the same public screen by replaying the same prefix before
// each intervention. Compare the whole movie as well as credit.
import assert from 'node:assert/strict';
import {dispatcher} from '../hid/native.mjs';
import {bench,signature} from './interventions.mjs';
import {reference} from './teaching-sources.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {diagrams} from '../../src/gsa/factors/marked-graphs.mjs';
import {variants,setting,itinerary} from '../../src/gsa/factors/prescribed.mjs';
import {read,save,digest,evidence} from './harness.mjs';
const path=evidence+'U212f-channels.json.gz';
const press=([x,y])=>({action:6,point:{x,y}});
export async function capture(t){
  const r=t.source,host=dispatcher(r.seed),b=bench(host,r);
  const rows=[];
  try{
    for(const [i,step]of r.steps.entries()){
      if(step.action!==5)continue;
      const base=await b.prefix(i-1);
      const map=diagrams(scan(base.frame))[0];
      const state=await b.advance(i-1);
      const arm=setting(map,state.frame);
      assert(arm?.action);
      const controls=variants(arm,state.availableActionIds);
      const other=map.cells.find((c,j)=>j!==arm.p&&c.color===map.common);
      const trials=[];
      for(const init of ['none','given','changed'])for(const c of controls){
        let screen=await b.prefix(init==='none'?i-1:i);
        if(init==='changed')screen=await b.call(press(other.p));
        const marker=setting(map,screen.frame);
        const action=c.p?press(c.p):{action:c.d};
        const next=await b.call(action),frames=next.frames??[];
        const trace=itinerary(map,marker,frames);
        const credit=next.levelsCompleted>screen.levelsCompleted;
        trials.push({init,action,before:signature(screen),arm:marker??null,after:signature(next),
          credit,frames,film:digest(frames),trace:trace??null});
      }
      const source=trials.find(t=>t.init==='given'&&t.action.action===5);
      assert.equal(source.after,step.after);
      assert.equal(source.film,step.film);
      rows.push({i,level:step.level,trials});
    }
    return {source:r.hash,rows,costs:b.costs};
  }finally{host.close()}
}
export function verifyInputs(proof){
  const results=[];
  for(const {i,level,trials}of proof.rows){
    assert.equal(trials.length,6);
    const row={i,level,inputs:[]};
    for(const init of ['none','given','changed']){
      const pair=trials.filter(t=>t.init===init);
      assert.deepEqual(pair.map(t=>t.action.action),[5,6]);
      const [a,b]=pair;
      assert.equal(a.before,b.before);
      assert.deepEqual(a.arm,b.arm);
      for(const w of pair)assert.equal(digest(w.frames),w.film);
      const same=a.after===b.after&&a.credit===b.credit&&a.film===b.film;
      row.inputs.push({init,same,credit:a.credit,steps:a.frames.length,armed:a.arm?.p??null,
        launched:!!a.trace,neutral:a.before===a.after&&b.before===b.after});
    }
    assert.notEqual(row.inputs[1].armed,row.inputs[2].armed);
    results.push(row);
  }
  return {results,source:proof.source,proof:digest(proof)};
}
export function inputs(){return read(path)}
if(import.meta.main){
  const t=reference('GLOB');
  if(process.argv[2]==='--capture')save(path,await capture(t));
  const proof=inputs(),check=verifyInputs(proof);
  assert.equal(check.source,t.source.hash);
  for(const row of check.results)console.log(row.i,row.inputs.map(t=>[+t.same,+t.credit,t.steps,+t.launched,+t.neutral].join('/')).join(' '));
  console.log(proof.costs);
}

// Audit the same sequence solver in the common policy and in the
// independent paired interventions. Do not identify a failed prediction
// with a failure of the observation pipeline.
export function activeInputs(tag){
  const name=evidence+tag+'-paired.json',q=read(name),body=read(name+'.gz');
  assert.equal(digest(body),q.chain);
  const channels=verifyInputs(inputs());
  const active=body.filter(t=>t.row.code==='GLOB'&&!t.row.policy.includes('without'));
  assert.equal(active.length,3);
  const measurements=active.map(({row,decisions})=>{
    assert.equal(digest(decisions),row.audit);
    const jobs=decisions.flatMap((d,i)=>{
      const proposal=d.modeling?.question?.course,reading=d.modelReceipt?.itinerary?.find(t=>t.experiment);
      if(proposal?.law!=='prescribed'||!reading?.selected||proposal.role!=='release')return [];
      const {vote,word}=proposal,{trace,confirmed,prior,remaining,gate}=reading.experiment;
      assert.equal(word.length+1,vote.widths.length);
      assert.equal(vote.paths.length,word.length);
      assert.equal(trace.paths.length,word.length);
      return [{i:i+1,confirmed,prior,remaining,gate:gate?.relation,channel:row.steps[i].action,
        mergers:vote.mergers,extended:trace.paths.some(t=>t.length>1),
        stationary:trace.ends.some((v,j)=>j>0&&v===trace.ends[j-1]),
        stages:trace.ends.length,revised:proposal.rejected>0}];
    });
    assert(jobs.some(t=>!t.confirmed&&t.remaining>0&&t.remaining<t.prior));
    assert(jobs.some(t=>t.revised&&t.confirmed&&t.extended));
    assert(jobs.some(t=>t.stationary)&&jobs.some(t=>t.mergers>0));
    assert.equal(new Set(jobs.map(t=>t.channel)).size,2);
    return {view:row.view,jobs,gestures:row.steps.length,won:row.won};
  });
  const controls=channels.results.flatMap(t=>t.inputs);
  assert(controls.length&&controls.every(t=>t.same&&(t.init==='none'?t.neutral&&!t.launched:t.launched)));
  return {source:q.source,chain:q.chain,measurements,proof:channels.proof,controls:controls.length};
}
