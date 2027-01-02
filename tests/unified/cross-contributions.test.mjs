import {test} from 'node:test';
import assert from 'node:assert/strict';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {generation} from '../../src/gsa/knowledge/common/generation.mjs';
import {induceClasses,readClass} from '../../src/gsa/knowledge/common/descriptive-classes.mjs';
import {enumerateAllocations} from '../../src/gsa/knowledge/common/finite-allocations.mjs';
import {admission} from '../../src/gsa/knowledge/common/admitted-relations.mjs';
import {contrast,paired} from '../../scripts/unified/transmission/contributions.mjs';

const trials=options=>{
  const cost=measure(initialEffort(),{direct:true}),g=generation(cost,'isolated');
  const records=[{fields:{list:[3]},label:1},{fields:{list:[4]},label:1},
    {fields:{list:[2,5]},label:2},{fields:{list:[7,8]},label:2}];
  const fit=induceClasses(records,g),why={};
  assert(fit);
  const decision=readClass(fit,records,{list:[9,10]},g,options,why);
  return {decision,log:why.judgments?.[0],price:{...cost.budget}};
};

test('all controls start with the same course, outside the decision channel',()=>{
  const a=Object.entries(contrast);
  assert.equal(a.length,22);
  for(const [name,p]of a){
    assert.deepEqual(p.lessons,paired.active.lessons);
    assert(/^[a-z]+$/.test(name));
    assert(admission(p));
  }
});
test('a competing reading cannot replace a property for free',()=>{
  const ref=trials({});
  const a=trials({compareClassification:true});
  const b=trials({compareClassification:true,lateLiteral:true});
  const c=trials({compareClassification:true,lateNeighbor:true});
  const d=trials({compareClassification:true,lateAbstention:true});
  assert.equal(ref.decision.label,2);
  assert.deepEqual(ref.decision,a.decision);
  assert.equal(b.decision,undefined);assert.equal(d.decision,undefined);
  for(const t of [b,c,d]){
    assert.deepEqual(t.price,a.price);
    assert.deepEqual(t.log.charged,a.log.charged);
    assert.deepEqual(t.log.prediction,a.log.prediction);
    assert.deepEqual(t.log.matching,a.log.matching);
  }
  assert(a.price.edges<ref.price.edges);
});

function calculate(values,need,measureMultiplicity,unitContributions,limit=99999){
  let spent=0;
  const room=k=>(spent+=k)<=limit;
  const use=values.map((_,i)=>({i,permitted:[0,1]}));
  const least=new Map(need.map((k,i)=>[i,k]));
  const {possible,incomplete}=enumerateAllocations({fields:use,least,most:least,
    claims:(i,v)=>values[i][v],step:room,room,retain:()=>true,measureMultiplicity,unitContributions});
  return {possible,incomplete,spent};
}
test('exhaustively check integer multiplicity and saturation on two axes',()=>{
  const options=[[],[0],[1],[0,1],[0,0,1],[0,1,1]];
  let correct=0,different=0,shared=0;
  for(const a of options)for(const b of options)for(const c of options)
    for(let i=0;i<4;i++)for(let j=0;j<4;j++){
      const values=[[[],a],[[],b],[[],c]],need=[i,j];
      const brute=single=>{
        const rows=[];
        for(const first of [0,1])for(const second of [0,1])for(const third of [0,1]){
          const choice=[first,second,third],quota=[0,0];
          for(const [index,k]of choice.entries()){
            const terms=values[index][k];
            for(const slot of single?new Set(terms):terms)quota[slot]++;
          }
          if(quota.every((v,k)=>need[k]===v))rows.push(choice);
        }
        return rows;
      };
      const exact=brute(false),unit=brute(true);
      for(const [pay,one]of [[false,false],[true,false],[true,true]]){
        const result=calculate(values,need,pay,one);
        assert(!result.incomplete);assert.deepEqual(result.possible,one?unit:exact);
      }
      if(exact.length&&!unit.length)correct++;
      if(unit.length&&!exact.length)different++;
      if(unit.length&&exact.length)shared++;
    }
  assert(correct&&different&&shared);
  console.log({correct,different,shared});
});
test('a cut during comparison or remainder computation cannot establish solvability',()=>{
  const values=[[[],[0,0,1]],[[],[1]]];
  const need=[2,2];
  const a=calculate(values,need,true,false);
  assert.deepEqual(a.possible,[[1,1]]);
  assert(!calculate(values,need,true,true).possible.length);
  for(let i=0;i<a.spent;i++)assert(calculate(values,need,true,false,i).incomplete);
});
