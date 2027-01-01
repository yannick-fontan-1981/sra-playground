import assert from 'node:assert/strict';
import test from 'node:test';
import {fixture,surface,view,observation,strata,canonical} from '../../scripts/unified/passage-draw.mjs';
import {arena,review,breadth,horizon} from '../../scripts/unified/passage-world.mjs';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {modules,attempt,preview,fingerprint} from '../../scripts/unified/passage-reader.mjs';
import {receipt,code,pilot} from '../../scripts/unified/passage-trials.mjs';
import {geometry,key,advance} from '../../src/gsa/knowledge/common/surface-facts.mjs';

const testCases=()=>strata.flatMap(kind=>[0,1,2,3].map(n=>view(fixture(kind),n)));
test('C receipts test a supplied semantic domain, with distinct negative and substitution cases',async()=>{
  const graph=await preview(),cases=testCases();
  if(graph.fingerprint!==fingerprint)await assert.rejects(modules(),assert.AssertionError);
  else await modules();
  assert.equal(new Set(cases.map(canonical)).size,cases.length);
  for(const x of cases){
    const input=observation(x,horizon);
    const v=attempt(graph,input,'composed','tight');
    const r=receipt(x,v,'tight');
    assert.equal(r.discrepancy,null);
    assert.equal(v.offer,r.solved);
    if(!r.solved)assert.equal(breadth(x).status,'unreachable-within-budget');
    if(r.solved&&r.moved)assert.equal(breadth(x,{lock:true}).status,'unreachable-within-budget');
  }
  const run=kind=>{
    const x=fixture(kind);
    return receipt(x,attempt(graph,observation(x,horizon),'composed','ordinary'),'ordinary');
  };
  assert.equal(run('pinned').solved,false);
  assert.equal(run('stationary').moved,false);
  assert.equal(run('hold').active,2);
  assert.equal(run('fill').permanent,1);
  assert.equal(run('detour').crossed,0);
});
test('the separate examiner matches possible and refused transitions in the exposed fixtures',()=>{
  let n=0;
  for(const x of testCases()){
    const f=surface(x),g=geometry(f),a=arena(x);
    const agenda=[[a.initial,f.state]],seen=new Set([a.code(a.initial)]);
    for(let j=0;j<agenda.length&&j<1500;j++){
      const [p,q]=agenda[j];
      assert.equal(code(p),key(q));
      for(let d=1;d<=5;d++){
        const r=a.move(p,d),s=advance(g,q,d,f.laws.map(x=>x[0]));
        assert.equal(r?code(r):undefined,s&&key(s)!==key(q)?key(s):undefined);
        if(r&&!seen.has(a.code(r))){
          seen.add(a.code(r));agenda.push([r,s]);
        }
        n++;
      }
    }
  }
  assert(n>20000);
});
test('a fresh proposing process never receives identifiers, bounds, defaults or examples',async()=>{
  const proposals=strata.map(kind=>observation(fixture(kind),horizon));
  for(const x of proposals)assert.deepEqual(Object.keys(x).sort(),['facts','frame','menu','remaining']);
  const current=await preview();
  const runner=fileURLToPath(new URL('../../scripts/unified/passage-preview.mjs',import.meta.url));
  const input=JSON.stringify({inputs:proposals,arm:'composed',tier:'tight'});
  const r=JSON.parse(execFileSync(process.execPath,[runner],{input,encoding:'utf8'}));
  assert.equal(r.fingerprint,current.fingerprint);
  assert.equal(r.results.length,proposals.length);
  if(r.fingerprint===fingerprint)assert.equal(pilot('composed','tight',proposals).fingerprint,fingerprint);
  const altered=structuredClone(r.results[0]);altered.predictions[0]='forged';
  assert.equal(receipt(fixture(strata[0]),altered,'tight').discrepancy,1);
  assert.throws(()=>review(fixture(strata[0]),[11]));
  assert.equal(breadth(fixture('fill'),{cap:1}).status,'unknown');
});
