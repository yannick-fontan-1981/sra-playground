import test from 'node:test';
import assert from 'node:assert/strict';
import {follow,contact,closed} from '../../src/gsa/factors/directed-access.mjs';
import {opportunities} from '../../src/gsa/factors/contests.mjs';
import {crossings} from '../../src/gsa/factors/line-contact.mjs';
import {chart} from '../../src/gsa/factors/lattice-chart.mjs';

test('a directed search can combine a turn, a gap between contacts and a cyclic return',()=>{
  const arrows=new Map([['u',new Map([[2,'v']])],['v',new Map([[0,'w']])],
    ['w',new Map([[0,'x']])],['x',new Map([[0,'y']])],['y',new Map([[0,'u']])]]);
  const next=(i,d)=>arrows.get(i)?.get(d);
  const read=i=>i==='v'?0:i==='w'||i==='y'?contact:i==='u'?2:undefined;
  const sites=[];
  assert.equal(follow('u',2,14,next,read,(...x)=>sites.push(x),2),'w');
  assert.deepEqual(sites,[['u','y',5,2],['v','y',6,0]]);
  assert.equal(follow('u',2,6,next,read,null,2),undefined);
  let visits=0;
  const cycle=()=>{visits++;return 0};
  follow(0,0,27,cycle);follow(0,0,Infinity,cycle);follow(0,0,4,cycle,null,null,-1);
  assert.equal(visits,27);
});
test('independent enumeration over clear, occupied and sealed sites, variable ranges and up to three crossings',()=>{
  for(let bits=0;bits<3**6;bits++){
    const digits=bits.toString(3).padStart(6,'0').split('');
    for(const n of [0,1,2,3])for(const range of [0,1,3,6,12]){
      const route=digits.slice(0,range).join('').split('2')[0];
      const hits=Array.from(route.matchAll(/1/g),t=>t.index);
      const eligible=Array.from(route.matchAll(/0/g),t=>t.index)
        .filter(i=>hits.filter(j=>j<i).length===n);
      const actual=[];
      const target=follow(-1,0,range,i=>i+1<digits.length?i+1:undefined,
        i=>[undefined,contact,closed][digits[i]],(site,previous)=>actual.push([site,previous]),n);
      assert.equal(target,hits[n]);assert.deepEqual(actual,eligible.map(i=>[i,hits[n-1]]));
    }
  }
});
test('gaps split a stack or ray, and a landing may lead back to a vacated site',()=>{
  const items=[0,1,2,4,5].map(i=>({i}));
  const grid={items,p:i=>[i,0],index:([x,y])=>!y&&items.find(t=>t.i===x)?.i};
  assert.deepEqual(opportunities(grid,[1,0]),[[2,1,0],[5,4]]);
  const sites=items.map(({i})=>[i,0]);
  const frame=chart(sites,[[1,0],[0,1]]);
  assert.deepEqual(frame.ray([0,0],[1,0]),[[1,0],[2,0]]);
  assert.deepEqual(frame.ray([5,0],[-1,0]),[[4,0]]);
  const [a,b,c,d,e]=sites.map(t=>JSON.stringify(t));
  const bodies=new Map([[a,[1,2]],[b,[2,2]],[e,[1,2]]]);
  const options=end=>[...crossings({cells:new Set([a,b,c,d,e])},
    {dirs:[[1,0]],rank:1,paired:new Map([[c,end]])},bodies,a)];
  for(const end of [a,b,c,d])assert.deepEqual(options(end),[{origin:a,victim:b,click:c,end,extended:true}]);
  assert.deepEqual(options(e),[]);
});
