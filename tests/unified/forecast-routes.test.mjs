import assert from 'node:assert/strict';
import test from 'node:test';
import {WorldGraph} from '../../src/gsa/world-schema.mjs';
import {Knowledge} from '../../src/gsa/knowledge.mjs';
import {Prospects} from '../../src/gsa/factors/prospects.mjs';
import {compare} from '../../scripts/unified/plan-results.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {sites} from '../../src/gsa/factors/site-roles.mjs';
import {exchanges,install,result} from '../../src/gsa/factors/exchange.mjs';
import {bindings,learnLink} from '../../src/gsa/factors/links.mjs';
import {departure,absent,restrict} from '../../src/gsa/factors/availability.mjs';
import {fluents,transition} from '../../src/gsa/factors/completion.mjs';

test('a conditional trajectory is confirmed at the announced step and cannot borrow a later victory',()=>{
  for(const [move,end,expected] of [[3,false,'refuted'],[3,true,'verified'],[4,true,'diverged']]){
    const memory=new Knowledge(),tracker=new Prospects(memory),graph=new WorldGraph('frame',0);
    graph.node('o7','component',{});
    tracker.propose({terms:[{i:7}],relation:'contact',command:{d:1},route:[1,3]},graph,'frame');
    assert.equal(tracker.observe({d:1},'next',false).length,0);
    const [v]=tracker.observe({d:move},'last',end);
    assert.equal(v.status,expected);
    assert.equal(!!v.proof,expected!=='diverged');
    const r=compare([{action:1,level:1},{action:move,level:1}],Number(end),0,[1,3]);
    assert.equal(r.status,expected);
    assert.equal(tracker.report().unresolved,0);
  }
  assert.equal(compare([{action:6,point:{x:3,y:2},level:2}],2,0,[[3,2],[2,0]]).status,'refuted');
  assert.equal(compare([{action:2,level:1}],0,0,[2,4]).status,'unresolved');
});
function sample(mode=0,join=true,missing=false){
  const rows=Array.from({length:29},()=>Array(29).fill(0));
  const write=(x,y,c)=>{for(let i=1;i<=5;i++)rows[7*y+i].fill(c,x*7+1,x*7+6)};
  for(let x=0;x<4;x++)for(let y=0;y<4;y++)if(!missing||x||y)write(x,y,6);
  if(!mode)write(0,3,2);
  if(mode===1)write(3,2,3);
  for(const [x,y,c] of [[0,3,mode?2:5],[3,2,mode===1?5:3]])rows[y*7+3].fill(c,x*7+2,x*7+5);
  if(join){
    rows[10][9]=2;rows[10][10]=3;
  }
  return scan(rows);
}
test('the mixed intervention must explain two changes rather than one',()=>{
  const area=sites(sample())[0];
  assert.equal(exchanges(sites(sample(0,false))[0]).length,0);
  const [m]=exchanges(area);
  assert(m);
  assert.equal(result(m,sample(1)),true);
  assert.equal(result(m,sample(2)),false);
  const laws=new Map();
  install(fluents(),laws,m);
  const s={at:0,flags:0n},off={to:m.off[0].t.i},on={to:m.on[0].t.i};
  assert(!transition(s,off,laws));
  assert(transition(s,on,laws));
  const inverted=transition(s,{to:m.control[0].t.i},laws).state;
  assert(transition(inverted,off,laws));
  assert(!transition(inverted,on,laws));
});
test('a repeated form licenses neither a transfer nor a remote arrival by itself',()=>{
  const cells=[1,2,3].map(i=>({t:{i},source:[i,1],pattern:'design'}));
  const [a,b,x]=cells;x.pattern='actor';
  const h={area:{cells},x};
  const memory=new Map(),page=new Map(),laws=new Map();
  assert.equal(bindings(memory,page,h,laws).size,0);
  assert(!learnLink(memory,page,{offer:h,cell:a},a.source));
  assert(!learnLink(memory,page,{offer:h,cell:a},[9,4]));
  assert(learnLink(memory,page,{offer:h,cell:a},b.source));
  assert.equal(bindings(memory,page,h,laws).get(b),a);
  assert.equal(transition({flags:0n},{to:b.t.i},laws).state.at,a.t.i);
  learnLink(memory,page,{offer:h,cell:b,redirect:a},b.source);
  assert.equal(bindings(memory,page,h,new Map()).size,0);
});
test('a support is judged only on departure, against a conserved reference frame',()=>{
  const area=sites(sample())[0],x=area.get([0,0]),cell=area.get([1,1]);
  const h={area,x},memory=new Map(),page={standing:{address:x.source.join(),form:'pattern'}};
  assert.equal(absent(h,scan([[1,2],[2,1]])),undefined);
  assert(departure(memory,page,{cell,offer:h},sample(0,true,true),cell.source).lost);
  const marked={...cell,pattern:'pattern'},laws=new Map();
  const k={x,area:{cells:[x,marked]}};
  const limits=restrict(memory,page,k,fluents(),laws);
  assert(limits.selected.includes(marked));
  const entered=transition({flags:0n},{to:cell.t.i},laws);
  assert(!transition(entered.state,{to:cell.t.i},laws));
});
