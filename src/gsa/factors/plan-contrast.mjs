// Inherit a typed role and revise its binding. Forecast equality and
// decision equality are different equivalences. A second name for the
// same policy and the same visible futures cannot create an extra vote.
import {coherenceLinks} from './coherence-links.mjs';
import {dictionaries} from './permutation.mjs';
import {encoded} from './collections.mjs';
import {verify} from './inquiry-methods.mjs';

const known=x=>verify({predicted:x,observed:x})===true;
const slot=x=>known(x)?encoded(x):null;
export function family(path,bindings){
  if(!Array.isArray(path)||path.length<5||!Object.hasOwn(coherenceLinks,path[0])||
     !coherenceLinks[path[0]].includes(path[1])||!path.every(x=>typeof x==='string'&&x))
    throw Error('An explanatory family needs a compatible coherence, relation, role and operation');
  return Object.freeze({path:Object.freeze([...path]),bindings:Object.freeze({...bindings})});
}
export function specialize(parent,patch){
  const delta={};
  for(const [k,v]of Object.entries(patch)){
    if(!Object.hasOwn(parent.bindings,k)||!known(v))throw Error('Unbound role');
    if(verify({predicted:parent.bindings[k],observed:v})!==true)delta[k]=v;
  }
  return Object.freeze({parent,delta:Object.freeze(delta),bindings:Object.freeze({...parent.bindings,...delta})});
}
// For a bijection, replacing an argument generally requires changing
// another one as well. Enumerate the legal *joint* edits, including the
// unmodified parent. A truncated prefix cannot establish agreement.
export function reassign(parent,slots,roles,{permits=()=>true,limit=128}={}){
  if(!slots.length||slots.length>roles.length||new Set(slots).size!==slots.length||
    new Set(roles.map(slot)).size!==roles.length||roles.some(x=>!known(x))||
    slots.some(k=>!Object.hasOwn(parent.bindings,k)))throw Error('Bad role correspondence');
  const matrix=slots.map(k=>roles.map(r=>!!permits(k,r)));
  const {answers,truncated}=dictionaries(matrix,{limit});
  if(truncated)return {truncated,children:[]};
  const children=answers.map(indices=>specialize(parent,
    Object.fromEntries(indices.map((j,i)=>[slots[i],roles[j]]))));
  children.sort((a,b)=>Object.keys(a.delta).length-Object.keys(b.delta).length);
  return {truncated:false,children};
}

// The record is an explicit local context. The caller may roll back a
// questionable observation without erasing an ancestor or a sibling.
// A prediction can be unevaluable (occlusion, blocked motion, missing
// channel). Unknown never supplies either a contradiction or a vote.
export function contrastPlans({children,record=[],choices,recommend,forecast,read=(_,row)=>row.observed}){
  const groups=new Map(),rejected=[];
  for(const child of children){
    const positive=[],absent=[],against=[];
    for(let i=0;i<record.length;i++){
      const row=record[i],observed=read(child,row);
      const predicted=forecast(child,row.input,row.context);
      const agreement=verify({predicted,observed});
      if(agreement==null)absent.push(i);
      else if(agreement)positive.push(i);
      else against.push(i);
    }
    if(against.length){rejected.push({child,against,positive});continue}
    const plan=recommend(child);
    const replies=choices.map(q=>forecast(child,q.input,q.context));
    const key=encoded([slot(plan),replies.map(slot)]);
    if(!groups.has(key))groups.set(key,{plan,replies,members:[]});
    groups.get(key).members.push({child,positive,absent});
  }
  const worlds=[...groups.values()];
  const decisions=new Map();
  for(const {plan}of worlds){
    const id=slot(plan);
    if(!decisions.has(id))decisions.set(id,plan);
  }
  const unanimous=decisions.size===1&&!decisions.has(null);
  return {worlds,rejected,decisions,choices,unanimous,agreed:unanimous?worlds[0].plan:undefined};
}

const pairs=n=>n*(n-1)/2;
function conflicts(groups){
  let n=0,same=0;
  for(const m of groups.values()){n+=m;same+=pairs(m)}
  return pairs(n)-same;
}
const increment=(a,k)=>a.set(k,(a.get(k)??0)+1);

// Count only cross-plan pairs that would give two different *readable*
// outcomes. A question that identifies the author or internal mechanism
// but leaves the decision unchanged is worthless here. Cost includes a
// paid return and any preparatory prefix. Unknown cannot improve a bound.
export function experiment(space,{remaining=Infinity,reserve=0}={}){
  const {choices,worlds,unanimous}=space;
  if(unanimous||worlds.length<2)return;
  if(!Number.isFinite(reserve)||reserve<0||!(remaining>=0))throw Error('Bad intervention budget');
  let best;
  const plans=worlds.map(w=>slot(w.plan));
  const all=new Map();
  for(const id of plans)if(id!==null)increment(all,id);
  const total=conflicts(all);
  if(!total)return;
  for(const [j,q]of choices.entries()){
    const length=q.cost??1,restore=q.restore??0,loss=q.risk??0;
    if(!Number.isSafeInteger(length)||length<1||!Number.isSafeInteger(restore)||restore<0||
       !Number.isFinite(loss)||loss<0||q.available===false||length+restore+reserve>remaining)continue;
    const bins=new Map(),knownPlans=new Map(),unknown=new Map();
    for(const [i,w]of worlds.entries()){
      const id=plans[i],v=slot(w.replies[j]);
      if(id===null)continue;
      if(v===null){increment(unknown,id);continue}
      if(!bins.has(v))bins.set(v,new Map());
      increment(bins.get(v),id);
      increment(knownPlans,id);
    }
    let separated=conflicts(knownPlans),worst=0;
    for(const bucket of bins.values()){
      separated-=conflicts(bucket);
      const possible=new Map(bucket);
      for(const [id,n]of unknown)possible.set(id,(possible.get(id)??0)+n);
      worst=Math.max(worst,conflicts(possible));
    }
    if(!separated)continue;
    const value=separated/(length+restore+loss);
    if(!best||value>best.value||value===best.value&&worst<best.worst)
      best={choice:q,index:j,separated,total,worst,value,cost:length+restore,outcomes:bins.size};
  }
  return best;
}
