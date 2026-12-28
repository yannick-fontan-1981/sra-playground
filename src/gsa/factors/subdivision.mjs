// Infer a reusable operation on a group from a successful primitive
// history. A subhistory must have the same net interface, including
// preservation of every unrelated resource. Only the group number and
// the successive roles survive. No object, address or length transfers.
import {encoded,sameSequence,indices} from './collections.mjs';

function relocation(before,after){
  const changes=before.flatMap((list,i)=>sameSequence(list,after[i])?[]:[i]);
  if(changes.length!==2)return;
  const from=changes.find(i=>before[i].length>after[i].length);
  const to=changes.find(i=>before[i].length<after[i].length);
  if(from==null||to==null)return;
  const members=before[from].slice(after[from].length);
  if(!sameSequence(before[from].slice(0,-members.length),after[from])||
     !sameSequence(before[to].concat(members),after[to]))return;
  return {from,to,members};
}
export function distill(history){
  if(history.length<3)return [];
  const root=relocation(history[0],history.at(-1));
  if(!root||root.members.length<2)return [];
  const changes=history.slice(1).map((q,i)=>relocation(history[i],q));
  if(changes.some(t=>t?.members.length!==1||!root.members.includes(t.members[0])))return [];
  const patterns=new Map();
  for(let cut=1;cut<root.members.length;cut++){
    const parts=[root.members.slice(0,cut),root.members.slice(cut)];
    const roles=[root.from,root.to],program=[];
    const name=i=>{
      if(!roles.includes(i))roles.push(i);
      return roles.indexOf(i);
    };
    let start=0;
    while(start<changes.length){
      const group=parts.findIndex(p=>p.includes(changes[start].members[0]));
      let end=start+1;
      while(end<changes.length&&parts[group].includes(changes[end].members[0]))end++;
      const t=relocation(history[start],history[end]);
      if(!t||!sameSequence(t.members,parts[group]))break;
      program.push([group,name(t.from),name(t.to)]);
      start=end;
    }
    if(start!==changes.length||!program.some(([part])=>!part)||!program.some(([part])=>part))continue;
    patterns.set(encoded(program),{arity:roles.length,program});
  }
  return [...patterns.values()];
}

function normalize(problem,keys,a,b,n){
  const {classes,inside}=problem;
  const suffix=keys.filter(i=>i!==a&&i!==b)
    .sort((i,j)=>classes[i]<classes[j]?-1:classes[i]===classes[j]?0:1);
  const roles=[a,b,...suffix];
  const key=encoded([n,inside,roles.map(i=>classes[i])]);
  return {key,roles};
}
function transport(plan,prior,roles,state,apply){
  const rename=i=>roles[prior.indexOf(i)];
  const moves=plan.moves.map(pair=>pair.map(rename));
  let next=state;
  for(const [a,b]of moves){
    next=apply(next,a,b);
    if(!next)return;
  }
  return {...plan,next,moves,roles:plan.roles?.map(rename)};
}
function* bind(count,range,prefix,classes){
  if(prefix.length===count){yield prefix;return}
  if(count>range.length||prefix.length>count)return;
  const used=new Set();
  for(const i of range)if(!prefix.includes(i)){
    if(classes&&used.has(classes[i]))continue;
    if(classes)used.add(classes[i]);
    yield*bind(count,range,prefix.concat(i),classes);
  }
}
const ends=(q,members)=>q.length>=members.length&&sameSequence(q.slice(-members.length),members);

// Solve a new request by trying cuts of both groups. Every subcall
// strictly reduces the number of members, regardless of available
// supports. Rebinding does not establish legality: replay all effects
// with the actual constraints and occupants before accepting any plan.
export function expandGroup(patterns,places,{from,to,size},apply,{budget=10000,maxSteps=2048,equivalence}={}){
  if(!Number.isSafeInteger(size)||size<1||from===to||!places[from]||places[from].length<size||!places[to])return;
  const keys=indices(places.length),memo=new Map();
  const stats={expanded:0,bindings:0,rejected:0,hits:0,renamed:0,cut:false};
  function visit(state,a,b,members){
    if(members.length>maxSteps||!ends(state[a],members))return;
    const description=equivalence?.(state,members,a);
    const {key,roles:order}=description?normalize(description,keys,a,b,members.length):
      {key:encoded([state,a,b,members.length]),roles:keys};
    if(memo.has(key)){
      stats.hits++;
      const previous=memo.get(key);
      if(!previous.plan)return;
      const candidate=transport(previous.plan,previous.order,order,state,apply);
      const effect=candidate&&relocation(state,candidate.next);
      if(effect?.from===a&&effect.to===b&&sameSequence(effect.members,members)){
        if(!sameSequence(previous.order,order))stats.renamed++;
        return candidate;
      }
    }
    if(++stats.expanded>budget){stats.cut=true;return}
    let best;
    const n=members.length;
    if(n===1){
      const next=apply(state,a,b);
      if(next)best={next,moves:[[a,b]],size:1,depth:0};
      else stats.rejected++;
    }else{
      const classes=description?.classes;
      outer:for(const [index,rule]of patterns.entries()){
        if(!Number.isSafeInteger(rule.arity)||rule.arity<2||!rule.program.length)continue;
        for(const roles of bind(rule.arity,keys,[a,b],classes))for(let cut=1;cut<n;cut++){
          if(++stats.bindings>budget){stats.cut=true;break outer}
          const parts=[members.slice(0,cut),members.slice(cut)];
          let temp=state,depth=0,completed=0;
          const moves=[];
          for(const [part,left,right]of rule.program){
            if(!parts[part]||roles[left]==null||roles[right]==null||left===right)break;
            const child=visit(temp,roles[left],roles[right],parts[part]);
            if(!child||moves.length+child.moves.length>maxSteps)break;
            completed++;moves.push(...child.moves);temp=child.next;depth=Math.max(depth,child.depth+1);
            if(best&&moves.length>=best.moves.length)break;
          }
          if(stats.cut)break outer;
          if(completed!==rule.program.length)continue;
          const changed=relocation(state,temp);
          if(!changed||changed.from!==a||changed.to!==b||!sameSequence(changed.members,members))continue;
          if(!best||moves.length<best.moves.length)best={next:temp,moves,size:n,cut,roles,index,depth};
        }
      }
    }
    if(!stats.cut)memo.set(key,{plan:best,order});
    return best;
  }
  const answer=visit(places,from,to,places[from].slice(-size));
  return {answer,stats};
}

// Find a transferable subroutine even when the complete history also
// contains unrelated work. Short witnesses are examined first. Exclude
// any segment which changes a support outside its alleged interface.
export function fragments(history,{limit=640,span=32}={}){
  const found=new Map();
  let tried=0;
  for(let width=3;width<=Math.min(span,history.length-2);width++){
    for(let a=0;a+width<history.length;a++){
      if(tried>=limit)return {tried,parts:[...found.values()],cut:true};
      tried++;
      const ref=relocation(history[a],history[a+width]);
      if(!ref||ref.members.length<2||ref.members.length>width)continue;
      for(const rule of distill(history.slice(a,a+width+1))){
        const key=encoded(rule);
        if(!found.has(key))found.set(key,{begin:a,end:a+width,rule});
      }
    }
  }
  return {tried,parts:[...found.values()],cut:history.length-2>span};
}
