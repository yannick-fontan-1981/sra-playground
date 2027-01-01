import assert from 'node:assert/strict';
import test from 'node:test';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {answerQuestion} from '../../src/gsa/knowledge/common/question-methods.mjs';
import {formation,restoreQuestion} from '../../src/gsa/knowledge/common/role-expectations.mjs';
import {policies} from '../../scripts/unified/expectation-study.mjs';

const meter=(n=32)=>measure(initialEffort(),{direct:true},{capacity:n});
function board(shapes){
  const rows=Array.from({length:24},()=>Array(24).fill(1));
  for(const [x,y,w,h,color]of shapes)
    for(let i=0;i<w;i++)for(let j=0;j<h;j++)rows[y+j][x+i]=color;
  return scan(rows);
}

const pair={subject:'s',remaining:6,relation:'addressable',
  known:['origin-displaced','uncontested','other-event','equivalent-change']};
const axis={subject:'v',remaining:6,relation:'separable',
  known:['different-cohort','outside','spacing','repeat','thin']};
const mode={reason:true,join:true,expect:true,decompose:true};

test('An ordinary consumer can use a direct observation, but not the composed relation',()=>{
  for(const q of [pair,axis]){
    const a=answerQuestion(q,meter(),{}),b=answerQuestion(q,meter(),mode);
    assert.equal(a.permission,false);
    assert.equal(b.permission,true);
    assert.equal(b.path.at(-1),q.relation);
    assert.ok(b.path.length>=3);
    assert.equal(answerQuestion(q,meter(),{equipped:true}).permission,true);
    assert.equal(answerQuestion(q,meter(),{...mode,reverse:true}).permission,true);
    for(const omit of q.known){
      const row={...q,known:q.known.filter(t=>t!==omit)};
      assert.equal(answerQuestion(row,meter(),mode).permission,false,omit);
    }
    assert.ok(!answerQuestion(q,meter(1),mode).permission);
  }
  assert.ok(answerQuestion({...axis,known:['previous-refusal','different-cohort']},meter(),{}).permission);
});

test('The two directions of a series are equivalent and a visually isolated choice is required',()=>{
  for(const flip of [false,true]){
    const swap=([x,y,w,h,c])=>flip?[y,x,h,w,c]:[x,y,w,h,c];
    const shapes=[[3,1,2,2,2],[9,1,2,2,2],[15,1,2,2,2],[8,9,3,4,4]].map(swap);
    const scene=board(shapes);
    const list=shapes.map(([x,y])=>({point:[x,y]}));
    const read=(options=mode,n=5,items=list)=>formation(scene,items,n,meter(),options);
    const a=read();
    assert.equal(a.emphasis,true);
    assert.deepEqual(a.subjects,[0,1,2]);
    assert.equal(a.line.axis,+flip);
    assert.ok(!read({...mode,expect:false}).emphasis);
    assert.equal(read(mode,1).stop,'no-choice-after-reading');
    assert.equal(read(mode,5,list.slice(0,3)).stop,'same-outcome');
    assert.equal(a.prediction.delay,1);
  }
});

test('History cannot assert that a lost marker was seen or overrule two rival candidates',()=>{
  const x={options:mode,inherited:{mode:'touch',confirmed:3,examples:2},
    law:{observations:1,mode:'touch'}};
  const t={before:{matches:0,losses:1},options:[[[3,3],[4,4]]]};
  const infer=(event=t,o=x)=>restoreQuestion(o,event,meter(),4);
  assert.equal(infer().emphasis,true);
  assert.equal(infer(t,{...x,inherited:undefined}).emphasis,false);
  assert.equal(infer(t,{...x,options:{...mode,expect:false}}).emphasis,false);
  assert.equal(infer(t,{...x,law:{observations:1,mode:'route'}}).emphasis,false);
  for(const v of [{marked:true},{eligible:true},{options:[]},{options:[...t.options,...t.options]}])
    assert.equal(infer({...t,...v}),undefined);
});

test('Factorial arms differ only by the expected two rights',()=>{
  const {model,plain,join,expect}=policies;
  const variants=[plain,join,expect,model];
  for(const [i,v]of variants.entries()){
    assert.deepEqual(v,{...model,opportunity:{...model.opportunity,join:!!(i&1),expect:!!(i&2)}});
  }
});
