import assert from 'node:assert/strict';
import {test} from 'node:test';
import {account} from '../../../src/gsa/knowledge/atlas/consult.mjs';
import {directAccount} from '../../../src/gsa/knowledge/atlas/direct.mjs';
import {compileAtlas,restrictAtlas} from '../../../src/gsa/knowledge/atlas/catalogue.mjs';
import {compatiblePopulation} from '../../../src/gsa/knowledge/atlas/surfaces.mjs';

const book=compileAtlas();
function check(edges,origins,sites,ledger=account(book),opt={},budget={tests:12288}){
  return compatiblePopulation(edges,origins,sites,ledger,budget,32,opt);
}
test('Treat a member as available for one position at a time',()=>{
  const edges=[[0,1],[1,0],[2,3],[3,2]];
  assert.equal(check(edges,[0,3],[0,1]).shortage,1);
  assert.equal(check(edges,[0,3],[0,1],account(book),{individualOnly:true}).shortage,0);
  assert.equal(check(edges,[0,3],[3,1]).shortage,0);
  assert.equal(check([], [0,3],[0,3]).shortage,0);
  assert.equal(check([[0,1]],[0],[1]).shortage,1);
  assert.equal(check([[0,1],[1,0]],[0],[1]).shortage,0);
});
test('Unknown, invalid and exhausted do not become shortages or certificates',()=>{
  const a=[0,1],b=[2,3];
  for(const key of ['world.network.component','reasoning.constraints.hall']){
    assert.equal(check([],a,b,account(book,{withdraw:[key]})).status,'missing');
    assert.equal(check([],a,b,account(restrictAtlas([key]))).status,'missing');
  }
  assert.equal(check([],a,b,account(book),{},{tests:2}).status,'budget');
  assert.equal(check([],a,[1,1]).status,'outside');
  assert.equal(check([],a,[]).status,'outside');
  assert.equal(compatiblePopulation([],a,b,account(book),{tests:100},2).status,'budget');
});
test('Every four-site topology, including a jointly inconsistent allocation and occupied destinations',()=>{
  let trials=0;
  const sites=[0,1,2,3];
  const pairs=sites.flatMap(i=>sites.filter(j=>j<i).map(j=>[j,i]));
  for(let mask=0;mask<64;mask++){
    const edges=pairs.flatMap(([a,b],i)=>mask>>i&1?[[a,b],[b,a]]:[]);
    // Independent reference. Enumerate assignments from a transitive closure.
    const can=sites.map(i=>sites.map(j=>i===j||edges.some(([u,v])=>u===i&&v===j)));
    for(const v of sites)for(const i of sites)for(const j of sites)
      can[i][j]||=can[i][v]&&can[v][j];
    for(const a of pairs)for(const b of pairs){
      const best=Math.max(...[a,a.slice().reverse()].map(indices=>
        indices.reduce((n,start,i)=>n+Number(can[start][b[i]]),0)));
      const r=check(edges,a,b),s=check(edges,a,b,directAccount({limit:32}));
      assert.equal(r.shortage,2-best);
      assert.deepEqual(s,r);
      trials++;
    }
  }
  assert.equal(trials,2304);
});
