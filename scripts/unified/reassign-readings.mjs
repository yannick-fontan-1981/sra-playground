// The tester may exchange measurements, never outcomes or commands.
// An unmatched reading remains intact and contributes no evidence of
// sensitivity to its content. Keep the common support explicit.
import assert from 'node:assert/strict';
import {bundle,learn,ask,evaluate} from './review-after-action.mjs';
import {exclusions} from './partition.mjs';
import {include} from './predict-order.mjs';
import {digest,evidence,read,save,sum} from './harness.mjs';
import {reviewFirst,orientation} from '../../src/gsa/factors/review-first.mjs';

export function alternatives(x,side,peers,count){
  const n=side.measured.length;
  return peers.filter(y=>x.i!==y.i&&x.record.kind===y.record.kind)
    .flatMap(y=>y.sides.map(t=>t.measured))
    .filter(t=>!count||n===t.length);
}
export function controller(worlds,p,sets,reference,count){
  const tasks=[];
  for(const w of worlds){
    const model=learn(worlds.filter(y=>!sets.get(w.code).has(y.code)),p);
    const ref=reference.find(d=>d.code===w.code);
    for(const x of w.examples){
      const prior=ask(model,x,p,'prior'),q=ref.answers.find(y=>x.i===y.i);
      assert.deepEqual(prior,q.prior);
      const {kind}=x.record;
      const k=orientation(model.before,x.forecast).preference;
      for(const t of prior){
        const side=x.sides[t.first===1?0:1];
        const others=alternatives(x,side,w.examples,count);
        const params={weights:model.weights,kind,initial:k*t.first,margin:p.reviewMargin,mean:model.means.get(kind)??0};
        const request=observed=>reviewFirst({...params,observed}).reverse;
        assert.equal(request(side.measured),t.choices.mean);
        tasks.push({code:w.code,i:x.i,first:t.first,mass:t.mass,original:t.choices.mean,empty:request([]),
          // Replacing the reading by the learned expectation cancels its effect.
          expected:params.initial< -params.margin-1e-9,
          options:others.map(request),sign:x.required?t.first===x.sign?-1:1:0});
      }
    }
  }
  return tasks;
}
export function random(seed){
  let s=seed>>>0;
  return ()=>{s=(Math.imul(1664525,s)+1013904223)>>>0;return s/4294967296};
}
export function reassess(tasks,p){
  const rng=random(p.seed);
  const paired=tasks.filter(t=>t.options.length);
  const score=(xs,key)=>sum(xs,t=>t[key]?t.sign*t.mass:0);
  const result=[];
  for(let i=0;i<p.permutations;i++){
    let net=0,switches=0;
    for(const t of paired){
      if(!t.options[Math.floor(rng()*t.options.length)])continue;
      switches+=t.mass;net+=t.sign*t.mass;
    }
    result.push({switches,net});
  }
  const nets=result.map(t=>t.net).sort((a,b)=>a-b);
  const real=score(paired,'original');
  return {mass:sum(tasks,t=>t.mass),paired:sum(paired,t=>t.mass),worlds:new Set(paired.map(t=>t.code)).size,
    sensitive:sum(paired,t=>t.options.some(v=>v!==t.original)?t.mass:0),
    real,switches:sum(paired,t=>t.original?t.mass:0),empty:score(paired,'empty'),expected:score(paired,'expected'),
    reassigned:{min:nets[0],max:nets.at(-1),average:sum(nets)/nets.length,
      switches:sum(result,t=>t.switches)/result.length,atLeast:nets.filter(n=>n>=real).length},result};
}
export function main(){
  const q=read(evidence+'U501a-protocol.json'),p=read(evidence+'U500a-protocol.json');
  const r=read(evidence+'U499b-material.json.gz'),a=read(evidence+'U496b-readings.json.gz');
  const b=read(evidence+'U493c-adjacent.json.gz'),ref=read(evidence+'U500b-review.json.gz');
  assert.deepEqual(r.summary.parents,[digest(a.records),digest(b.all)]);
  assert.equal(digest(r.data),ref.summary.parent);assert.equal(digest(ref.records),ref.summary.proof);
  const {sets}=exclusions(read(evidence+'U28-bank.json.gz').identities);
  const source=bundle(include(a.records,b.all),r.data),samples={},controls={};
  for(const name of ['kind','count']){
    const tasks=controller(source,p,sets,ref.records,name==='count');
    const {result,...summary}=reassess(tasks,q);
    const cases=ref.records.flatMap(t=>t.answers);
    assert.equal(sum(tasks,t=>t.original?t.mass*t.sign:0),evaluate(cases,'prior').metrics.mean.net);
    samples[name]=result;controls[name]=summary;
  }
  const summary={protocol:digest(q),parent:ref.summary.proof,proof:digest(samples),controls};
  if(process.argv.includes('--save')){
    save(evidence+'U501b-reassigned.json.gz',{summary,samples});
    save(evidence+'U501b-reassigned.json',summary);
  }
  console.log(JSON.stringify(controls));
}
if(import.meta.main)main();
