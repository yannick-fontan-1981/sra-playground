// Offline systematic questions. Every result here is conditional on
// a symbolic encoding. Preserve counterexamples, open questions and
// untested connections instead of assigning a synthetic coverage score.
import assert from 'node:assert/strict';
import {digest,evidence,save,sum} from './harness.mjs';
import {exercises} from './widening-examples.mjs';
import {inverseProblem,investigate} from './widening-inquiry.mjs';
import {derive,preimage} from '../../src/gsa/factors/finite-relations.mjs';
import {methods as m} from '../../src/gsa/factors/inquiry-methods.mjs';
import {transport,independent} from '../../src/gsa/factors/finite-transport.mjs';
import {start,applyRule,connect,license} from '../../src/gsa/factors/finite-handoff.mjs';
import {sameEncoding as same,indices,distinct} from '../../src/gsa/factors/collections.mjs';

const forecast=(c,t)=>derive(c.contract.formula,t.values,t.law);
const paired=c=>c.samples.map(t=>forecast(c,t));
function adapt(c,params){
  const q=c.samples.map(t=>transport(c.contract.formula,t,params));
  const samples=q.map(({values,law})=>({values,law}));
  const expected=c.expected.map((v,i)=>q[i].encode(v));
  return {samples,expected,contract:c.contract};
}
function check(c,params,seed){
  const q=adapt(c,params);
  assert.deepEqual(paired(q),q.expected);
  assert(inverseProblem(q,seed).solved);
  return {different:!same(q.samples,c.samples),observable:!same(c.expected,q.expected)};
}
function domains(c){
  const stock=distinct(c.samples.flatMap(t=>t.values));
  stock.push(Math.max(0,...stock)+1);
  const trials=[],swaps=[];
  for(const [branch,sample] of c.samples.entries()){
    const {values,law}=sample;
    const candidate=(trial,i,j)=>{
      const output=forecast(c,{values:trial,law});
      return {branch,i,j,trial,output,stable:output==null?null:same(output,c.expected[branch])};
    };
    for(const i of indices(values.length)){
      for(const value of stock)if(value!==values[i])trials.push(candidate(values.with(i,value),i));
      for(let j=0;j<i;j++)if(values[i]!==values[j])
        swaps.push(candidate(values.with(i,values[j]).with(j,values[i]),i,j));
    }
  }
  return {trials,swaps};
}
function substitution(c,trials){
  const stable=trials.filter(q=>q.stable),refused=trials.filter(q=>q.stable===false);
  for(const branch of [0,1]){
    const candidates=trials.filter(q=>q.branch===branch);
    const p={roles:[c.expected[branch]],occurrences:candidates,
      eligible:(r,q)=>m.verify({predicted:r,observed:q.output})===true};
    const match=m.rebind(p);
    assert.equal(!!match,stable.some(q=>q.branch===branch));
    if(match)assert(match.alternatives[0].every(q=>q.stable));
  }
  return {equivalent:stable.length,changed:refused.length,unknown:trials.length-stable.length-refused.length,
    witness:stable[0],counterexample:refused[0]};
}
function reciprocity(c,swaps){
  const invariant=swaps.filter(q=>q.stable),asymmetric=swaps.filter(q=>q.stable===false);
  const verdict=m.robust({worlds:swaps,decide:q=>q.stable});
  assert.equal(verdict,asymmetric.length?false:invariant.length===swaps.length&&swaps.length?true:null);
  return {tested:swaps.length,invariant:invariant.length,asymmetric:asymmetric.length,verdict,
    witness:invariant[0],counterexample:asymmetric[0]};
}
function inversion(c,trials){
  const domain=c.samples.concat(trials.map(t=>({values:t.trial,law:c.samples[t.branch].law})));
  // Repeated identical input-law pairs are not independent witnesses.
  const unique=[...new Map(domain.map(t=>[digest(t),t])).values()];
  return c.expected.map((out,i)=>{
    const {known,unresolved}=preimage(unique,out,t=>forecast(c,t));
    assert(known.some(t=>same(t,c.samples[i])));
    const edges=unique.flatMap((t,index)=>{
      const v=forecast(c,t);return v==null?[]:[{start:index,end:digest(v)}];
    });
    const g=m.regress({goals:[digest(out)],edges});
    for(const {start} of edges)assert.equal(g.admissible(start,1),known.includes(unique[start]));
    return {witnesses:known.length,unknown:unresolved.length,alternative:known.find(t=>!same(t,c.samples[i]))};
  });
}
function parts(c){
  const [predicted,observed]=c.expected;
  const positions=indices(Math.max(predicted.length,observed.length));
  const groups=positions.map(k=>[k]);
  const rows=m.decompose({predicted,observed,groups});
  const differences=rows.filter(r=>r.match===false).map(r=>r.positions[0]);
  assert(differences.length);
  const missing=predicted.slice();
  for(const k of differences)missing[k]=null;
  const masked=m.decompose({predicted,observed:missing,groups});
  for(const k of differences)if(k<predicted.length)assert.equal(masked[k].match,null);
  return {differences,stable:rows.length-differences.length,masked:masked.filter(r=>r.match===null).length};
}
function conditional(c){
  const [a,b]=c.samples.map(s=>({values:s.values,...s.law}));
  const keys=distinct(Object.keys(a).concat(Object.keys(b))).filter(k=>!same(a[k],b[k]));
  assert(keys.length&&keys.length<10);
  const cases=indices(2**keys.length).map(i=>{
    const factors=keys.map((_,j)=>(i>>j)&1);
    const x={...a};
    keys.forEach((k,j)=>{if(factors[j])x[k]=b[k]});
    const {values,...law}=x;
    return {factors,observed:forecast(c,{values,law})};
  });
  const effects=m.isolate({cases});
  const decisive=distinct(effects.filter(t=>t.changed).map(t=>keys[t.factor]));
  assert(decisive.length);
  const {i,j}=effects.find(t=>t.changed);
  return {keys,decisive,comparisons:effects.length,contexts:cases.length,witness:[cases[i].observed,cases[j].observed]};
}
function control(c){
  const {matrix,byCarrier,byLaw}=license(c.contract,...c.samples);
  const cases=matrix.flatMap((row,i)=>row.map((observed,j)=>({observed,factors:[i,j]})));
  const effects=m.isolate({cases}).filter(t=>t.changed);
  assert.equal(byCarrier,effects.some(t=>t.factor===0));
  assert.equal(byLaw,effects.some(t=>t.factor===1));
  return {byCarrier,byLaw,matrix};
}
function multiplicity(c){
  const replicas=indices(3).map(scope=>({scope,input:c.samples[scope%2]}));
  for(const n of [0,1,3]){
    const answer=independent(replicas.slice(0,n),t=>forecast(c,t));
    assert.deepEqual(answer.map(r=>r.output),indices(n).map(i=>c.expected[i%2]));
  }
  assert.equal(independent([replicas[0],replicas[0]],t=>forecast(c,t)),undefined);
  const uses=[c.expected[0],c.expected[0]],cost=(r,t)=>same(forecast(c,t.input),r)?1:Infinity;
  const solution=m.reserve({resources:replicas,uses,cost});
  assert.equal(solution.price,2);
  assert.equal(m.reserve({resources:replicas.slice(0,2),uses,cost}),undefined);
  return {independent:[0,1,3],competing:solution.assignment.map(t=>t.scope)};
}
function timing(c){
  for(const [i,sample] of c.samples.entries()){
    const rule={contract:c.contract,sample},receipt=start(rule,3);
    for(const now of [2,3,4]){
      const result=applyRule(rule,receipt,now);
      assert.deepEqual(result?.values,now===3?c.expected[i]:undefined);
    }
  }
  const ordered=['steps','events','changes','actions','layers','links','edits','swaps'];
  const reversed=[];
  for(const [i,s] of c.samples.entries()){
    for(const k of ordered)if(s.law[k]?.length>1){
      const next={values:s.values,law:{...s.law,[k]:s.law[k].toReversed()}};
      if(same(s,next))continue;
      const value=forecast(c,next);
      reversed.push({i,k,change:m.verify({predicted:c.expected[i],observed:value})===false,value});
    }
  }
  return {expiry:true,reversed};
}
function links(c,all){
  const compatible=[],rejected={role:0,format:0,values:0};
  for(const d of all){
    if(c.source.code===d.source.code)continue;
    const test=connect(c,d);
    if(test!=='candidate'){rejected[test]++;continue}
    const bridges=[];
    for(const [i,sample] of c.samples.entries()){
      const a={contract:c.contract,sample};
      for(const [j,next] of d.samples.entries()){
        const b={contract:d.contract,sample:next};
        const initial=start(a),r=applyRule(a,initial);
        if(!r.values.length)continue;
        const output=applyRule(b,r,1);
        if(!output)continue;
        assert.deepEqual(output.values,d.expected[j]);
        assert.equal(applyRule(b,{...r,port:null},1),undefined);
        assert.equal(applyRule(b,{...r,values:c.expected[1-i]},1),undefined);
        assert.equal(applyRule(b,r,2),undefined);
        const plans=[b,a].map(p=>({applies:s=>s.phase<2&&!!applyRule(p,s.r,s.phase),
          predict:s=>({phase:s.phase+1,r:applyRule(p,s.r,s.phase)})}));
        const goal=s=>s.phase===2&&same(s.r,output);
        const config={initial:{phase:0,r:initial},goal,plans};
        assert.equal(m.compose({...config,remaining:2}).path?.length,2);
        assert.equal(m.compose({...config,remaining:1}).path,undefined);
        // A separate, hypothetical extension of the consumer beyond
        // its guarded domain. This is an experiment, never a live permit.
        const alternative=forecast(d,{values:c.expected[1-i],law:next.law});
        const sensitive=m.verify({predicted:output.values,observed:alternative})===false;
        bridges.push({i,j,sensitive,alternative,output:output.values});
      }
    }
    if(bridges.length)compatible.push({to:d.origin,bridges});
    else rejected.values++;
  }
  return {compatible,rejected};
}
function revisit(c){
  // Reuse a retained distinction as the premise of the next decision.
  // Once falsified it cannot be kept merely because it fitted an
  // earlier return. Both permanent rivals need a new explanation.
  const predictions=paired(c),diagnosis=[];
  for(const i of [0,1]){
    const hypotheses=[x=>predictions[x],()=>predictions[i]];
    const choices=[{input:0},{input:1}];
    const record=[{input:i,observed:predictions[i]}];
    const settings={hypotheses,choices,record,project:(h,x)=>h(x)};
    const ask=m.calibrate(settings);
    assert.equal(ask.next.choice.input,1-i);assert(!ask.identified);
    const seen={input:1-i,observed:predictions[1-i]};
    const retained=m.calibrate({...settings,record:[...record,seen]});
    assert(retained.identified);assert.equal(retained.next,undefined);
    const later=m.revise({...settings,hypotheses:retained.retained,
      record:[{input:i,observed:predictions[1-i]}]});
    assert.equal(later.retained.length,0);
    const transfer=adapt(c,{unit:6,orientation:-1,offset:127});
    const next=paired(transfer);
    const independentHypotheses=[x=>next[x],()=>next[i]];
    const repeat=m.calibrate({...settings,hypotheses:independentHypotheses,record:[{input:i,observed:next[i]}]});
    assert.equal(repeat.next?.choice.input,ask.next.choice.input);
    diagnosis.push({tested:seen.input,retained:retained.retained.length,reopened:later.refuted.length,
      prediction:next[repeat.next.choice.input]});
  }
  return diagnosis;
}
// A separate question for the specific decision method assigned to the
// source. If the experiment produced no differential signal, do not
// issue artificial targets to increase coverage.
function interrogateMethod(c,d,trials,record){
  const observations=paired(c);
  const changed=t=>t&&[observations[t.branch],t.output];
  const temporal=d.temporality.reversed.find(t=>t.change);
  const v=trials.find(t=>t.stable===false&&t!==d.substitution.counterexample);
  const bridge=d.composition.compatible.flatMap(t=>t.bridges).find(b=>b.sensitive);
  const product=n=>independent(indices(n).map(scope=>({scope,input:c.samples[scope%2]})),
    t=>forecast(c,t)).map(t=>t.output);
  const extracts=d.decomposition.differences;
  const read=values=>extracts.flatMap(i=>i<values.length?[values[i]]:[]);
  const {matrix}=d.controllability;
  const test=d.conditionality.witness;
  const scaled=adapt(c,{unit:4});
  const reverse=d.inversion.map(({witnesses,unknown})=>[witnesses,unknown]);
  const updated=d.recursion.map(t=>t.prediction);
  const q={
    abstraction:paired(adapt(c,{unit:2,offset:43,orientation:-1})),
    substitution:changed(d.substitution.counterexample),
    quantification:[product(1),product(3)],
    reciprocity:changed(d.reciprocity.counterexample),
    inversion:reverse,
    // Hold the consumer law fixed while changing its input.
    composition:bridge&&[bridge.output,bridge.alternative],
    decomposition:observations.map(read),conditionality:test,
    temporality:temporal&&[observations[temporal.i],temporal.value],
    variability:changed(v),controllability:[matrix[0][0],matrix[1][0]],
    scale:d.scale.different?paired(scaled):undefined,
    transposition:paired(adapt(c,{unit:7,offset:-61,orientation:-1})),
    recursion:updated
  };
  const scores={};
  for(const [dimension,options] of Object.entries(q)){
    if(!options||options.some(v=>v==null)||same(...options)){scores[dimension]=null;continue}
    const answers=indices(2).map(k=>investigate(c.contract.method,options,options[1-k],options[k],k));
    scores[dimension]=same(answers,[0,1]);
    assert(scores[dimension],c.origin+' '+dimension);
  }
  // Optional offline receipts. Leave both the scores and the original
  // artifact unchanged when capturing the alternatives for audit.
  if(record)record(c,d,q,scores);
  return scores;
}
export function interrogate(c,all,record){
  const {trials,swaps}=domains(c);
  const abstraction=check(c,{orientation:-1,offset:43,unit:2},0);
  assert(abstraction.different);
  const substitutionResult=substitution(c,trials);
  const variation=[3,5,7].map((unit,j)=>check(c,{unit,orientation:j===1?1:-1,offset:101+j*31},j));
  const scale=check(c,{unit:4},1);
  const row={origin:c.origin,contract:c.contract,abstraction,substitution:substitutionResult,
    quantification:multiplicity(c),reciprocity:reciprocity(c,swaps),inversion:inversion(c,trials),
    composition:links(c,all),decomposition:parts(c),conditionality:conditional(c),temporality:timing(c),
    variability:{variants:trials.length,changed:substitutionResult.changed},
    controllability:control(c),scale,transposition:variation,recursion:revisit(c)};
  row.methodChecks=interrogateMethod(c,row,trials,record);
  return row;
}
export function examine(all=exercises(),record){
  const cases=all.map(c=>interrogate(c,all,record));
  const n=f=>cases.filter(f).length;
  const pairs=cases.flatMap(t=>t.composition.compatible.map(b=>[t.origin,b.to]));
  const rejected=k=>sum(cases,t=>t.composition.rejected[k]);
  const stats={
    models:cases.length,principles:cases.length,
    abstractions:n(t=>t.abstraction.different),equivalents:n(t=>t.substitution.equivalent),
    sensitive:n(t=>t.substitution.changed),mixed:n(t=>t.substitution.equivalent&&t.substitution.changed),
    unknown:n(t=>t.substitution.unknown),independent:n(t=>t.quantification.competing.length===2),
    exchanges:n(t=>t.reciprocity.tested),symmetric:n(t=>t.reciprocity.verdict===true),
    asymmetric:n(t=>t.reciprocity.verdict===false),multipleCauses:n(t=>t.inversion.some(v=>v.witnesses>1)),
    sensitivePairs:sum(cases,t=>t.composition.compatible.filter(b=>b.bridges.some(q=>q.sensitive)).length),
    pairs:pairs.length,participants:new Set(pairs.flat()).size,rejectedRole:rejected('role'),
    rejectedFormat:rejected('format'),rejectedValue:rejected('values'),
    separable:n(t=>t.decomposition.stable),minimalField:n(t=>t.conditionality.decisive.length===1),
    reorderable:n(t=>t.temporality.reversed.length),orderMatters:n(t=>t.temporality.reversed.some(q=>q.change)),
    testedVariations:sum(cases,t=>t.variability.variants),input:n(t=>t.controllability.byCarrier),
    law:n(t=>t.controllability.byLaw),scalable:n(t=>t.scale.different),rescaledOutputs:n(t=>t.scale.observable),
    transposed:n(t=>t.transposition.every(q=>q.different)),reopened:n(t=>t.recursion.every(r=>r.reopened))
  };
  stats.methodChecks=Object.fromEntries(Object.keys(cases[0].methodChecks).map(k=>[k,n(t=>t.methodChecks[k])]));
  return {stats,cases};
}
if(import.meta.main){
  const result=examine();
  if(process.argv.includes('--write'))save(evidence+'U238b-questions.json.gz',result);
  console.log(result.stats);
}
