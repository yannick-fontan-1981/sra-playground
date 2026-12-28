// A question about the opportunity cost of continuing. The current
// operation may lead to a later junction, or close an opening which
// was available only here. No assumption that a link is reversible.
import {follow} from './directed-access.mjs';
import {unit,move,key,taxicab} from './scene.mjs';
import {motionModels} from './supports.mjs';
import {outcome,receivers,approach} from './motion-order.mjs';
import {encode} from './induction.mjs';

export function survey(start,operators,limit,{step,side,read}){
  const opportunities=new Map();
  for(const first of operators){
    const lateral=operators.filter(d=>side(first,d));
    const openings=x=>lateral.filter(d=>step(x,d)!=null);
    const before=openings(start);
    const path=[];
    follow(start,first,limit,step,undefined,(x,_,cost)=>{
      const available=openings(x);
      path.push({x,cost,available,closed:before.filter(t=>!available.includes(t)),
        opened:available.filter(t=>!before.includes(t)),value:read(x,cost,first)});
    });
    if(path.length)opportunities.set(first,{before,path});
  }
  return opportunities;
}
export const predicates=[
  'continues','reverses','repeats','unseen','partial','several','clear',
  'brief','long','longest','endsBlind','losesTurn','gainsTurn','futureFork','lastTurn',
  'encounter','eventually','approach','identical','rare','adjacent','aligned','hit',
  'newAxis','different','approachGroup','productive','approachForm','crossing','futureArrival'
];
const opposite=(d,t)=>move(t)&&unit[d].every((x,j)=>x===-unit[t][j]);
const lateral=(d,t)=>move(t)&&unit[d][0]*unit[t][0]+unit[d][1]*unit[t][1]===0;
const moved=(p,q)=>q&&q.some((t,i)=>taxicab(p[i],t));
export function openings(e,s,bodies,predictions,history=[],options={}){
  if(!bodies.length)return;
  const menu=[...predictions.keys()].filter(move);
  if(menu.filter(d=>predictions.get(d)).length<2)return;
  const [,model]=motionModels(e,s,bodies,options);
  const p=bodies.map(t=>t.t.p);
  const start={state:p};
  const edges=receivers(e,s,bodies);
  const last=history.at(-1);
  const snapshot=(v,d)=>outcome(e,edges,bodies,d,{next:v.state,uncertain:v.uncertain},last).extra;
  const decode=a=>Object.fromEntries(approach.map((k,i)=>[k,a[i]]));
  const base=decode(snapshot(start,menu[0])[0]);
  const near=(x,k)=>x[k]!=null&&base[k]!=null&&x[k]>base[k];
  const travel=survey(start,menu,8,{
    side:lateral,
    step:(v,d)=>{
      const trial=model.project(v.state,d);
      if(moved(v.state,trial?.state))return trial;
    },
    read:(v,_,d)=>{
      const a=decode(snapshot(v,d)[0]);
      return {a,arrival:a.any===0||v.uncertain};
    }
  });
  const size=Math.max(0,...[...travel.values()].map(v=>v.path.length));
  const table=new Map();
  for(const [d,{path,before}]of travel){
    if(!predictions.get(d))continue;
    const head=path[0],end=path.at(-1),v=head.x;
    const a=head.value.a,actual=v.state.filter((q,i)=>taxicab(q,p[i]));
    const future=path.slice(1);
    const facts={continues:last===d,reverses:opposite(d,last),repeats:history.length>1&&last===history.at(-2),
      unseen:actual.every(t=>!e.visited.get(key(t))),partial:actual.length!==p.length,several:p.length>1,
      clear:!v.uncertain,brief:path.length===1,long:path.length>2,longest:path.length===size,
      endsBlind:!end.available.length,losesTurn:!!head.closed.length,gainsTurn:!!head.opened.length,
      futureFork:future.some(t=>t.available.length>1),
      lastTurn:before.length&&before.every(turn=>path.every(t=>!t.available.includes(turn))),
      encounter:head.value.arrival,eventually:path.some(t=>t.value.arrival),
      approach:near(a,'any'),identical:near(a,'match'),rare:near(a,'rare'),adjacent:near(a,'any')&&a.any>=-2,
      aligned:a.aligned===0,hit:a.any===0,newAxis:near(a,'aligned'),different:near(a,'different'),
      approachGroup:near(a,'group'),productive:near(a,'novel'),approachForm:near(a,'form'),
      crossing:future.some(t=>t.opened.length&&t.value.arrival),
      futureArrival:future.some(t=>t.value.a.any===0)};
    table.set(d,{mask:encode(facts,predicates),length:path.length,
      opens:head.opened,closes:head.closed,
      encounter:path.find(t=>t.value.arrival)?.cost});
  }
  return table;
}

export function menuTerms(terms,options){
  return terms.map((row,i)=>row.map((t,j)=>!t?null:
    [[...t[0],options[i].mask],[...t[1],options[j].mask]]));
}
