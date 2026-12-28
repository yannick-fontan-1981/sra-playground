import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {catalogue,paths,transfer,supportedTwice} from '../../src/gsa/factors/possible-analogies.mjs';
import {prior} from '../../scripts/unified/widening-prior.mjs';
import {compareAnalogy} from '../../scripts/unified/widening-analogies.mjs';
import {typed} from '../../src/gsa/factors/prior-possibilities.mjs';
const {contracts,patterns}=prior();
const all=catalogue(contracts),known=new Map(all.map(t=>[t.law,t]));
test('effect and origin transfers each have three acquired premises and preserve the required sort',()=>{
  for(const inverse of [false,true]){
    const projected=transfer(contracts,{inverse});
    assert.deepEqual(projected,transfer(contracts.slice().reverse().concat(contracts),{inverse}));
    for(const t of projected){
      assert(!known.has(t.law));assert.deepEqual(typed(t.contract),[t.x,t.y]);
      assert.equal(t.status,'possible');assert(t.proofs.length);
      for(const p of t.proofs){
        const [a,b,c]=(inverse?[p[1],p[2],p[0]]:p).map(k=>known.get(k));
        const left=inverse?'y':'x',right=inverse?'x':'y';
        assert.equal(a[left],c[left]);assert.equal(a[right],b[right]);
        assert.equal(t[left],b[left]);assert.equal(t[right],c[right]);
        assert.notEqual(a[left],b[left]);assert.notEqual(a[right],c[right]);
        for(const key of ['formula','method']){
          assert.equal(a.contract[key],b.contract[key]);assert.equal(c.contract[key],t.contract[key]);
        }
      }
      if(t.disjoint){
        const [u,v]=t.disjoint.map(k=>t.proofs[k]);
        assert(!u.some(k=>v.includes(k)));
      }
    }
  }
});
test('a double mention of a premise is not a second independent path',()=>{
  const q=transfer(contracts).find(t=>t.disjoint);
  const [a,b]=q.disjoint.map(k=>q.proofs[k]);
  assert(supportedTwice([a,b]));assert(!supportedTwice([a,a]));
  assert(!supportedTwice([a,[a[0],b[1],b[2]]]));
});
test('unknown connectivity is checked against full transitive closure without assuming reflexivity',()=>{
  const roles=[...new Set(all.flatMap(t=>[t.x,t.y]))];
  const matrix=roles.map(x=>roles.map(y=>all.some(t=>t.x===x&&t.y===y)));
  for(const k of roles.keys())for(const i of roles.keys())for(const j of roles.keys()){
    if(matrix[i][k]&&matrix[k][j])matrix[i][j]=true;
  }
  const reach=paths(all);
  for(const [i,x] of roles.entries())for(const [j,y] of roles.entries()){
    assert.equal(!!reach.get(x)?.has(y),matrix[i][j]);
  }
  const result=compareAnalogy(contracts,patterns);
  for(const t of result.all.generated)assert.equal(t.disconnected,!matrix[roles.indexOf(t.x)][roles.indexOf(t.y)]);
  assert.deepEqual(result,JSON.parse(gunzipSync(readFileSync('docs/unified/evidence/U243b-analogies.json.gz'))));
});
