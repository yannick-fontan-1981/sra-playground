// A selection can be provisional. Distinguish replacement, release
// and an actual change in the available material. Positions should be
// rebound to the current row when testing these hypotheses.
import {sameEncoding as same} from './collections.mjs';
import {predictBalance,applyRule,empty} from './material-flow.mjs';
import {editTrial} from './exclusions.mjs';

export function reserve(state,request,{replace=true,release=true}={}){
  const counts=new Map(state.stock);
  const old=state.hand;
  if(old!=null){
    if(old===request?!release:!replace)return;
    counts.set(old,counts.get(old)+1);
  }
  const hand=old===request?null:request;
  if(hand!=null){
    if(!(counts.get(hand)>0))return;
    counts.set(hand,counts.get(hand)-1);
  }
  return {...state,stock:[...counts],hand};
}
const complete=s=>empty(s)&&s.given.every(Boolean);
export function selectionTest(scene,path){
  const {state:s,action:a,expected:x}=path[0];
  if(a.op!=='take'||s.hand!=null)return;
  const repeated=reserve(x,a.c);
  const rivals=[];
  for(const [c,n]of s.stock){
    if(n<=0||c===a.c)continue;
    const first=reserve(s,c);
    const second=reserve(first,a.c);
    if(!second)continue;
    const difference=!same(first,x);
    const rejoined=same(second,x);
    rivals.push({c,difference,rejoined,first});
  }
  const first=rivals.find(t=>t.rejoined&&t.difference);
  const actions=path.map(t=>t.action);
  const edits=[{name:'without',actions:actions.slice(1)}];
  if(first)edits.push({name:'replace',actions:[{op:'take',c:first.c},...actions]});
  const trials=editTrial({initial:s,advance:(q,c)=>c.op==='take'?reserve(q,c.c):predictBalance(scene,q,c),
    observe:end=>({complete:complete(end),balance:end.stock,committed:end.given})},actions,edits);
  return {available:rivals.length,...first&&{alternate:first},returns:same(repeated,s),trials};
}

// Remove a whole transformation, including the operations required to
// load it. Otherwise a remaining occupied slot could explain a failure
// independently of whether the removed output is needed.
export function allocationTests(scene,path){
  const initial=path[0].state;
  if(!empty(initial))return;
  const events=path.flatMap(({action:a},at)=>a.op==='operate'?
    [{at,rule:a.rule,...scene.rules[a.rule]}]:a.op==='deliver'?
      [{at,destination:a.i,from:[a.c],to:[]}]:[]);
  const cuts=[];
  for(const omit of events)if(omit.rule!=null){
    let stock=new Map(initial.stock),missing,failedAt;
    for(const event of events){
      if(event===omit)continue;
      const t=applyRule(stock,event);
      if(!t){
        const need=new Map();
        for(const v of event.from)need.set(v,(need.get(v)??0)+1);
        missing=[...need].filter(([key,n])=>(stock.get(key)??0)<n);
        failedAt=event.at;
        break;
      }
      stock=t;
    }
    cuts.push({at:omit.at,rule:omit.rule,from:omit.from,to:omit.to,failedAt,missing,covered:!missing,
      residual:[...stock]});
  }
  return cuts;
}
