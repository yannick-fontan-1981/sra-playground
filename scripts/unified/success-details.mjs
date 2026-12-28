import assert from 'node:assert/strict';
import {join} from 'node:path';
import {read,save,digest,evidence} from './harness.mjs';
import {inspect} from './panel.mjs';
import {dispatcher} from '../hid/native.mjs';
import {bench,signature} from './interventions.mjs';
import {geometry} from './success-orders.mjs';
import {midpoint} from '../../src/gsa/factors/scene.mjs';
import {examples,correspondences} from '../../src/gsa/factors/exemplars.mjs';

const data=evidence+'U213q-';
const same=(x,y)=>digest(x)===digest(y);
const claim=t=>t?.modeling?.question?.course;
const crop=(rows,[x,y,a,b])=>rows.slice(y,b+1).map(r=>r.slice(x,a+1)).flat();
const address=(s,x,y,w,h)=>({slot:s.i,selector:s.p,window:[x,y,x+w-1,y+h-1]});

// Independent literal rerun with each element missing in turn.
// The learner uses one pass over mismatch sets instead.
export function enumerate(model,slots,cut){
  const {sample,box}=model,w=sample[0].length,h=sample.length;
  const fields=[...slots],reference=sample.flat();
  const answers=[];
  for(let omit=-1;omit<reference.length;omit++){
    const hits=[];
    for(const s of fields){
      const rows=s.display;
      for(let y=0;y<=rows.length-h;y++)for(let x=0;x<=rows[y].length-w;x++){
        let agree=true;
        for(let i=0;i<reference.length;i++){
          if(i!==omit&&reference[i]!==rows[y+Math.floor(i/w)][x+i%w]){agree=false;break}
        }
        if(agree)hits.push(address(s,x+box[0],y+box[1],w,h));
      }
    }
    if(omit<0){assert.deepEqual(hits,cut.baseline);continue}
    const changed=cut.newMatches.find(t=>t.feature===omit);
    assert.equal(hits.length,cut.counts[omit]);
    const expected=[...cut.baseline,...(changed?.extra??[])].map(digest).sort();
    assert.deepEqual(hits.map(digest).sort(),expected);
    answers.push(hits.length);
  }
  return answers;
}
async function replayDetails(row,decisions){
  const h=dispatcher(row.seed),b=bench(h,row),tests=[];
  try{
    let state=await b.prefix(0),model,slots;
    for(const [i,d] of decisions.entries()){
      const q=claim(d),view=geometry(d.modeling.question,state);
      assert.equal(signature(state),b.expected(i));
      if(q.mode==='observe'){
        model=examples(view.scene(state)).find(v=>same(v.box,q.box)&&same(v.exemplar,q.exemplar));
        assert(model);
        state=await b.advance(i);
        const film=state.frames.map(frame=>view.scene({frame}).rows);
        slots=correspondences(film,model)[0].slots;
        continue;
      }
      if(q.mode!=='match'){state=await b.advance(i);continue}
      const cut=q.identity.omissions;
      const counts=enumerate(model,slots.values(),cut);
      const before=b.expected(i),level=row.steps[i].level;
      assert.deepEqual(cut.baseline[0].window,q.to);
      const reference=model.sample.flat(),h=model.sample.length,w=model.sample[0].length;
      assert.deepEqual(crop(view.scene(state).rows,q.to),reference);
      const rivals=cut.newMatches.flatMap(t=>t.extra.map(v=>({...v,feature:t.feature})));
      if(!rivals.length){
        const [id,x,y]=q.identity.evidence.nearest.id;
        const slot=[...slots.values()].find(s=>s.i===id);
        rivals.push(address(slot,x,y,w,h));
      }
      const results=[];
      for(const t of rivals){
        const act=p=>b.call(view.act({d:6,p}));
        let current=state;
        if(t.slot!==cut.baseline[0].slot)current=await act(t.selector);
        const seen=crop(view.scene(current).rows,t.window);
        const diff=reference.flatMap((v,j)=>v===seen[j]?[]:[j]);
        if(t.feature!=null)assert.deepEqual(diff,[t.feature]);
        else assert(diff.length>1);
        const command=midpoint(t.window),answer=await act(command);
        const credit=answer.levelsCompleted>=level;
        const restored=await b.restore(i,answer,credit,false);
        state=restored.state;
        assert.equal(signature(state),before);
        results.push({t,seen,command,diff,credit,after:signature(answer),restored:restored.restoration});
      }
      assert.deepEqual(view.act({d:6,p:midpoint(q.to)}).point,row.steps[i].point);
      state=await b.advance(i);
      tests.push({i,level,before,reference,counts,results,credit:state.levelsCompleted>=level,after:signature(state)});
    }
    assert.equal(state.state,'WIN');
    return {audit:row.audit,costs:b.costs,tests};
  }finally{h.close()}
}
if(import.meta.main&&process.argv[2]==='--replay'){
  const dir=join(process.argv[3],'native','counted-factoreddetailcuts');
  const packet=read(join(dir,'REWI.json.gz'));
  const row=inspect(packet,read(join(dir,'panel.json.gz')).manifest);
  const result=await replayDetails(row,packet.receipt.unified.decisions);
  console.log(result.costs,result.tests.map(t=>[t.i,t.results.length,t.results.filter(x=>x.credit).length]));
  save(data+'repairs.json.gz',result);
}

export function detailEvidence(){
  const p=read(data+'paired.json.gz'),r=read(data+'paired.json'),trials=read(data+'repairs.json.gz');
  assert.equal(r.chain,digest(p));
  const views=p.map(t=>{
    assert.equal(t.proof.hash,t.row.hash);assert.equal(t.row.audit,digest(t.decisions));
    const evidence=t.decisions.flatMap(d=>{
      const q=claim(d),v=q?.identity;
      if(q?.mode==='match')return v?.omissions??[];
      return v?.measurements?.flatMap(u=>u.omissions??[])??[];
    });
    return {code:t.row.code,view:t.row.view,active:t.row.policy===r.policies[1],
      finished:t.row.won===t.row.levels,assignments:evidence.length,
      cuts:evidence.reduce((n,u)=>n+u.counts.length,0),
      unresolved:evidence.filter(x=>x.baseline.length>1).length,
      essential:evidence.reduce((n,u)=>n+u.essential.length,0),
      extra:evidence.flatMap(x=>x.newMatches.flatMap(v=>v.extra)).length};
  });
  const ref=p.find(t=>t.row.view==='native'&&t.row.audit===trials.audit);
  assert(ref);
  const tests=trials.tests.map(t=>{
    const q=claim(ref.decisions[t.i]),v=q.identity.omissions;
    assert.equal(t.after,ref.row.steps[t.i].after);
    assert.equal(t.before,ref.row.steps[t.i-1].after);
    assert(t.credit&&q.mode==='match'&&q.prediction.credit);
    assert.deepEqual(v.counts,t.counts);
    const candidates=v.newMatches.flatMap(m=>m.extra.map(x=>({...x,feature:m.feature})));
    if(candidates.length)assert.deepEqual(t.results.map(u=>u.t),candidates);
    else assert.equal(t.results.length,1);
    for(const u of t.results){
      assert.deepEqual(midpoint(u.t.window),u.command);
      assert.deepEqual(t.reference.flatMap((a,j)=>a===u.seen[j]?[]:[j]),u.diff);
      if(u.t.feature!=null)assert.deepEqual(u.diff,[u.t.feature]);
      else assert.equal(u.diff.length,q.identity.evidence.nearest.distance);
    }
    return {level:t.level,count:t.counts.length,essential:v.essential.length,
      alternatives:t.results.length,isolated:candidates.length,counterexamples:t.results.filter(u=>u.credit).length};
  });
  assert.equal(tests.length,ref.row.levels);
  return {chain:r.chain,views,tests,costs:trials.costs,controls:digest(trials)};
}
