import {test} from 'node:test';
import assert from 'node:assert/strict';
import {fitContrasts,interpret} from '../../src/gsa/knowledge/common/contrast-terms.mjs';
import {summarizeDeposits,isolate,replayDeposits,validatePacket} from '../../src/gsa/knowledge/common/deposits.mjs';
import {makeMemory,memoryNodes} from '../../src/gsa/knowledge/common/memory-index.mjs';
import {buildLineage} from '../../src/gsa/knowledge/common/lineage.mjs';

const fit=(xs,options)=>fitContrasts(xs.map(([facts,observed],group)=>({facts,observed,group})),options);
test('induce a contrast, preserve a tie and abstain on an unresolved or masked variable',()=>{
  const a=fit([[{x:true,y:true},true],[{x:false,y:false},false]]);
  assert.deepEqual(a.alternatives,[[['x',true]],[['y',true]]]);
  assert.equal(interpret(a.alternatives,{x:true,y:false}),null);
  assert.equal(interpret(a.alternatives,{x:null,y:true}),null);
  assert.equal(interpret(a.alternatives,{x:true,y:true}),true);
  assert.equal(interpret(a.alternatives,{x:false,y:false}),false);
  assert.deepEqual(a.required,[]);
  const b=fit([[{x:true,y:true},true],[{x:false,y:false},false],[{x:false,y:true},true]]);
  assert.deepEqual(b.alternatives,[[['y',true]]]);
  assert.deepEqual(b.required,[['y',true]]);
  assert.equal(fit([[{x:true,y:true},true],[{x:false,y:false},false]],{maxWidth:1}).reason,'learning-version-limit');
  assert.equal(fit([[{x:true},true],[{x:false},false]],{maxWork:1}).reason,'learning-work-limit');
});
test('a conflicting positive can refute sufficiency without refuting necessity, and conversely',()=>{
  const cases=[[{x:false,y:false},false],[{x:true,y:false},true],[{x:true,y:true},true]];
  const refusal=fit(cases.concat([[{x:true,y:true},false]]));
  assert.deepEqual(refusal.required,[['x',true]]);
  assert.deepEqual(refusal.exceptions,[{x:true,y:true}]);
  const alternate=fit(cases.concat([[{x:false,y:true},true]]));
  assert.equal(alternate.reason,'no-sound-conjunction');
  assert.deepEqual(alternate.required,[]);
  assert.deepEqual(alternate.alternatives,[]);
});
const bits=[false,true];
function matrix(domain,f,unknown=false){
  return bits.map(h=>({
    shape:[domain,Number(h)],
    measurements:bits.flatMap(a=>bits.flatMap(b=>(unknown?bits:[false]).map(c=>{
      const facts={a,b,c,h};
      return {domain,facts,before:[3,2],after:[2,1+Number(f(facts))],alternatives:[[2,1],[2,2]],
        duration:h?2:1,forecast:null,left:3};
    })))
  }));
}
const first=matrix('convex',({a,b})=>a&&b);
const opposite=matrix('enclosed',({a,b})=>!a&&b);
const third=matrix('recessed',({b,c})=>b&&!c,true);
const meter={assess:()=>true,available:32};
const need=incidence=>({argument:{incidence},subject:{outstanding:true},stock:{available:true},time:{open:true}});
const observe=(p,x='distributed',settings={})=>makeMemory(p,settings).request(need(x),[
  {a:true,b:true,c:false,h:true},{a:false,b:true,c:false,h:true},{a:true,b:false,c:false,h:true},
  {a:true,b:true,c:true,h:true}
],meter);
test('no repeated exposure manufactures a second independent contrast',()=>{
  const single=summarizeDeposits([first[0],first[0]]);
  assert.equal(single.groups,1);
  assert.equal(single.rejected,4);
  assert.deepEqual(isolate(single).profiles,[]);
  assert.throws(()=>summarizeDeposits([{...first[0],measurements:[{...first[0].measurements[0],alternatives:[]}]}]),/missing prior/);
  const noForecast=structuredClone(first[0]);
  noForecast.measurements.forEach(t=>t.alternatives=[[2,9]]);
  assert.equal(summarizeDeposits([noForecast]).local[0].evidence.unmeasured,4);
});
test('profiles keep opposed evidence, recombine a relation and retract only an unsupported prediction',()=>{
  const one=summarizeDeposits(first),two=summarizeDeposits([...first,...opposite]);
  assert.equal(isolate(one).ancestor,null);
  assert.deepEqual(observe(isolate(one)).values,[null,null,null,null]);
  assert.deepEqual(observe(isolate(one),'convex').values,[true,false,false,true]);
  const both=isolate(two),redacted=isolate(two,'ancestor');
  assert.deepEqual(redacted.profiles,[]);
  assert.deepEqual(observe(both,'enclosed').values,[false,true,false,false]);
  assert.deepEqual(observe(both,'convex').values,[true,false,false,true]);
  assert.deepEqual(observe(redacted).values,[true,true,false,true]);
  assert.equal(redacted.ancestor.refutations,4);
  const three=summarizeDeposits([...first,...opposite,...third]);
  const updated=isolate(three);
  assert.deepEqual(observe(updated,'convex').values,[true,false,false,false]);
  assert.deepEqual(observe(updated).values,[true,true,false,false]);
  assert.deepEqual(observe(both,'convex').values,[true,false,false,true]);
  assert(replayDeposits(three,updated).every(t=>!t.errors&&!t.necessaryAgainst));
  assert.deepEqual(updated,isolate(summarizeDeposits([...third,...opposite,...first].reverse())));
  assert(!JSON.stringify(isolate(three,'ancestor')).match(/convex|enclosed|recessed|observations|measurements/));
});
test('direct evaluation, typed index, flat table and reversed order agree, with no right for a missing role',()=>{
  const memory=isolate(summarizeDeposits([...first,...opposite,...third]));
  const nodes=memoryNodes(memory,3);
  assert.equal(nodes.length,5);
  assert.equal(buildLineage(nodes).inspect(nodes[2]).depth,2);
  for(const x of ['convex','enclosed','distributed','recessed']){
    for(const opt of [{direct:true},{reverse:true},{flat:true}])
      assert.deepEqual(observe(memory,x,opt),observe(memory,x));
  }
  assert.equal(observe(memory,'convex',{readOnly:true}).affects,false);
  assert.deepEqual(observe(memory,'convex',{unbind:true}).values,[null,null,null,null]);
  assert.equal(observe(memory,'convex',{blocked:true}).kind,'unavailable');
  assert.equal(makeMemory(memory).request(need('convex'),[],{assess:()=>false}).reason,'cost-of-demand');
  assert.throws(()=>validatePacket({...memory,actions:[]}));
  assert.throws(()=>validatePacket({...memory,version:2}));
  const missing=need('convex');missing.stock={};
  assert.equal(makeMemory(memory).request(missing,[],meter).kind,'unavailable');
});

test('all Boolean responses on three properties compared with direct exhaustive conjunctions',()=>{
  const space=bits.flatMap(a=>bits.flatMap(b=>bits.map(c=>({a,b,c}))));
  const values=[true,false,null];
  const formulas=values.flatMap(a=>values.flatMap(b=>values.map(c=>
    Object.entries({a,b,c}).filter(([,v])=>v!=null)))).filter(t=>t.length);
  for(let mask=0;mask<256;mask++){
    const evidence=space.map((row,i)=>[row,!!(mask&(1<<i))]);
    const answer=fit(evidence);
    const fits=formulas.filter(s=>evidence.every(([r,v])=>v===s.every(([k,t])=>r[k]===t)));
    const length=Math.min(...fits.map(a=>a.length));
    assert.deepEqual(answer.alternatives,fits.filter(t=>t.length===length));
  }
});
