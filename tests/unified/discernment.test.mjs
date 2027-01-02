import test from 'node:test';
import assert from 'node:assert/strict';
import {account} from '../../src/gsa/knowledge/common/bounded-enquiry.mjs';
import {freeRelation,wellFormed,learnComparison,combineComparisons,classifyEffect,
  competing,definitive} from '../../src/gsa/knowledge/common/discernment.mjs';
import {blankScope,checkScope,recordContrast,constructGuards,readings,
  compact,prediction} from '../../src/gsa/knowledge/common/scoped-congruence.mjs';

const index=n=>Array.from({length:n},(_,i)=>i);
const all=index(8);
const exact=(d,q)=>(d&q)===0;
test('all triples of signed observations, including the mutually contradictory histories',()=>{
  let possible=0,branches=0,verdicts=0;
  function visit(depth,relation,hypotheses){
    assert(wellFormed(relation));
    for(const d of all){
      const truth=new Set(hypotheses.map(q=>exact(d,q)));
      const a=competing(relation,d);
      assert.equal(a.same,truth.size===1?[...truth][0]:null);
      assert.equal(!!truth.has(true),a.equal!==null);
      assert.equal(!!truth.has(false),a.distinct!==null);
      if(a.equal!==null)assert(hypotheses.includes(a.equal)&&exact(d,a.equal));
      if(a.distinct!==null)assert(hypotheses.includes(a.distinct)&&!exact(d,a.distinct));
      verdicts++;
    }
    assert.equal(definitive(relation),hypotheses.length===1?hypotheses[0]:null);
    if(!depth){possible++;return}
    for(const d of all)for(const equal of [false,true]){
      const alive=hypotheses.filter(q=>exact(d,q)===equal);
      const {base,reason}=learnComparison(relation,d,equal);
      if(alive.length)visit(depth-1,base,alive);
      else{
        assert.equal(reason,'incompatible');
        branches+=16**(depth-1);
      }
    }
  }
  visit(3,freeRelation(3),all);
  assert.equal(possible+branches,4096);
  console.log({possible,branches,verdicts});
});
test('compact clauses recover a new conjunction without storing the examples',()=>{
  let a=freeRelation(7);
  for(const [delta,y]of [[23,false],[57,false],[5,true],[64,false],[30,true]]){
    a=learnComparison(a,delta,y).base;
    if(!a)break;
  }
  assert(!a);
  const source=freeRelation(7);
  const m=learnComparison(source,23,false).base;
  const n=learnComparison(source,19,true).base;
  const joint=combineComparisons(m,n).base;
  assert.deepEqual(joint.necessary,[4]);
  assert.equal(classifyEffect(joint,6),false);
  assert.equal(classifyEffect(joint,8),null);
  assert.equal(classifyEffect(joint,19),true);
  assert.deepEqual(combineComparisons(n,m).base,joint);
  assert(wellFormed(joint));
  assert(!wellFormed({...joint,necessary:[4,12]}));
  assert(!wellFormed({...joint,source:'unnecessary'}));
});
test('a three-way conflict requires a guard although all pairs are compatible',()=>{
  let s=blankScope(2,2);
  const book=account();book.start();
  for(const [at,d,equal]of [[0,1,true],[1,2,true],[2,3,false]])
    s=recordContrast(s,at,d,equal,book).snapshot;
  for(let i=0;i<3;i++)for(let j=0;j<i;j++){
    assert(combineComparisons(s.rows[i].base,s.rows[j].base).base);
  }
  const g=constructGuards(s,book);
  assert.deepEqual(g.guards,[1,2]);
  assert.deepEqual(g.rejections,[{guard:0,vary:3}]);
  const open=readings(s,3,book);
  assert.equal(prediction(open.views,3,book),null);
  assert.equal(compact(open.views,book),null);
  assert.equal(readings(s,0,book,{pooled:true}).status,'incompatible');
  assert.deepEqual(s,checkScope(JSON.parse(JSON.stringify(s))));
});
test('infer the scope using only conflicting consequences and preserve it at restart',()=>{
  const facts=[[0,1,true],[0,2,false],[2,2,false],[2,1,true],
    [1,2,true],[1,1,false],[3,1,false],[3,2,true]];
  const train=history=>{
    const b=account();b.start();
    let snapshot=blankScope(2,2);
    for(const [at,d,y]of history)snapshot=recordContrast(snapshot,at,d,y,b).snapshot;
    return checkScope(snapshot);
  };
  const before=train(facts);
  assert.deepEqual(before,train(facts.toReversed()));
  const b=account();
  for(const at of index(4)){
    b.start();
    const result=readings(before,at,b);
    assert.deepEqual(result.guards,[1]);
    assert.equal(compact(result.views,b),at%2?1:2);
  }
  const changed=recordContrast(before,1,2,false,b);
  assert.equal(changed.status,'incompatible');
  assert.equal(readings(changed.snapshot,1,b).status,'suspended');
  assert.equal(compact(readings(changed.snapshot,0,b).views,b),2);
  assert.throws(()=>checkScope({...before,secret:1}));
  assert.throws(()=>checkScope({...before,rows:before.rows.concat(before.rows[0])}));
  assert.throws(()=>checkScope({...before,rows:[{at:0,base:freeRelation(1)}]}));
});
test('incomparable constraints cannot be pruned to a fictitious certainty',()=>{
  let s=blankScope(8,1);
  const b=account();b.start();
  const contradictions=index(256).filter(k=>k.toString(2).split('1').length===5);
  for(const d of contradictions.slice(0,24))
    s=recordContrast(s,0,d,false,b).snapshot;
  assert.equal(s.rows[0].base.necessary.length,24);
  const more=recordContrast(s,0,contradictions[24],false,b);
  assert.equal(more.status,'overload');
  assert.equal(more.snapshot.rows[0].base,null);
  const views=readings(more.snapshot,0,b).views;
  assert.equal(prediction(views,contradictions[0],b),null);
});

import {projectDifference} from '../../src/gsa/knowledge/common/contrast-demand.mjs';
import {cycle} from '../../src/gsa/knowledge/common/intervention-cycle.mjs';
import {validate,empty} from '../../src/gsa/knowledge/common/effect-consensus.mjs';
import {checkParent,instantiate,generalize} from '../../src/gsa/knowledge/common/effect-lineage.mjs';
import {language,stimulus,discrepancy} from '../../src/gsa/knowledge/common/intervention-properties.mjs';
import {machine,probe,response,verifyChoice} from '../../scripts/unified/relational/pulse-worlds.mjs';
import {bundle,run,audit} from '../../scripts/unified/relational/pulse-laboratory.mjs';

test('counterfactual predictions against full small domains, including unreachable receipts',()=>{
  const seen=new Set();
  let total=0,excluded=0;
  function runThrough(base){
    if(!base||seen.has(JSON.stringify(base)))return;
    seen.add(JSON.stringify(base));
    const plausible=all.filter(t=>(t&base.available)===t&&base.necessary.every(d=>d&t));
    for(const q of all)for(const yes of [false,true]){
      const b=account();b.start();
      const alive=plausible.filter(t=>exact(q,t)===yes);
      for(const d of all){
        const outcomes=new Set(alive.map(t=>exact(d,t)));
        const expect=!alive.length?undefined:outcomes.size===1?[...outcomes][0]:null;
        assert.equal(projectDifference(base,q,yes,d,b),expect);
        total++;
        if(!alive.length)excluded++;
      }
      runThrough(learnComparison(base,q,yes).base);
    }
  }
  runThrough(freeRelation(3));
  // Independently count all non-empty upward-closed families inside
  // each subcube of the three available properties.
  let families=0;
  for(const high of all)for(const family of index(256).slice(1)){
    const has=k=>!!(family&(1<<k));
    if(all.every(t=>!has(t)||((t&high)===t&&all.every(next=>
      (next&high)!==next||(next&t)!==t||has(next)))))families++;
  }
  assert.equal(seen.size,families);
  console.log({relations:seen.size,total,excluded});
});

test('no foreign fields in a memory, clauses or transported parent',()=>{
  const b=account();b.start();
  const ok=empty(),n=language.length;
  const base=freeRelation(n);
  for(const memory of [{...ok,host:0},{...ok,bits:7},
    {...ok,rows:[{at:0,base:{...base,example:1}}]},
    {...ok,rows:[{at:0,base,position:0}]}])
    assert.throws(()=>validate(memory,b));
  const root={guard:1,rules:[{when:0,mask:7},{when:1,bounds:base}]};
  assert.deepEqual(checkParent(root,b),root);
  assert.equal(instantiate(root,0,b).relation,7);
  for(const p of [{...root,source:'x'},{...root,guard:0},
    {...root,rules:[{when:0,mask:7,operation:1}]},
    {...root,rules:[{when:0,bounds:{...base,hash:0}}]},
    {...root,rules:root.rules.toReversed()}])
    assert.throws(()=>checkParent(p,b));
  assert.deepEqual(generalize(ok,b),{guard:0,rules:[]});
});

test('the initial display does not name the job or the decoder',()=>{
  const make=law=>machine(['mirror',2],{laws:[law],signals:[0],twin:true,extra:0});
  const a=make('dial'),b=make('conduit');
  assert.deepEqual(a.scene,b.scene);
  for(const choice of [null,...index(a.scene.rack.length)])
    assert(!(verifyChoice(a,choice)&&verifyChoice(b,choice)));
  const p=cycle(a.scene,empty()),q=cycle(b.scene,empty());
  const plan=p.plan();
  assert.deepEqual(plan,q.plan());assert.equal(plan.operation,'answer');
  assert.throws(()=>p.accept([]));assert.throws(()=>p.plan());
  assert.throws(()=>probe(b,b.scene.rack[0]));
  assert.throws(()=>probe(a,a.scene.example));
  p.finish();assert.throws(()=>p.finish());
});

test('position and label renaming leave feature differences unchanged',()=>{
  const book=account();book.start();
  const {scene}=machine('masks');
  const n=scene.pads.length;
  const rename=w=>w.map(k=>n-1-k);
  const mirror={pads:scene.pads.toReversed().map(t=>
    Object.fromEntries(Object.entries(t).map(([k,v])=>[k,9703-7*v])))};
  const project=(s,a,b)=>discrepancy(stimulus(s,a,book),stimulus(s,b,book),book);
  for(const w of scene.rack)assert.equal(project(scene,scene.example,w),
    project(mirror,rename(scene.example),rename(w)));
});

test('receipt gates each commitment, another episode cannot overwrite the initial memory',()=>{
  const a=machine('calibration',{extra:4});
  const input=empty(),c=cycle(a.scene,input);
  const plan=c.plan();
  assert.equal(plan.operation,'measure');
  assert.throws(()=>c.finish());assert.throws(()=>c.plan());
  const receipt=c.accept(probe(a,plan.word));
  assert.equal(receipt.receipt.origin,'self');
  assert.throws(()=>c.accept([]));
  assert.deepEqual(input,empty());
  const calibrated={...a.scene,past:[{word:a.scene.rack[0],values:response(a,a.scene.rack[0])}]};
  assert.throws(()=>cycle(calibrated,input));
});

test('sealed learner and reader use the same modules, reader never returns a mutable memory',async()=>{
  const a=machine('read-only',{laws:['conduit'],signals:[3],extra:2,passive:1});
  const lab=bundle(false),school=bundle(true);
  const listed=o=>o.manifest.listing.filter(([name])=>name.startsWith('src/'));
  assert.deepEqual(listed(lab),listed(school));
  const warm=await run(school,[a],empty(),{},true);
  const receipt=warm.result[0];
  audit(a,receipt,{},true);assert(receipt.last.parent);
  const q=machine('not-an-example',{laws:['conduit','dial'],signals:[3,4],extra:4});
  const trial=await run(lab,[q,q],receipt.last.memory);
  assert.deepEqual(trial.result[0],trial.result[1]);
  const row=audit(q,trial.result[0]);
  assert(row.probes<=4);assert(row.peak<=32);
  assert.deepEqual(Object.keys(trial.result[0].last),['cost']);
});
