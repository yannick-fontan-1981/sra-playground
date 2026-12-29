import {scripts,attention} from './notation.mjs';
import {inferWord} from './equations.mjs';
import {complete} from './synthesis.mjs';
import {separateCosts} from './table-trials.mjs';
import {unit} from './scene.mjs';
import {record,orbit,change,same,adjustments} from './operators.mjs';
import {visits} from './cyclic-controls.mjs';
const symbol=(data,word,letter)=>data.words[word].members.map(t=>t[letter]);
const equivalent=(a,b)=>a.word===b.word&&same(a.affected,b.affected);
const actions=(axis,menu)=>menu.filter(i=>unit[i]?.[axis]);

function location(data,focus){
  if(data.question.includes(focus.word)){
    if(focus.affected.length!==1)return;
    return data.words[focus.word].members.map((m,i)=>({word:focus.word,affected:[i],box:m.box}));
  }
  return data.links.flatMap(([a,b])=>[a,b].map(i=>{
    const w=data.words[i];
    return {word:i,affected:w.members.map((_,j)=>j),box:w.bbox};
  }));
}
function walk(locations,focus,goals,axis,menu,memory,optimize=false){
  const routes=[];
  const sorted=(dir,across)=>locations.slice().sort((a,b)=>{
    const center=(z,i)=>z.box[i]+z.box[i+2];
    const diff=i=>center(a,i)-center(b,i);
    return across*diff(1-axis)||dir*diff(axis);
  });
  function prediction(order,t,d){
    const j=order.findIndex(k=>equivalent(k,t));
    return order[(j+unit[d][axis]+order.length)%order.length];
  }
  for(const dir of [1,-1])for(const across of [1,-1]){
    const order=sorted(dir,across);
    if(memory.nav.some(({a,b,d})=>!equivalent(prediction(order,a,d),b)))continue;
    if(optimize){
      const index=h=>order.findIndex(t=>equivalent(t,h));
      const best=visits(order.length,index(focus),goals.map(index),{
        plus:menu.some(d=>unit[d][axis]===1)?1:Infinity,
        minus:menu.some(d=>unit[d][axis]===-1)?1:Infinity
      });
      if(!best)continue;
      const path=[];
      let x=focus,first;
      for(const {sign,length}of best.parts){
        const d=menu.find(v=>unit[v][axis]===sign);
        first??=d;
        for(let i=0;i<length;i++){x=prediction(order,x,d);path.push(x)}
      }
      routes.push({d:first,path,next:path[0],tour:best});
      continue;
    }
    for(const d of menu){
      let x=focus;
      const path=[];
      for(let i=0;i<order.length-1;i++){
        x=prediction(order,x,d);path.push(x);
        if(goals.some(g=>equivalent(g,x)))break;
      }
      routes.push({d,path,next:path[0]});
    }
  }
  if(!routes.length)return;
  routes.sort((a,b)=>a.path.length-b.path.length);
  return routes[0];
}
export function alphabet(state,kind){
  if(!state.operators.has(kind))state.operators.set(kind,new Map());
  return state.operators.get(kind);
}
export function tablet(){
  return {operators:new Map()};
}
export function focusHistory(){
  return {nav:[],negative:new Set()};
}
function objective(z,f,locations,options,state,controls){
  const get=(row,letter)=>symbol(z,row,letter);
  const [i,j]=z.question;
  const slots=locations.map(g=>g.word);
  const q=z.question.includes(f.word);
  // Prefer the least lossy description that covers the question.
  const allowed=options.literalOnly?['literal']:['literal','orbit','unoriented'];
  if(q){
    for(const letter of allowed){
      const proof=inferWord(z,letter,f.word===j?i:j,f.word,options);
      if(!proof)continue;
      const targets=z.words.map((w,k)=>k===f.word?proof.desired:get(k,letter));
      return {letter,targets,proof,visits:proof.visits};
    }
    return;
  }
  if(options.noSynthesis)return;
  const data=z.words.flatMap(w=>w.members);
  const compressed=by=>new Set(data.map(x=>x[by])).size;
  const letter=state.letter??allowed.find(k=>compressed(k)<compressed('literal'))??'literal';
  const domains=[],unknown=[];
  for(const [index,w]of z.words.entries()){
    const vals=get(index,letter);
    if(!slots.includes(index)){domains.push([{word:vals,cost:0}]);continue}
    const space=orbit(alphabet(state,w.kind),controls,vals,options);
    if(!space)return;
    domains.push(space.active);
    if(space.open.length)unknown.push(index);
  }
  const answer=complete(z,domains,options);
  if(!answer){
    if(unknown.length)return {letter,unknown};
    return;
  }
  return {letter,proof:answer,visits:answer.visits,targets:answer.assignments.map(t=>t.word)};
}
export function viewpoint(s){
  const candidates=scripts(s).flatMap(z=>{
    const focus=attention(s,z);
    if(focus)return [{z,focus}];
    return [];
  });
  if(candidates.length===1)return candidates[0];
}
const read=(z,g,letter)=>g.affected.map(i=>z.words[g.word].members[i][letter]);
export function intent(s,menu,state,memory,options={}){
  const scene=viewpoint(s);
  if(!scene)return;
  const {z,focus:f}=scene;
  const controls=actions(1-z.axis,menu),movement=actions(z.axis,menu);
  if(!controls.length||!movement.length)return;
  const locations=location(z,f);
  if(memory.halted)return;
  if(!locations?.some(t=>equivalent(t,f)))return;
  const fees=new Map();
  const price=options.calendarTests?assignments=>{
    const required=locations.filter(t=>assignments[t.word].cost);
    const key=required.map(t=>t.word).join();
    if(!fees.has(key)){
      const route=walk(locations,f,required,z.axis,movement,memory,true);
      fees.set(key,route?.path.length??Infinity);
    }
    return fees.get(key);
  }:undefined;
  const task=objective(z,f,locations,{...options,price,excluded:memory.negative},state,controls);
  if(!task)return;
  const {letter,targets,unknown}=task;
  const desired=t=>t.affected.map(i=>targets[t.word][i]);
  const current=t=>read(z,t,letter);
  const goals=targets?locations.filter(g=>!same(current(g),desired(g))):locations.filter(g=>unknown.includes(g.word));
  if(!goals.length)return;
  const result={f,z,task,before:current(f),goals,kind:z.words[f.word].kind};
  if(goals.some(t=>equivalent(t,f))){
    const space=orbit(alphabet(state,result.kind),controls,result.before,options);
    if(!space)return;
    const wanted=targets&&desired(f),step=change(space,wanted);
    if(!step)return;
    if(options.calendarTests)result.periods=adjustments(alphabet(state,result.kind),controls,result.before,wanted);
    if(options.tableTrials&&task.proof?.study&&result.periods?.length){
      task.proof.study.controls=result.periods.map(t=>t.stop>=t.transient?
        separateCosts([t],t.stop+t.period,t.samples.length):undefined);
    }
    return {...result,d:step.d,edit:step,wanted,done:!!(goals.length===1&&step.word&&wanted&&same(step.word,wanted))};
  }
  const shift=walk(locations,f,goals,z.axis,movement,memory,options.calendarTests&&!!targets);
  if(shift)return {...result,d:shift.d,shift};
}
function sameLayout(a,b){
  return b&&a.axis===b.axis&&a.words.length===b.words.length&&
    a.words.every((w,i)=>w.kind===b.words[i].kind&&same(w.bbox,b.words[i].bbox)&&w.members.length===b.words[i].members.length);
}
export function resolve(state,memory,item,n,credit,ref){
  const {f,d,z,kind,before,edit,task:{letter}}=item;
  if(credit){state.letter=letter;return {credited:true,anticipated:item.done===true}}
  const after=viewpoint(n);
  if(!after||!sameLayout(z,after.z))return {layout:false};
  const changed=z.words.flatMap((w,i)=>w.members.flatMap((m,j)=>
    m[letter]===after.z.words[i].members[j][letter]?[]:[{word:i,j}]));
  const done=changed.length===f.affected.length&&changed.every(t=>t.word===f.word&&f.affected.includes(t.j));
  if(item.done&&item.task.targets)memory.negative.add(JSON.stringify(item.task.targets));
  if(done&&equivalent(f,after.focus)){
    const values=read(after.z,f,letter);
    record(alphabet(state,kind),d,before,values,ref);
    return {modified:true,scope:changed,assumed:edit?.assumed,matched:edit?.word?same(edit.word,values):undefined};
  }
  if(!changed.length&&!equivalent(f,after.focus)){
    if(unit[d]?.[z.axis])memory.nav.push({a:f,b:after.focus,d});
    return {moved:true,matched:item.shift&&equivalent(item.shift.next,after.focus)};
  }
  if(!item.donated)memory.halted=true;
  return {refuted:true};
}
