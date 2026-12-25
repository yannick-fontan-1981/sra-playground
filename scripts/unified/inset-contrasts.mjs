import assert from 'node:assert/strict';
import {baseline,game,digest,save} from './harness.mjs';
import {dispatcher} from '../hid/native.mjs';
import {Knowledge} from '../../src/gsa/knowledge.mjs';
import {InsetRepair} from '../../src/gsa/inset-repair.mjs';
import {carrierState,unmet} from '../../src/gsa/inset-constraints.mjs';
import {forecast,scope,repairs} from '../../src/gsa/coupled-repair.mjs';

const [code,file]=process.argv.slice(2);
const g=baseline.find(t=>t.code===code),limits=game.get(code).budgets;
const h=dispatcher(g.seed),lab=new InsetRepair(new Knowledge());
const enter=level=>h.send({type:'load',code,level});
const go=([x,y])=>h.send({type:'action',actionId:6,data:{x,y}});
let ref=0;
const board=(s,left)=>({o:{observation_ref:'test/'+ ++ref,revision:ref,frame_hash:digest(s.frame),
  levels_completed:s.levelsCompleted,available_action_refs:s.availableActionIds.map(i=>'ACTION'+i),state:s.state},
  rows:s.frame,film:s.frames,left,canUndo:s.canUndo,canReset:true,inputs:[]});
const same=(a,b)=>a.join()===b.join();
const trials=[],path=[],contrasts=[];
function* experiments(m){
  const {tiles}=m;
  for(const t of tiles)yield {kind:t.reference?'reference':t.marks.length?'marked':'ordinary',
    commands:Array(m.domain.length).fill(t.index)};
  for(const [i,t] of tiles.entries())if(t.marks.length){
    const a=scope(m,i);
    const j=tiles.findIndex(q=>q.index!==i&&scope(m,q.index).some(k=>a.includes(k)));
    if(j<0)continue;
    yield {kind:'interaction',commands:[i,j,i,j]};
  }
  for(const t of m.examples)yield {kind:'instruction',commands:[[t.x+(m.rule.w>>1),t.y+(m.rule.w>>1)]]};
  for(const t of m.legend)yield {kind:'swatch',commands:[[t.x+(t.w>>1),t.y+(t.h>>1)]]};
  const p=repairs(m,m.values);
  if(p.other)for(const commands of [p.path,p.other])yield {kind:'solution',commands};
}
try{
  let r=await enter(1);
  for(let l=1;l<=g.levels;l++){
    const start=digest(r.frame);
    lab.boundary();
    let b=board(r,limits[l-1]);
    const m=lab.enter(b);
    assert(m);
    const restart=async()=>{
      const v=await enter(l);
      assert.equal(digest(v.frame),start);
      assert.equal(v.levelsCompleted,b.o.levels_completed);
      return v;
    };
    for(const {kind,commands} of experiments(m)){
      r=await restart();
      const results=[];
      let current=m.values,won=false;
      for(const op of commands){
        const input=Number.isInteger(op),expected=input?forecast(m,current,op):current;
        const point=m.point(input?m.tiles[op].point:op);
        const credit=!unmet(m,expected).length;
        r=await go(point);
        won=r.levelsCompleted===l;
        const v=carrierState(m,won?r.frames[0]:r.frame),a=v?.values;
        const ids=a&&current.flatMap((x,i)=>x===a[i]?[]:[i]);
        results.push({point,op,expected,a,ids,credit,won,matches:[credit===won,
          v?same(a,expected):null,v?v.absent&&v.intact&&v.retained:null]});
        if(!v||won)break;
        current=a;
      }
      trials.push({l,start,kind,commands,results});
      if(kind==='solution'){
        const free=m.tiles.flatMap(t=>t.clauses.length?[]:[t.index]);
        contrasts.push({l,free,won,commands:commands.length,values:free.map(i=>results.at(-1).a[i])});
      }
    }
    r=await restart();
    let won=false;
    while(b.left){
      const chosen=lab.propose(b);
      assert(chosen);
      const action=chosen.command;
      lab.issue(b,{action},chosen);
      r=await go([action.data.x,action.data.y]);
      const a=board(r,b.left-1);
      won=a.o.levels_completed>b.o.levels_completed;
      const review=lab.observe(b,{action},a,won,chosen);
      path.push({l,action,won,discrepancies:review.results.filter(t=>t.matched===false)});
      if(won)break;
      b=a;
    }
    assert(won);
  }
}finally{h.close()}
save(file,{code,autonomous:false,path,trials,contrasts});
console.log(path.length,trials.length,contrasts);
for(const [kind,a] of Object.entries(Object.groupBy(trials,t=>t.kind))){
  const v=a.flatMap(t=>t.results);
  console.log(kind,a.length,v.length,v.filter(t=>!t.matches.every(Boolean)).length);
}
