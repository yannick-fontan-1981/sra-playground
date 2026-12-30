import test from 'node:test';
import assert from 'node:assert/strict';
import {scan,key} from '../../src/gsa/factors/scene.mjs';
import {enclosedBy,alignmentQuestions,adjoiningMaterial} from '../../src/gsa/factors/relative-alignment.mjs';
import {situatedRoute,prepareContact,matchesFootprint,movedFootprint} from '../../src/gsa/factors/indirect-move.mjs';

test('position and reactivation cost are part of the shortest conditional displacement',()=>{
  const sites=[{input:'push',id:'red',heading:1},{input:'turn',id:'green',heading:4}];
  const lesson={sites,hub:'origin'};
  const problem={start:[0,0],actor:'green',directions:new Map([['push',[1,0]],['turn',[0,1]]]),
    prepare:prepareContact(lesson,[1,2,3,4]),allowed:()=>true,achieved:p=>key(p)==='2,1',left:5};
  const a=situatedRoute(problem);
  assert.deepEqual(a.steps.map(t=>t.input),['turn',3,1,'push','push']);
  assert(!situatedRoute({...problem,left:4}).steps);
  assert(!situatedRoute({...problem,prepare:prepareContact(lesson,[1,2,4])}).steps);
  assert(situatedRoute({...problem,limit:1}).cut);
  assert.deepEqual(situatedRoute({...problem,allowed:()=>false,achieved:p=>key(p)==='0,0'}).steps,[]);
});

function scene({gap=false,merge=false,alter=false}={}){
  const values=Array.from({length:24},()=>Array(30).fill(0));
  for(let i=4;i<=10;i++){
    values[4][i]=values[10][i]=values[i][4]=values[i][10]=3;
  }
  values[7][14]=3;
  if(gap)values[7][4]=0;
  if(merge)values[7].fill(3,11,14);
  if(alter)values[5][4]=2;
  values[7].fill(6,2,4);values[7].fill(6,11,13);
  if(merge)values[7].fill(3,11,14);
  return scan(values);
}
test('interior alignment needs a closed contour and a unique unused instrument',()=>{
  const s=scene(),body=s.label([4,4]),other=s.label([14,7]),instrument={role:'r',subject:{color:3}};
  const q={field:{bbox:[1,1,23,22]},signatures:[instrument]};
  assert(enclosedBy(other,body));
  assert(!enclosedBy(other,scene({gap:true}).label([4,4])));
  assert.deepEqual(alignmentQuestions(s,q,{body},new Set(['r'])),[{other,input:'r'}]);
  assert.deepEqual(alignmentQuestions(s,q,{body},new Set()),[]);
  q.signatures.push({role:'s',subject:{color:3}});
  assert.deepEqual(alignmentQuestions(s,q,{body},new Set(['s','r'])),[]);
  const joint=adjoiningMaterial(s,body,0);
  assert.equal(joint.mask.length,4);assert.deepEqual(joint.p,[7,7]);
  const broken=scene({alter:true});assert(!adjoiningMaterial(broken,broken.label([4,4]),0));
});
test('a merged component can preserve a translated contour, while a missing pixel refutes its forecast',()=>{
  const s=scene(),body=s.label([4,4]),next=scene({merge:true});
  assert.notEqual(next.label([4,4]).shape,body.shape);
  assert(matchesFootprint(next,body,body.p));
  assert.deepEqual(movedFootprint(body,[9,8]).bbox,[6,5,12,11]);
  assert(!matchesFootprint(scene({alter:true}),body,body.p));
  assert(!matchesFootprint(s,body,[-24,-24]));
  assert.equal(matchesFootprint(s,body,body.p,()=>true),undefined);
});
