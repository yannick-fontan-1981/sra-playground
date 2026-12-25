import test from 'node:test';
import assert from 'node:assert/strict';
import {projectSequence} from '../../src/gsa/factors/laws.mjs';
import {forecasts,validateSequence} from '../../src/gsa/factors/credence.mjs';
import {transduce,paths,inferWord} from '../../src/gsa/factors/equations.mjs';
import {verify,credenceFor} from '../../scripts/unified/teach-series.mjs';
import {read,evidence} from '../../scripts/unified/harness.mjs';

test('U106 derives changes from evidence outside the hole',()=>{
  const known=[2,5,10,null,26,37,50];
  assert.equal(projectSequence(known,3,{numeric:true}).find(x=>x.rule==='acceleration')?.wanted,17);
  assert.deepEqual(forecasts(known,3,{numeric:true}),forecasts(known.with(3,91),3,{numeric:true}));
  assert.deepEqual(projectSequence(known,3,{numeric:true,noRate:true}),[]);
  assert.deepEqual(projectSequence([0,1,2,null],3),[]);
  assert.deepEqual(projectSequence([0,1,0,1],3),[]);
  const inside=projectSequence(['b','a','c',null,'a','c'],3);
  assert.equal(inside.find(p=>p.rule==='period').wanted,'b');
  assert.equal(inside[0].checks,2);
  assert.equal(projectSequence([1,4,7,10,7,null],5,{numeric:true}).find(x=>x.rule==='reflection')?.wanted,4);
  assert(!projectSequence([1,4,7,10,7,null],5,{numeric:true,noReflection:true}).some(x=>x.rule==='reflection'));
});

test('U106 algebra transports a change under relabelling, offset and cyclic phase',()=>{
  for(let d of [2,-2,3])for(let offset of [5,11,-1]){
    const values=Array.from({length:6},(_,j)=>offset+d*j).concat(null);
    assert.equal(projectSequence(values,6,{numeric:true})[0].wanted,offset+6*d);
    const cyclic=values.map(v=>v==null?null:(v%5+5)%5);
    assert(projectSequence(cyclic,6,{numeric:true,modulus:5}).some(x=>x.rule==='translation'&&x.wanted===(offset+6*d+50)%5));
  }
  for(const word of ['pq','04','xz']){
    const terms=[...word.repeat(3)].concat(null);
    const rules=projectSequence(terms,6);
    assert(rules.some(p=>p.rule==='period')&&rules.some(p=>p.rule==='substitution'));
    assert(rules.every(p=>p.wanted===word[0]));
  }
});

test('U106 transduction retains rival parses and refuses divergent conclusions',()=>{
  const sides=['x','b','xx','bc','xx','xy'];
  const words=sides.map((w,i)=>({kind:i%2,members:[...w].map(key=>({key}))}));
  const data={words,links:[[0,1],[2,3]]};
  const [route]=paths(data.links,words,0,1);
  const records=transduce([...sides[4]],route,i=>[...sides[i]]);
  assert.deepEqual(records.answers.map(a=>a.word.join('')),['bb','bc']);
  assert.equal(inferWord(data,'key',4,5),undefined);
  words[3].members[1].key='b';
  const answer=inferWord(data,'key',4,5);
  assert.equal(answer.explanations,2);
  assert.deepEqual(answer.desired,['b','b']);
  assert(transduce(['x','x'],route,i=>[...sides[i]],{limit:1}).cut);
});

test('U106 evidence reproduces under family exclusion and transmits only a bounded tree',()=>{
  const study=read(evidence+'U106-series.json.gz');
  verify(study);
  assert.equal(Object.keys(study.records).length,50);
  const packet=read(evidence+'U106-credence.json.gz');
  assert.deepEqual(packet.folds,study.folds);
  for(const f of packet.folds){
    assert.deepEqual(Object.keys(f.models),['credence']);
    for(const c of f.test){
      assert(!f.donors.includes(c));
      assert.deepEqual(credenceFor(c),f.models.credence);
    }
  }
  assert.throws(()=>validateSequence({yes:1,no:1,belief:.8,answers:[]}));
  assert.throws(()=>validateSequence({yes:1,no:1,belief:.8,test:'pixels'}));
});
