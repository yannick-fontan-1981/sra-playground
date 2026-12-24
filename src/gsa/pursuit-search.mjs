// Counterfactual pursuit. Walking, pushing and carrying are separate
// assumptions. Reactions are evaluated on the resulting free space.
const byValue=(a,b)=>a-b;
const clockwise=[1,4,2,3];
export function motionFamilies(){
  const groups=[];
  for(const distance of ['metric','dist'])for(const turn of [1,-1])for(let i=0;i<4;i++){
    const order=clockwise.map((_,j)=>clockwise[(i+turn*j+4)%4]);
    groups.push({distance,order});
  }
  return [...groups,{distance:'still',order:clockwise}];
}
const touches=(m,s)=>m.adj[s.p].filter(p=>s.blocks.includes(p));
export function loadMotion(m,s,d,access,order){
  if(d===5){
    if(access<2)return;
    if(s.grip>=0)return {...s,grip:-1};
    const grip=order.map(h=>m.adj[s.p][h]).find(q=>s.blocks.includes(q));
    if(grip!=null)return {...s,grip};
    return;
  }
  const p=m.adj[s.p][d];
  if(p<0)return;
  let grip=s.grip,blocks=s.blocks;
  const attached=s.grip>=0;
  const source=attached?s.grip:p;
  if(attached||s.blocks.includes(source)){
    if(!access||p!==source&&blocks.includes(p))return;
    const q=m.adj[source][d];
    if(q<0||s.blocks.includes(q)||s.prey.some(t=>t.p===q))return;
    blocks=blocks.map(t=>t===source?q:t).sort(byValue);
    if(attached)grip=q;
  }
  return {p,blocks,prey:s.prey,grip};
}
export function escapes(m,s,t,family,occupied){
  if(family.distance==='still')return [];
  const dist=m[family.distance][s.p];
  const best=dist[t.p],options=[];
  for(const h of family.order){
    const q=m.adj[t.p][h];
    if(q>=0&&dist[q]>best&&!s.blocks.includes(q)&&!occupied.has(q))options.push(q);
  }
  return options;
}
export function responses(m,s,move,family){
  if(!move||move.p===s.p&&s.grip===move.grip)return move??s;
  const bodies=new Set(s.prey.map(t=>t.p)),prey=[];
  for(const t of s.prey){
    bodies.delete(t.p);
    if(t.p===move.p){
      if(!m.leaps.has(t.ink)||move.blocks.includes(s.p))continue;
      // A survivor can pass through the vacated site. Reoccupying it
      // changes the outcome even though the final contact is identical.
      const delta=s.p-move.p,q=s.p+delta;
      const p=m.center[q]&&!move.blocks.includes(q)&&!bodies.has(q)?q:s.p;
      bodies.add(p);prey.push({p,ink:t.ink});
      continue;
    }
    const p=escapes(m,move,t,family,bodies)[0]??t.p;
    bodies.add(p);
    prey.push({...t,p});
  }
  return {...move,prey:prey.sort((a,b)=>a.p-b.p)};
}
export function nextPursuit(m,s,d,access=2,family=m.reaction){
  const move=loadMotion(m,s,d,access,m.gripOrder);
  return move&&responses(m,s,move,family);
}
export const pursuitKey=s=>[s.p,s.grip,...s.blocks,-1,...s.prey.flatMap(t=>[t.p,t.ink])].join();
export const margins=(m,s)=>s.prey.map(t=>{
  const possible=escapes(m,s,t,m.reaction,new Set(s.prey.map(t=>t.p)));
  return {at:t.p,distance:m.metric[s.p][t.p],choices:possible};
});

function estimate(m,s){
  if(!s.prey.length)return 0;
  let best=Infinity;
  for(const {p} of s.prey){
    let other=0;
    for(const t of s.prey)if(t.p!==p)other=Math.max(other,m.dist[p][t.p]);
    best=Math.min(best,m.dist[s.p][p]+other);
  }
  return best;
}
export function intercept(m,start,budget,access,limit){
  const opened=new Map(),buckets=[];
  let low=0,waiting=0,expanded=0;
  function add(s,path){
    const key=pursuitKey(s);
    if(opened.get(key)<=path.length)return;
    const score=estimate(m,s);
    if(path.length>budget||!Number.isFinite(score))return;
    const priority=path.length+score;
    (buckets[priority]??=[]).push({s,path,key});
    waiting++;low=Math.min(low,priority);opened.set(key,path.length);
  }
  add(start,'');
  while(waiting&&expanded<limit){
    while(!buckets[low]?.length)low++;
    const {s,path,key}=buckets[low].pop();
    waiting--;
    if(!s.prey.length)return {expanded,access,steps:[...path].map(Number)};
    if(path.length===budget||opened.get(key)<path.length)continue;
    expanded++;
    for(const d of [1,2,3,4,5]){
      if(!path.length&&m.excluded.has(key+'/'+d))continue;
      if(d===5&&(access<2||path.endsWith('5')||s.grip===-1&&!touches(m,s).length))continue;
      const v=nextPursuit(m,s,d,access);
      if(v)add(v,path+d);
    }
  }
  return {expanded,access,exhausted:waiting===0};
}
export function compareRoutes(m,s,budget){
  const plans=[];
  for(const access of [0,1,2]){
    const res=intercept(m,s,budget,access,access===2?35000:14000);
    plans.push(res);
    if(res.steps&&access===0)break;
    if(res.steps&&access===1&&res.steps.length<=budget-2&&!m.testCarry)break;
  }
  const workable=plans.filter(t=>t.steps?.length);
  const best=workable.sort((a,b)=>a.steps.length-b.steps.length||a.access-b.access)[0];
  if(best)return {...best,options:plans.map(t=>({access:t.access,expanded:t.expanded,
    length:t.steps?.length??null,exhausted:!!t.exhausted}))};
}
