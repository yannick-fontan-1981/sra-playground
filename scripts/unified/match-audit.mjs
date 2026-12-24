// A saved matching proof is a reference, never another execution.
// Check equality after removing only the counter and cache provenance.
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { study } from './treatments.mjs';
import { compare } from './contrasts.mjs';
import { digest,read,save,evidence } from './harness.mjs';

const label='U59o-matching';
export function normalized(decisions){
  return digest(decisions.map(({matches,...d})=>{
    if(d.calls){
      const {Q02,...calls}=d.calls;
      d.calls=calls;
    }
    return d;
  }));
}
export function correspondence(decisions){
  const bindings=new Map();
  let executed=0,computed=0,reused=0,renamed=0;
  const groups={};
  for(const [i,d]of decisions.entries()){
    const calls=d.calls?.Q02??0;
    executed+=calls;
    let n=0;
    for(const r of d.matches??[]){
      const {computed:first,renamed:changed,...info}=r;
      const [a,b,edges]=JSON.parse(r.key);
      assert.equal(a.length,b.length);
      if(r.status==='unique'){
        assert.deepEqual(r.positions.map(p=>p[0]).sort(),a.sort());
        assert.deepEqual(r.positions.map(p=>p[1]).sort(),b.sort());
        assert(r.positions.every(([x,y])=>edges.some(([u,v])=>x===u&&y===v)));
      }else assert(!r.positions&&['ambiguous','incompatible'].includes(r.status));
      groups[r.status]=(groups[r.status]??0)+1;
      if(first){
        assert(!bindings.has(r.id));
        assert(!changed);
        assert.equal(r.from,d.localSource);
        bindings.set(r.id,{i,info});
        n++;computed++;
      }else{
        const original=bindings.get(r.id);
        assert(original&&original.i<i);
        assert.deepEqual(original.info,info);
        reused++;renamed+=Number(changed);
      }
    }
    assert(n<=calls);
  }
  return {executed,computed,reused,renamed,groups};
}
export function inspectMatches(r){
  const ds=r.unified.decisions;
  return {calls:correspondence(ds),normalized:normalized(ds),
    knowledge:digest(r.unified.knowledge),commands:digest(r.steps),audit:digest(ds)};
}
export function assess(report){
  const cases=[];
  for(const code of new Set(report.comparisons.map(t=>t.code))){
    const group=report.trace.filter(t=>t.code===code);
    assert.equal(group.length,3);
    const [base,literal,structural]=group;
    assert.equal(base.calls.computed+base.calls.reused,0);
    assert.equal(literal.calls.renamed,0);
    for(const other of [literal,structural]){
      assert.equal(other.commands,base.commands);
      assert.equal(other.knowledge,base.knowledge);
      assert.equal(other.normalized,base.normalized);
      assert.equal(other.calls.executed+other.calls.reused,base.calls.executed);
    }
    cases.push({code,arms:group.map(t=>{
      const r=report.comparisons.find(x=>x.code===code&&x.policy===t.policy);
      return {policy:t.policy,won:r.won,gestures:r.gestures,cpuMs:Math.round(r.cpuMs),ms:r.ms,
        physical:r.physical,...t.calls};
    })});
  }
  return {source:report.source,cases};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const {cases,reference,groups}=study('matching');
  const input=process.argv[2]??null;
  await compare(label,cases,reference,groups,inspectMatches,{allTraces:true,input});
  const path=evidence+label;
  const out=assess(read(path+'.json'));
  if(input&&input!=='--replay')save(path+'-effects.json',out);
  assert.deepEqual(read(path+'-effects.json'),out);
  console.log(JSON.stringify(out));
}
