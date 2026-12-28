import test from 'node:test';
import assert from 'node:assert/strict';
import {continuation,linkMask,links} from '../../src/gsa/factors/action-chains.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {validateEvidence,perspective,address,predicates,expectation} from '../../src/gsa/factors/action-evidence.mjs';
import {read,evidence,digest} from '../../scripts/unified/harness.mjs';
import {successes} from '../../scripts/unified/success-contrasts.mjs';
import {supportFor} from '../../scripts/unified/teach-action-evidence.mjs';
import {orderScores} from '../../scripts/unified/teach-relations.mjs';

const board=[
  '0000090000000','0111090022200','0101090020200','0111090022200',
  '0000090000000','0300090000440','0300090000040','0330090000000'
].map(r=>[...r].map(Number));
const old=board.map(r=>r.map(v=>v===4?0:v===3?4:v));

function transform(rows,i,k){
  const f=([x,y])=>{
    const u=(i&1?rows[0].length-1-x:x)*k;
    const v=(i&2?rows.length-1-y:y)*k;
    return i&4?[v,u]:[u,v];
  };
  const next=Array.from({length:k*(i&4?rows[0].length:rows.length)},()=>[]);
  for(const [y,row]of rows.entries())for(const [x,c]of row.entries()){
    const [u,v]=f([x,y]);
    for(let a=0;a<k;a++)for(let b=0;b<k;b++)next[v+a][u+b]=(7*c+2)%13;
  }
  return {f,scene:scan(next)};
}

test('access guards preserve holes, irregular regions, margins and the previous tap under D4, palette and scale',()=>{
  const previous=[2,6],base=perspective(scan(board),{scene:scan(old),p:previous});
  assert.equal(new Set(predicates).size,predicates.length);
  assert(predicates.length<=30);
  assert.equal(new Set(links).size,links.length);
  assert(links.length<=30);
  const chain=continuation(scan(old),previous,scan(board));
  for(let i=0;i<8;i++)for(let k=1;k<=3;k++){
    const {f,scene}=transform(board,i,k);
    const before=transform(old,i,k).scene;
    const view=perspective(scene,{scene:before,p:f(previous)});
    const passage=continuation(before,f(previous),scene);
    for(const [y,row]of board.entries())for(const x of row.keys()){
      const m=address(base,[x,y]),[u,v]=f([x,y]);
      assert(Number.isSafeInteger(m));
      for(let a=0;a<k;a++)for(let b=0;b<k;b++){
        assert.equal(address(view,[u+a,v+b]),m,JSON.stringify({x,y,i,k,a,b}));
        assert.equal(linkMask(passage,[u+a,v+b]),linkMask(chain,[x,y]),JSON.stringify({x,y,i,k,a,b}));
      }
    }
  }
});
test('only anonymous trees from other families enter a lesson',()=>{
  const file=read(evidence+'U216a-affordances.json.gz');
  const bank=read(evidence+'U28-bank.json.gz');
  assert.equal(file.boundary,digest(bank.identities));
  for(const [i,t]of file.folds.entries()){
    const {train,test}=bank.cohorts[i];
    assert.deepEqual(t.test,test);
    assert(t.donors.every(c=>successes.includes(c)&&train.includes(c)&&!test.includes(c)));
    assert.equal(digest(t.model),t.hash);
    assert.throws(()=>validateEvidence({...t.model,title:'extra'}));
    assert.throws(()=>validateEvidence({...t.model,choice:{...t.model.choice,point:[3,2]}}));
    assert.throws(()=>validateEvidence({...t.model,access:{...t.model.access,test:'hidden'}}));
    for(const code of t.donors)assert.equal(file.folds.filter(q=>q!==t&&q.test.includes(code)).length,1);
  }
  for(const code of successes){
    const model=supportFor(code);
    assert.deepEqual(file.folds.find(q=>q.test.includes(code)).model,model);
    const {access,choice}=expectation(model,0);
    assert(access.proof.length&&choice.proof.length);
  }
});
test('equal alternatives share credit, evidence of change and imitation remain separate',()=>{
  assert.deepEqual(orderScores([1],[1,1]),[1/3,1/3,.5]);
  const {stats,exact}=read(evidence+'U216a-affordances.json.gz');
  assert.equal(stats.positive+stats.inert,stats.visits+stats.controls);
  assert(stats.aliases>0);
  for(const scope of ['','Center','Fresh']){
    const a=exact['original'+scope],b=exact['change'+scope];
    assert.equal(a.trials,b.trials);assert.equal(a.games,b.games);
    assert.equal(a.chance,b.chance);
    assert(b.pair>a.pair);
  }
  assert(exact.change.pair>exact.demonstration.pair);
});
