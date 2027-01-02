// Transfer a classification operation to the agent's own open questions.
// A sample is a pair of pre-decision analyses made in chronological order.
// No target label or best experiment is supplied to the induction routine.
import {induceClasses,classify} from './descriptive-classes.mjs';
import {profile} from './service-properties.mjs';
import {generation} from './generation.mjs';

const key=v=>JSON.stringify(v);
const unique=v=>[...new Set(v)];
const featureNames=['redundant','majority','tolerance'];
const extent=(n,mask)=>Array.from({length:n},(_,i)=>!!(mask&(1<<i)));
const maskOf=list=>list.reduce((v,b,i)=>v|(+b<<i),0);

export function describeIssue(analysed,terms,cost,{inherited=false}={}){
  const {permission,lower,upper}=analysed.trace??{};
  if(!permission||(!lower||!upper)||[lower,upper].includes('unknown')||
    permission.length!==terms.length||terms.length<2||terms.length>12)return;
  const g=generation(cost,'characterize-disagreement');
  const dims=Object.keys(terms[0]);
  if(!g.spend('comparisons',terms.length*(dims.length*2+32)))return;
  const axes=dims.filter(k=>unique(terms.map(t=>t[k])).length>1);
  if(axes.length!==1)return;
  const axis=axes[0];
  // Normalise only the terms along the live distinction. Keep duration
  // as a feature. No global index of a solution or an action is used.
  const names=terms.map(t=>t[axis]).sort();
  if(unique(names).length!==terms.length)return;
  const permutation=terms.map(t=>names.indexOf(t[axis]));
  const vote=names.map((_,i)=>permission[permutation.indexOf(i)]);
  if(vote.every(v=>v===vote[0]))return;
  const profiles=terms.map(t=>profile('maintain',t,{inherited}));
  const clocks=unique(profiles.map(p=>p.precise.find(v=>v.axis==='interval')?.condition));
  if(clocks.length!==1||!clocks[0])return;
  const fields={redundant:Number(lower==='yes'),
    majority:Number(2*vote.filter(Boolean).length>vote.length),
    tolerance:Number(clocks[0]==='bounded-gap')};
  const fixed=Object.fromEntries(dims.filter(k=>k!==axis&&k!=='interval').sort().map(k=>[k,terms[0][k]]));
  return {axis,names,fixed,permutation,fields,material:lower!==upper,mask:maskOf(vote),work:g.stats};
}

function agrees(p,q){
  return p&&q&&p.axis===q.axis&&key(p.names)===key(q.names)&&key(p.fixed)===key(q.fixed);
}
function sample(a,b){
  return {fields:a.fields,material:Number(b.material),mask:b.material?b.mask:null};
}
const allowed=k=>featureNames.includes(k);
const natural=n=>Number.isSafeInteger(n)&&n>=0;
const binary=x=>x===1||x===0;
const exact=(v,...keys)=>v!=null&&typeof v==='object'&&
  Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k));
function validRule(m,limit){
  const label=x=>natural(x)&&x<limit;
  const atom=a=>Array.isArray(a)&&a.length===1&&allowed(a[0]);
  const split=t=>atom(t?.left)&&(t.op==='same'?
    exact(t,'left','op','right')&&atom(t.right):
    exact(t,'left','op','value')&&['above','equal'].includes(t.op)&&binary(t.value));
  function legal(t){
    if(!t||!natural(t.price)||t.price!==m.price)return false;
    if(t.law==='partition')return exact(t,'law','price','left','table')&&atom(t.left)&&
      Array.isArray(t.table)&&t.table.length===2&&t.table.every(v=>
        Array.isArray(v)&&v.length===2&&binary(v[0])&&label(v[1]))&&
      t.table[0][0]!==t.table[1][0]&&t.table[0][1]!==t.table[1][1];
    return t.law==='predicate'&&exact(t,'law','price','labels','conditions')&&
      Array.isArray(t.labels)&&t.labels.length===2&&t.labels.every(label)&&t.labels[0]!==t.labels[1]&&
      Array.isArray(t.conditions)&&t.conditions.length>0&&t.conditions.length<=2&&t.conditions.every(split);
  }
  return Array.isArray(m?.support)&&m.support.length>0&&m.support.length<=32&&m.support.every(legal);
}

// The histogram stays in the learning run. Only the induced predicates
// and their applicability conditions can be exported for the next run.
export function laboratory(){
  const observations=new Map();
  let family,version=0;
  function observe(a,b,cost){
    if(a?.material!==false||!agrees(a,b)||family&&!agrees(a,family))return;
    const g=generation(cost,'observe-demands');
    if(!g.spend('links',a.names.length+b.names.length+4))return;
    family??=structuredClone({axis:a.axis,names:a.names,fixed:a.fixed});
    const item=sample(a,b),id=key(item);
    const row=observations.get(id)??{item,count:0};
    row.count++;version++;
    observations.set(id,row);
    const all=[...observations.values()].map(t=>t.item);
    if(!g.spend('comparisons',all.length*featureNames.length*2))return;
    // A disagreement on the same pre-decision premises is local counter-
    // evidence. Keep the exception visible, without a desired resolution.
    const groups=Map.groupBy(all,t=>key(t.fields));
    const blocked=[...groups.values()].filter(v=>v.length>1).map(v=>v[0].fields);
    const list=[...groups.values()].filter(v=>v.length===1).map(v=>v[0]);
    const relevant=list.filter(v=>v.material);
    // One predicate decides whether an unresolved difference matters
    // tomorrow. A second predicts which rivals might disagree then.
    const need=induceClasses(list.map(t=>({fields:t.fields,label:t.material})),g);
    const effect=induceClasses(relevant.map(t=>({fields:t.fields,label:t.mask})),g);
    const clean=m=>({support:m.support,price:m.price});
    const rule=need&&effect&&validRule(need,2)&&validRule(effect,2**a.names.length)&&!g.stats.cuts.length?
      {...family,version,blocked,need:clean(need),effect:clean(effect)}:null;
    return {distinct:observations.size,received:version,rule,work:g.stats};
  }
  return {observe};
}

export function foresee(rule,context,cost){
  if(!agrees(rule,context)||!exact(rule,'axis','names','fixed','version','blocked','need','effect')||
     !natural(rule.version)||!rule.version||!exact(rule.need,'support','price')||
     !exact(rule.effect,'support','price')||!validRule(rule.need,2)||
     !validRule(rule.effect,2**context.names.length))return;
  const g=generation(cost,'forecast-needed-comparison');
  if(!Array.isArray(rule.blocked)||rule.blocked.length>32||
    !g.spend('comparisons',rule.blocked.length*featureNames.length))return;
  if(!rule.blocked.every(v=>exact(v,...featureNames)&&featureNames.every(k=>binary(v[k]))))return;
  if(rule.blocked.some(v=>featureNames.every(k=>v[k]===context.fields[k])))
    return {useful:false,reason:'contradicted-context',work:g.stats};
  const size=rule.need.support.length+rule.effect.support.length;
  if(!g.spend('inspected',size*5+context.names.length,size))return;
  const need=classify(rule.need,context.fields,g);
  if(!need)return;
  if(!need.label)return {useful:false,need,work:g.stats};
  const effect=classify(rule.effect,context.fields,g);
  if(!effect||!effect.label||effect.label===2**context.names.length-1)return;
  const cut=extent(context.names.length,effect.label);
  return {useful:true,need,effect,wanted:context.permutation.map(i=>cut[i]),work:g.stats};
}
