import test from 'node:test';
import assert from 'node:assert/strict';
import {revisionsOf,commonDecision} from '../../src/gsa/factors/revisable-assumptions.mjs';
import {Boundaries} from '../../src/gsa/factors/domain-transfer.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {identifyReceiver,refresh,places} from '../../src/gsa/factors/intervention-field.mjs';

test('prefer minimal changes, preserve different explanations and never waive a required fact',()=>{
  const a={topic:'note',owner:'desk',access:true},b={topic:'note',owner:'agent',access:true};
  const c={topic:'list',owner:'agent',access:true},d={topic:'list',owner:'desk',access:false};
  const expected={topic:t=>t.topic==='list',owner:t=>t.owner==='desk'};
  const req={candidates:[a,b,c,d],required:[x=>x.access],expected};
  const result=revisionsOf(req);
  assert.equal(result.contradicted,1);
  assert.deepEqual(result.frontier.map(t=>t.value),[a,c]);
  assert.equal(commonDecision(result.frontier,t=>t.owner),undefined);
  assert.equal(commonDecision(result.frontier,t=>t.access),true);
  const full=revisionsOf({...req,candidates:[...req.candidates,{...d,access:true}]});
  assert.equal(full.frontier.length,1);assert.equal(full.frontier[0].costs.length,0);
  const cut=revisionsOf({...req,limit:2});assert(cut.cut);assert.equal(cut.frontier.length,0);
  const incomplete=revisionsOf({candidates:[a],required:[],expected:{key:()=>undefined}});
  assert.equal(incomplete.unknown,1);assert.deepEqual(incomplete.frontier[0].rejected,[]);
});

function scene({x=2,other=false,split=false,turn=false,k=1,hue=0,second=false}={}){
  const rows=Array.from({length:22},(_,y)=>Array.from({length:34},(_,u)=>u<24?0:6));
  for(let u=1;u<=30;u++)rows[7][u]=3;
  rows[7][9]=1;rows[7][13]=5;
  rows[7][other?29:18]=4;rows[7][x]=2;
  if(split)rows[7][24]=6;
  if(second){
    for(let u=20;u<=30;u++)rows[11][u]=3;
    rows[11][29]=4;
  }
  for(const v of [13,17])for(let j=v;j<v+2;j++)rows[j].fill(v===13?1:5,26,30);
  const expanded=rows.flatMap(row=>Array.from({length:k},()=>row.flatMap(c=>Array(k).fill((c+hue)%16))));
  return scan(turn?expanded[0].map((_,i)=>expanded.map(row=>row[i]).reverse()):expanded);
}

test('a predicted and credited arrival can move beyond a frame on contiguous support, not into the controls',()=>{
  for(const turn of [false,true])for(const k of [1,2])for(const hue of [0,6]){
    const o={turn,k,hue},c={d:turn?2:4};
    const initial=identifyReceiver(scene(o),scene({...o,x:3}),c);
    assert(initial);
    const prior=refresh(scene({...o,x:17}),initial);
    const past=new Boundaries(),first=scene({...o,other:true}),next=scene({...o,other:true,x:3});
    assert(!identifyReceiver(first,next,c));
    assert(!past.recover(first,next,c));
    past.learn(prior,{d:turn?1:3});
    assert(!past.recover(first,next,c));
    past.learn(prior,c);const promoted=past.recover(first,next,c);
    assert(promoted);assert.deepEqual(promoted.revised.assumptions,['domain']);
    const f=places(next,promoted);
    assert(f.items.has(f.target));
    assert(!f.items.has(promoted.signatures[0].role));
    assert(refresh(scene({...o,other:true,x:28}),promoted));
    for(const adversary of [{split:true},{second:true}]){
      const p={...o,...adversary,other:true};
      assert(!past.recover(scene(p),scene({...p,x:3}),c));
    }
  }
});

import {combinedConsequences,examine} from '../../src/gsa/factors/conditional-means.mjs';
import {asCompletion} from '../../src/gsa/factors/completion-binding.mjs';
import {investigate,permissions} from '../../src/gsa/factors/precondition-search.mjs';

test('one command can supply its own precondition of arrival or invalidate it',()=>{
  const proposal={from:'begin',to:'middle',input:'submit'};
  const p={start:'begin',goal:{at:'end'},sites:[{id:'begin'},{id:'middle',need:['ack']},{id:'end',need:['ack']}],
    inputs:[{input:'submit',flip:['ack']}],transitions:[{from:'middle',to:'end',input:'finish'}]};
  const legal=examine(p,true)([proposal],'end',3,30);
  assert.deepEqual(legal.steps,['submit','finish']);
  assert.deepEqual(legal.arrivals,['middle','end']);
  assert.equal(legal.uses.length,1);
  assert.equal(p.inputs[0].except,undefined);
  const closed=combinedConsequences({...p,facts:['ack']},[proposal]);
  assert.equal(asCompletion(closed).status,'impossible');
  // An independent interpreter without a dual-role input reaches the
  // same verdict on the grounded transition from this starting point.
  for(const facts of [[],['ack']]){
    const reduced={...p,facts,inputs:[],transitions:p.transitions.concat({...proposal,flip:['ack']})};
    const tested=investigate(permissions(reduced));
    assert.equal(tested.status,asCompletion(combinedConsequences({...p,facts},[proposal])).status);
  }
  assert.throws(()=>asCompletion({...p,inputs:[{input:'submit',add:['ack'],drop:['ack']}]}));
  assert.equal(combinedConsequences({...p,inputs:p.inputs.concat(p.inputs)},[proposal]),undefined);
});
test('a concurrent permission cannot be withheld when separating a route from another effect',()=>{
  const proposal={from:'begin',to:'middle',input:'submit'};
  const p={start:'begin',goal:{at:'end'},sites:[{id:'begin'},{id:'middle'},{id:'end',avoid:['ack']}],
    inputs:[{input:'submit',from:'begin',add:['ack']}],transitions:[{from:'middle',to:'end',input:'finish'}]};
  const original=examine(p)([proposal],'end',3,30);
  assert.deepEqual(original.steps,['submit','finish']);
  assert(!examine(p,true)([proposal],'end',3,30).steps);
  assert.equal(p.inputs[0].except,undefined);
});
