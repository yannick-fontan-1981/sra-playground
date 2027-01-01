import assert from 'node:assert/strict';
import test from 'node:test';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {generation} from '../../src/gsa/knowledge/common/generation.mjs';
import {pattern,future,readTrack} from '../../src/gsa/knowledge/common/recurring-site.mjs';
import {variation,select,occupancy} from '../../src/gsa/knowledge/common/temporal-discrepancy.mjs';
import {temporalPath} from '../../src/gsa/knowledge/common/temporal-path.mjs';
import {validateLessons,permits} from '../../src/gsa/knowledge/common/extended-lessons.mjs';
import {agenda,resolve} from '../../src/gsa/knowledge/common/agenda.mjs';
import {paired,contrast,timing} from '../../scripts/unified/transmission/timing.mjs';

const budget=()=>measure(initialEffort());
const fixture=()=>generation(budget(),'study');
const allows=permits(timing);
test('the paired interventions vary separately and cannot transmit a period or a schedule',()=>{
  assert.equal(timing.length,12);
  assert.ok(allows('collection','separate'));
  assert.ok(allows('encounter','project'));
  for(const [row,p,q] of [['timed',true,false],['separate',false,true],['joined',true,true],['previous',false,false]]){
    const a=permits(contrast[row].lessons);
    assert.equal(a('encounter','project'),p);
    assert.equal(a('collection','separate'),q);
  }
  assert.deepEqual(paired.active.lessons,timing);
  const t=structuredClone(timing);
  t.find(y=>y.proposition.kind==='encounter').temporal.period=5;
  assert.throws(()=>validateLessons(t));
});
test('a repeated clock needs supporting recurrences and leaves gaps undecided',()=>{
  for(const p of [2,3,5,7]){
    const series=Array.from({length:p},(_,i)=>'l'+i);
    assert.equal(pattern([...series,series[0]],fixture()),undefined);
    const visible=[...series,...series.slice(0,2)];
    const rhythm=pattern(visible,fixture());
    assert.equal(rhythm.period,p);
    assert.equal(future({visible,rhythm},1,'project'),series[2%p]);
    assert.equal(future({visible,rhythm},1,'lag'),series[1]);
    assert.equal(future({visible,rhythm},p,'stationary'),series[1]);
    const sparse=[...series,...series];
    sparse[0]=sparse[p]=null;
    assert.equal(pattern(sparse,fixture()),undefined);
  }
});
test('occlusion is conditional and a subsequent conflict cancels projection',()=>{
  const item={visible:['a','b','c','a','b','c']};
  item.rhythm=pattern(item.visible,fixture());
  const x={records:[],sites:new Map()};
  assert.equal(readTrack(x,item,null,'a',fixture(),{}).predicted,'a');
  assert.equal(item.rhythm.period,3);
  assert.equal(readTrack(x,item,'d','z',fixture(),{}).conflict,true);
  assert.equal(future(item,1,'project'),undefined);
});
function grid(n=5){
  return new Map(Array.from({length:n},(_,i)=>[i+',0',{
    index:i+',0',p:[i,0],open:true,neighbors:[
      ...i?[{d:3,to:(i-1)+',0'}]:[],...i<n-1?[{d:4,to:(i+1)+',0'}]:[]]}]));
}
const motion=()=>({lines:new Map(),observations:new Map(),revoked:new Set()});
test('one reachable reference remains only tentative during overlap',()=>{
  const targets=[{location:[2,0],example:{box:[2,0,2,0],values:[1]}},
    {location:[3,0],example:{box:[3,0,3,0],values:[2]}}];
  const x={targets,pose:[1,0],pitch:1,report:{readings:[1]},reading:{box:[0,0,0,0]},symmetries:[[0]]};
  select(x,fixture(),{});
  assert.equal(x.selected,targets[0]);
  x.awaiting=x.selected;
  select(x,fixture(),{});
  assert.equal(x.selected,targets[1]);
  assert.ok(!targets[0].fulfilled);
});
test('the cost of an outstanding change can preclude the immediately affordable arrival',()=>{
  const selected={location:[1,0],example:{values:[1]}},second={location:[2,0],example:{values:[1,1]}};
  const x={targets:[selected,second],selected,pose:[0,0],location:[1,0],sites:grid(),
    report:{readings:[1]},pitch:1,spent:new Set(),blocked:new Set(),motion:motion(),
    bar:{last:2},supplies:new Set()};
  const model={schedule:()=>['4,0'],end:'1',ink:1,possible:()=>[],
    motions:[{track:{rhythm:{period:1,table:['4,0']}}}]};
  const check=(options,spec)=>{
    const cost=budget();
    return temporalPath(x,model,{remaining:10,menu:[3,4],cost},allows,options,generation(cost,'test'),spec);
  };
  const spec={};
  assert.equal(check({},spec),undefined);
  assert.ok(spec.search.traps>0);
  assert.equal(check({noFutureReserve:true},{}).length,1);
  second.example.values=[1];
  assert.equal(check({},{}).length,1);
});
test('a fresh alteration can become the question even when an exact end state is unknown',()=>{
  const x={sites:grid(),pitch:1,bar:{last:9},blocked:new Set(),supplies:new Set(),
    report:{relation:'registration',readings:[-1,2,-1],requirements:[-1,-1,2],witnesses:[[0,0],[2,0]],maintain:false},
    tracks:[{rhythm:{table:['0,0','1,0'],period:2},visible:[null]}],policy:'project',
    motion:motion(),symmetries:[[0,1,2]],location:[4,0]};
  const obs={pre:'100',post:'010',a:2,b:2,pose:'0,0'};
  assert.equal(variation(x,0,{...obs,b:5},fixture(),{}),undefined);
  assert.equal(variation(x,0,{...obs,post:'001'},fixture(),{}),undefined);
  const reading=variation(x,0,obs,fixture(),{});
  assert.deepEqual(reading,{observed:1,preserved:2,changed:[0,1]});
  assert.equal(variation(x,0,obs,fixture(),{}),undefined);
  const need=view=>{
    const a=agenda({frame:[[1,2,1]],menu:[3,4],remaining:4},[view],{tick:0,episode:1,without:[]});
    return resolve(a.book,a.requests[0]).law;
  };
  assert.equal(need(x.report).effect,'conform');
  assert.equal(need({...x.report,variation:reading}).effect,'distinguish');
  const y={...x,tracks:[{...x.tracks[0],outcomes:undefined}],bar:{last:2}};
  assert.equal(variation(y,0,obs,fixture(),{}),undefined);
});
test('spatial delegation carries neither the future position nor a preferred action',()=>{
  const x={sites:grid(),mode:'meeting',tracks:[{visible:['0,0','2,0']}]};
  const h={};
  occupancy(x,h,budget(),{},allows);
  assert.deepEqual(Object.keys(h.occupancy),['transient','accessible']);
  assert.deepEqual([...h.occupancy.transient],['2,0']);
  assert.equal(occupancy(x,{},budget(),{passive:true},allows),undefined);
  assert.equal(occupancy(x,{},budget(),{unlinked:true},allows),undefined);
});
