import test from 'node:test';
import assert from 'node:assert/strict';
import {configure,indexWorld,transition,wins} from '../../src/gsa/factors/processes.mjs';
import {alternatives,viable,contingent,contingencyCounts} from '../../src/gsa/factors/contingent-route.mjs';

function fixture(){
  const base={agents:[0,4],turn:0,crates:[],threats:[],mirrors:[],bridges:[]};
  const step=[[],...[-3,3,-1,1].map(d=>Array.from({length:6},(_,i)=>
    i+d<0||i+d>=6||Math.abs(d)===1&&Math.floor(i/3)!==Math.floor((i+d)/3)?-1:i+d))];
  const gate={i:5,open:false},c={plates:[1,2],linked:[gate]};
  const g=indexWorld({base,step,w:3,h:2,count:6,sites:[1,5],gates:[gate],wall:[],water:[],
    conditions:[c],tones:[0,1]});
  return {g,c,stats:contingencyCounts(),base,rules:[{},{}],menu:[1,2,3,4,6]};
}
test('a silent prerequisite can be challenged by either of two distinct causal interpretations',()=>{
  const {g,c,stats}=fixture();
  const laws=alternatives(g,undefined,stats).map(r=>r.op);
  assert.deepEqual(laws,['constant','some','once','all']);
  const row={history:[{any:0},{any:1}],changed:true};
  const study={memo:new Map([[c,{record:{key:'1,2',k:2,rows:[row]}}]])};
  assert(!viable(g,study,g.relation));
  assert.deepEqual(alternatives(g,study,stats).map(r=>r.op),['some','once']);
  row.changed=undefined;
  assert(viable(g,study,g.relation));
});
test('two actors can answer a condition question and finish on one program',()=>{
  const {g,base,rules,stats,menu}=fixture();
  const prior=g.relation;
  const r=contingent(g,base,rules,menu,3,new Set(),undefined,stats,240);
  assert(r);assert.equal(g.relation,prior);
  assert.equal(r.support,2);assert.equal(r.classes,4);assert.equal(r.path.length,3);
  assert(stats.expanded<=240);
  configure(g,base,r.hypothesis);
  let s=base;
  for(const {command} of r.path)s=transition(g,s,command,rules);
  assert(wins(g,s));
});
test('unreachable, over-budget and previously refused commands are not admitted',()=>{
  const {g,base,rules,stats,menu}=fixture();
  const solve=()=>({expanded:1,path:[{command:4,edge:{state:{agents:[1,5]}}}]});
  assert(!contingent(g,base,rules,menu,4,new Set(),undefined,stats,240,{solve}));
  assert(!contingent(g,base,rules,menu,4,new Set([4]),undefined,stats,240,{solve}));
  assert(!contingent(g,base,rules,menu,1,new Set(),undefined,stats,0));
  const old=g.relation;
  assert.throws(()=>contingent(g,base,rules,menu,4,new Set(),undefined,stats,10,
    {solve(){throw Error('incomplete')}}));
  assert.equal(g.relation,old);
});
