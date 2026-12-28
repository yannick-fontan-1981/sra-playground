// Independently replay each forecast of a wasted out-and-back repair.
// Use public, solved paths only. Never present a fork to the acting policy.
import assert from 'node:assert/strict';
import {read,save,evidence,digest,check,sum} from './harness.mjs';
import {dispatcher} from '../hid/native.mjs';
import {bench,signature} from './interventions.mjs';
import {evaluate,series} from './success-paired.mjs';
import {scan,midpoint} from '../../src/gsa/factors/scene.mjs';
import {remaining} from '../../src/gsa/factors/insets.mjs';
import {different} from '../../src/gsa/factors/interventions.mjs';
const reference=()=>read(evidence+'U211q-paired.json.gz');
const selected=data=>data.filter(t=>!t.row.policy.includes('without')&&t.row.view==='native');
const plan=q=>q.modeling?.question?.regularity;
function choices(record){
  return record.decisions.flatMap((d,i)=>{
    const q=plan(d),repeat=q?.experiment?.repeat;
    if(!repeat)return [];
    const [x,y]=midpoint(q.sites[repeat.site]);
    const level=record.row.steps[i].level;
    const end=record.row.steps.findIndex((t,j)=>j>i&&t.level!==level);
    return [{i,level,end:end<0?record.row.steps.length:end,
      test:{action:6,point:{x,y}},repeat}];
  });
}
export async function trials(data){
  const rows=[];
  for(const t of selected(data)){
    const r=t.row,experiments=choices(t);
    if(!experiments.length)continue;
    check(r);assert.equal(t.proof.hash,r.hash);
    assert.equal(digest(t.decisions),r.audit);
    const h=dispatcher(r.seed),b=bench(h,r),answers=[];
    try{
      for(const issue of experiments){
        const {i,end,test,level,repeat}=issue;
        const q=plan(t.decisions[i]);
        const arms=[];
        for(const n of [1,2]){
          let o=await b.prefix(i);
          const before=remaining(scan(o.frame),q.sites);
          assert.deepEqual(before,q.values);
          const edits=[];
          for(let k=0;k<n;k++){
            assert(o.availableActionIds.includes(test.action));
            o=await b.call(test);
            const changes=different(before,remaining(scan(o.frame),q.sites));
            edits.push({changes,hash:signature(o),reference:signature(o)===b.expected(i)});
          }
          const trail=[];
          for(let j=i;j<end&&o.state==='NOT_FINISHED'&&o.levelsCompleted<level;j++){
            if(!o.availableActionIds.includes(r.steps[j].action))break;
            o=await b.call(r.steps[j]);
            trail.push(signature(o));
          }
          const credit=o.levelsCompleted>=level;
          arms.push({n,edits,trail,credit,state:o.state,same:signature(o)===b.expected(end),
            prediction:repeat.attempts[n].outcomes.filter(v=>v.fulfilled===credit).map(v=>v.name)});
        }
        answers.push({issue,arms});
      }
      rows.push({source:r.hash,code:r.code,costs:b.costs,answers});
    }finally{h.close()}
    console.log(r.code,answers.length,b.costs.paid);
  }
  return rows;
}
export function review(data,rows){
  const report=read(evidence+'U211q-paired.json');
  assert.deepEqual(evaluate(data,report.policies,series.U211q[2]),report);
  const cases=selected(data).filter(t=>choices(t).length);
  assert.deepEqual(rows.map(t=>t.code),cases.map(t=>t.row.code));
  return rows.map(({source,code,costs,answers},j)=>{
    const ref=cases[j];
    assert.equal(source,ref.row.hash);
    assert.deepEqual(answers.map(t=>t.issue),choices(ref));
    for(const {issue,arms:[a,b]} of answers){
      assert(issue.repeat.avoidable);
      assert.equal(a.n,1);assert.equal(b.n,2);
      assert.deepEqual(a.edits[0],b.edits[0]);
      assert.equal(issue.end-issue.i,plan(ref.decisions[issue.i]).wrong.length);
      for(const w of [a,b])assert.deepEqual(w.prediction,
        issue.repeat.attempts[w.n].outcomes.filter(y=>y.fulfilled===w.credit).map(y=>y.name));
    }
    const count=f=>sum(answers,t=>+!!f(t));
    return {source,code,tests:answers.length,one:count(t=>t.arms[0].credit),
      two:count(t=>t.arms[1].credit),same:count(t=>t.arms[1].same),
      restored:count(t=>t.arms[1].edits[1].reference),
      isolated:count(t=>t.arms[0].edits[0].changes.join()===String(t.issue.repeat.site)),
      terminal:count(t=>t.arms[0].state==='GAME_OVER'),costs};
  });
}

// Distinguish a trial proposed on one occurrence from extrapolation
// supported by several origins. Cross-check against the independently
// issued public response for the intervention, including corrections
// made before a confirming law has been selected.
export function scopeEvidence(data){
  return data.filter(t=>!t.row.policy.includes('without')).map(({row,decisions})=>{
    const {code,view}=row;
    assert.equal(row.audit,digest(decisions));
    let issued=0,trials=0,projections=0,multiple=0,matched=0,refuted=0,open=0,choice=0;
    for(const d of decisions){
      const t=d.modeling?.question,q=t?.regularity??t?.projection;
      const x=q?.experiment;
      if(!x)continue;
      issued++;
      if(x.probe){
        assert.equal(x.probe.index,q.index);
        assert.deepEqual(q.path,[q.index]);
        trials++;
        if(q.index!==q.wrong[0])choice++;
      }
      if(t.regularity&&q.path.length>1){
        assert(x.origins.length>1&&x.agrees);
        multiple++;
      }
      if(!x.forecast)continue;
      projections++;
      const query=t.hypotheses.find(y=>y.relation==='sitesAffected');
      const returned=d.modelReceipt.observed.find(y=>y.id===query.id);
      if(returned?.actual==null){open++;continue}
      if(digest(x.forecast)===digest(returned.actual))matched++;
      else refuted++;
    }
    return {code,view,issued,trials,choice,multiple,projections,matched,refuted,open};
  });
}

if(import.meta.main){
  const op=process.argv[2]??'--check',data=reference();
  const file=evidence+'U211q-cycles.json.gz';
  const results=op==='--write'?await trials(data):read(file);
  const summary=review(data,results);
  if(op==='--write')save(file,results);
  else assert.equal(op,'--check');
  console.log(JSON.stringify(summary));
}
