import test from 'node:test';
import assert from 'node:assert/strict';
import {injections,dictionaries} from '../../src/gsa/factors/permutation.mjs';
import {links} from '../../src/gsa/factors/signals.mjs';
import {assignments} from '../../src/gsa/factors/prefixes.mjs';

const range=n=>Array.from({length:n},(_,i)=>i);
function complete(matrix){
  const rows=[];
  function step(chosen,cost){
    if(chosen.length===matrix.length){rows.push({chosen,cost});return}
    for(const [j,d]of matrix[chosen.length].entries()){
      if(chosen.includes(j)||d===Infinity)continue;
      step([...chosen,j],cost+d);
    }
  }
  step([],0);
  return rows;
}
function check(matrix,full=false){
  const reference=complete(matrix),fit=injections(matrix);
  if(full){
    const result=dictionaries(matrix.map(r=>r.map(Number.isFinite)),{limit:1000});
    assert.equal(result.truncated,false);
    assert.deepEqual(result.answers.sort(),reference.map(t=>t.chosen).sort());
  }
  if(!reference.length){assert.equal(fit,undefined);return}
  const optimum=Math.min(...reference.map(t=>t.cost));
  assert.equal(fit.cost,optimum);
  assert.equal(fit.cost,fit.best.reduce((v,j,i)=>v+matrix[i][j],0));
  assert.equal(new Set(fit.best).size,matrix.length);
  assert.equal(fit.decided,reference.length===1);
  for(const [i,row]of matrix.entries())for(const j of row.keys()){
    const constrained=reference.filter(t=>t.chosen[i]===j);
    const regret=Math.min(...constrained.map(t=>t.cost))-optimum;
    assert.equal(fit.extra[i][j],regret);
    assert.equal(fit.options[i].includes(j),Number.isFinite(regret));
  }
}
test('every short rectangular alphabet, with surplus recipients or impossible assignments',()=>{
  for(let m=1;m<=3;m++)for(let n=1;n<=4;n++)for(let mask=0;mask<2**(m*n);mask++)
    check(range(m).map(i=>range(n).map(j=>mask&(1<<(i*n+j))?0:Infinity)),true);
});
test('positive and negative evidence, distinct possible and optimal assignments',()=>{
  let state=21431;
  const random=()=>((state=state*16807%2147483647)%11);
  for(let n=1;n<=6;n++)for(let t=0;t<180;t++){
    const m=1+random()%n;
    check(range(m).map(()=>range(n).map(()=>{const x=random();return x<3?Infinity:x-7})));
  }
  assert.throws(()=>injections([[1,2],[3]]));
  assert.throws(()=>injections([[NaN]]));
  assert.throws(()=>injections([[-Infinity]]));
  assert.throws(()=>injections([[Number.MAX_VALUE]]));
  assert.deepEqual(injections([]).best,[]);
  assert.equal(injections([[]]),undefined);
});
test('an exchange cycle does not permit absent direct links and preserves repeated source labels',()=>{
  const g={costs:[[1,2,Infinity],[Infinity,1,2],[2,Infinity,1]],sources:[{i:1},{i:2},{i:3}],
    incoming:[[0],[1],[2]]};
  const fit=links(g,[]);
  assert.deepEqual(fit.options,[[1,2],[2,3],[1,3]]);
  assert.deepEqual(fit.parents,[[1],[2],[3]]);
  assert.deepEqual(links(g,[{source:[2,3,1],sink:[2,3,1]}]).options,[[1],[2],[3]]);
  assert.equal(links(g,[{source:[2,3,1],sink:[1,3,2]}]),undefined);
  g.sources[1].i=1;
  assert.deepEqual(links(g,[]).options[0],[1]);
});
test('a saturated subset excludes an otherwise possible command even with unused channels',()=>{
  const moves=range(18),labels=range(11);
  const bans=new Map(labels.slice(0,10).map(v=>[v,new Set(moves.slice(10))]));
  assert.deepEqual(assignments(labels,moves,10,new Map(),bans),moves.slice(10));
  const use=new Map([[10,{d:2}]]);
  assert.deepEqual(assignments(labels,moves,1,use,bans),[]);
});
test('joint evidence may eliminate every alternative, and a cutoff is not a unique answer',()=>{
  const a=[[1,1,1],[0,1,1]];
  const one=dictionaries(a,{accept:row=>row[0]===2?row:undefined});
  assert.equal(one.decided,true);
  assert.deepEqual(one.answers,[[2,1]]);
  assert.equal(one.conflicted,3);
  for(const options of [{nodes:3},{limit:1}]){
    const r=dictionaries(a,options);
    assert.equal(r.truncated,true);
    assert.equal(r.decided,false);
  }
});

import {consistent,publicPattern,match} from '../../src/gsa/factors/bindings.mjs';
import {intern} from '../../src/gsa/factors/collections.mjs';

test('anonymous names do not confuse a hidden observation with a visible absence',()=>{
  const labels=new Map();
  assert.deepEqual([false,'',0,'0',0].map(t=>intern(labels,t,1)),[1,2,3,4,3]);
  assert.deepEqual(publicPattern([7,null,0,7,3],0,[true,true,true,true,false]),[1,null,0,1,null]);
  const target=[3,2,1,3],guess=[3,1,7,2],locks=[3];
  assert.deepEqual(match(target,guess),[2,1,0,1]);
  for(const absent of [0,'blank',undefined]){
    for(const evidence of [[1,9,absent,9],[1,null,absent,9],[1,9,absent,null]]){
      assert.equal(consistent(target,{guess,evidence,locks,absent}),true);
    }
    for(const evidence of [[1,9,absent,7],[1,1,absent,1]]){
      assert.equal(consistent(target,{guess,evidence,locks,absent}),false);
    }
  }
});
