import assert from 'node:assert/strict';
import test from 'node:test';
import {scan,representation} from '../../src/gsa/factors/scene.mjs';
import {recognize} from '../../src/gsa/factors/meaning-branches.mjs';
import {ChoiceExposure,available,opportunities,weigh,actionLabels} from '../../src/gsa/factors/choice-exposure.mjs';

const cells=n=>Array.from({length:15},(_,y)=>Array.from({length:21},(_,x)=>x===5&&y===5?n:0));
const item=(...labels)=>({c:{d:6,p:[4,6]},labels:new Set(labels)});
const learn=(m,items,i,credit=true,n=2)=>m.record(cells(n),items[i].c,null,items,i,credit);

test('A frequent sign can be underrepresented among useful choices',()=>{
  const menu=Array.from({length:10},(_,j)=>item('on',j?'abundant':'rare'));
  const other=menu.slice(0,2);
  const m=new ChoiceExposure();
  for(let i=0;i<10;i++)learn(m,menu,i<3?0:i);
  const raw=m.rank(other,null,{scaled:false}).general;
  const calibrated=m.rank(other).general;
  assert(raw.scores[0]<raw.scores[1]);
  assert(calibrated.scores[0]>calibrated.scores[1]);
  assert.equal(calibrated.distinct,1);
  assert.equal(calibrated.considered,2);
  assert.equal(m.bank.get('point').get('abundant').selected,7);
  assert.equal(m.bank.get('point').get('rare').selected,3);
  assert.equal(m.bank.get('point').has('on'),false);
});
test('Forced choices, consensus and hidden alternatives provide no preference',()=>{
  assert.deepEqual(opportunities([item('x')],0),[]);
  assert.deepEqual(opportunities([item('x'),item('x')],0),[]);
  assert.deepEqual(opportunities([item('x'),item('y')],-1),[]);
  const m=new ChoiceExposure();learn(m,[item('x')],0);
  assert.deepEqual(m.rank([item('x'),item('y')]).composed,[0,0]);
  assert.equal(m.rank([item('x'),{...item('y'),c:{d:1}}]),undefined);
});
test('A repeated state erases the detour before a public credit, and a fresh pilot has no history',()=>{
  const m=new ChoiceExposure(),menu=[item('back'),item('forward')];
  learn(m,menu,0,false,0);learn(m,menu,0,false,1);
  assert.equal(m.bank.size,0);
  learn(m,menu,1,true,0);
  const r=m.bank.get('point');
  assert.equal(r.get('back').samples,1);
  assert.equal(r.get('back').selected,0);
  assert.equal(r.get('forward').selected,1);
  learn(m,menu,0,false,1);m.boundary();
  assert.equal(m.path.length,0);assert.equal(m.completed,1);
  assert.equal(m.bank.get('point'),r);
  assert.deepEqual(new ChoiceExposure().rank(menu).composed,[0,0]);
});
test('Do not double count duplicate terms or decide by order of candidates',()=>{
  const m=new ChoiceExposure();
  const a=item('receiver','endpoint','receiver'),b=item('handle'),c=item('receiver','endpoint');
  const options=[a,b,c];
  assert.equal(opportunities(options,0).find(t=>t.name==='receiver').k,2);
  learn(m,options,0);
  const row=weigh(options,m.bank.get('point'));
  assert.equal(row.distinct,1);
  assert.deepEqual(weigh([c,a,b],m.bank.get('point')).scores,[row.scores[2],row.scores[0],row.scores[1]]);
});
function scene(rotate,shift,size){
  let rows=Array.from({length:24},()=>Array(24).fill(0));
  for(const [i,x]of [2,8,15,20].entries())for(let y=5;y<5+size;y++)rows[y].fill(i===2?4:3,x,x+size);
  if(rotate)rows=rows[0].map((_,j)=>rows.map(row=>row[j])).reverse();
  const s=scan(rows.map(row=>row.map(v=>(v+shift)%16)));
  const v=recognize(s,representation(s,'public',1));
  const target=s.objects.find(t=>t.count===1);
  return {v,c:{d:6,p:target.point}};
}
test('Analogy selects a new instance under rotation, permutation and scale without using an address',()=>{
  const m=new ChoiceExposure();
  const {v,c}=scene(false,0,2),q=available(v,[6],c);
  assert(q);
  assert.equal(available(v,[1,2],c),undefined);
  assert.equal(available(v,[6],c,undefined,{limit:3}),undefined);
  const covers=available(v,[6],{d:6,p:c.p.map(n=>n+1)});
  assert.equal(covers.chosen,q.chosen);
  m.record(v.scene.rows,c,undefined,q.options,q.chosen,true);
  for(const args of [[true,7,1],[false,3,3],[true,9,3]]){
    const fresh=scene(...args);
    const trials=available(fresh.v,[6],fresh.c);
    const r=m.rank(trials.options);
    assert.equal(r.composed.filter(n=>n===Math.max(...r.composed)).length,1);
    assert.equal(r.composed.indexOf(Math.max(...r.composed)),trials.chosen);
    const echo=actionLabels(fresh.v,fresh.c);
    assert(echo.labels.has('visible/singleInk'));
  }
});
test('An opposite observation revises a contrast without rewriting the other scope',()=>{
  const m=new ChoiceExposure(),a=item('a'),b=item('b');
  learn(m,[a,b],0);learn(m,[a,b],1);
  assert.deepEqual(m.rank([a,b]).composed,[0,0]);
  learn(m,[a,b],1);
  const [low,high]=m.rank([a,b]).composed;
  assert(high>low);
  assert.equal(m.bank.has('key'),false);
});
