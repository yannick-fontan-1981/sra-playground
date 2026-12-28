// Counts compose over occurrences, maximal runs and equivalence
// classes. This preserves the distinction between a repeated object,
// an adjacent repetition and several separated encounters.
import {distinct} from './collections.mjs';

export function grouping(xs){
  const classes=new Map(),starts=new Map(),blocks=[];
  for(const [i,k] of xs.entries()){
    classes.set(k,1+(classes.get(k)??0));
    if(!i||k!==xs[i-1]){
      blocks.push(1);
      starts.set(k,1+(starts.get(k)??0));
    }else blocks[blocks.length-1]++;
  }
  return {occurrences:[...classes.values()],intervals:blocks,returns:[...starts.values()]};
}
export function multiplicity(row,term){
  const {group,level,mode}=term;
  const amounts=row[group];
  if(!amounts)return;
  if(mode==='minimum')return amounts.length?Math.min(...amounts):0;
  if(mode==='maximum')return amounts.length?Math.max(...amounts):0;
  if(mode==='variety')return distinct(amounts).length;
  if(mode==='odd')return amounts.filter(n=>n%2).length;
  return amounts.filter(n=>mode==='exact'?n===level:n>=level).length;
}
export function descriptors(field,profiles,ordered){
  const terms=[];
  for(const group of ordered?['occurrences','intervals','returns']:['occurrences']){
    const add=(mode,level)=>terms.push({field,op:'multiplicity',group,mode,...level!=null&&{level}});
    for(const mode of ['minimum','maximum','variety','odd'])add(mode);
    const observed=distinct(profiles.flatMap(p=>p[group])).sort((a,b)=>a-b);
    for(const n of observed.slice(0,6)){
      add('exact',n);if(n>1)add('atLeast',n);
    }
  }
  return terms;
}
// Hold all non-target facts fixed. Comparing just the positive and
// the mixed states confuses conjunction with sameness.
export function jointLoss(read,n,limit=64){
  if(n<2||n+2>limit)return;
  const value=missing=>read(Array.from({length:n},(_,i)=>!missing.includes(i)));
  const baseline=value([]),single=Array.from({length:n},(_,i)=>value([i]));
  const joint=value(single.map((_,i)=>i));
  if([baseline,joint,...single].some(x=>x==null))return {open:true};
  return {baseline,single,joint,separate:single.every(v=>v!==baseline),restored:baseline===joint};
}

export function duplication(xs,index,n=1){
  if(index<0||index>=xs.length||!Number.isSafeInteger(n)||n<1)return;
  return [...xs.slice(0,index+1),...Array(n).fill(xs[index]),...xs.slice(index+1)];
}

// Find the smallest perturbation separating equally supported laws.
// A counterfactual here is an inquiry, never an added training label.
export function witness(programs,fields,apply,limit=96){
  if(!programs.length)return;
  const active=programs.slice(0,12);
  const responses=x=>active.map(t=>apply(t,x));
  const origin=responses(fields);
  let tried=0;
  for(const [field,xs] of Object.entries(fields)){
    if(!xs.length)continue;
    const reduced=xs.filter((v,i)=>!i||v!==xs[i-1]);
    for(let i=-1;i<xs.length;i++){
      if(i<0&&reduced.length===xs.length)continue;
      if(++tried>limit)return {cut:true};
      const next=i<0?reduced:duplication(xs,i);
      const labels=responses({...fields,[field]:next});
      if(labels.some((v,j)=>v!=null&&origin[j]!=null&&v!==origin[j])||
         distinct(labels.filter(v=>v!=null)).length>1)
        return {field,index:i,change:i<0?'compress':'repeat',origin,labels,
          disagreement:distinct(labels.filter(v=>v!=null)).length>1};
    }
  }
}

// A symmetric rule over a small set of predicates need not be a
// conjunction or a disjunction. Require a positive and negative witness
// somewhere and reject unseen counts when no two laws agree.
export function combineCounts(tests,target,labels,n,limit=1024){
  const all=(1n<<BigInt(n))-1n;
  const groups=new Map();
  for(const t of tests){
    if(!groups.has(t.bits))groups.set(t.bits,[]);
    groups.get(t.bits).push(t);
  }
  const terms=[...groups.values()].slice(0,24);
  const answers=[];
  let checked=0;
  for(let i=0;i<terms.length;i++)for(let j=i+1;j<terms.length;j++)for(let k=j+1;k<terms.length;k++){
    if(++checked>limit)return answers;
    const subset=[terms[i],terms[j],terms[k]];
    const [a,b,c]=subset.map(q=>q[0].bits);
    if(a===(all^b)||a===(all^c)||b===(all^c))continue;
    const both=a&b&c,none=all^(a|b|c),two=(a&b)|(b&c)|(c&a);
    const rows=[none,all^(two|none),two^both,both];
    for(const accepted of [[0,3],[1],[2],[2,3],[1,3]]){
      const mask=accepted.reduce((v,p)=>v|rows[p],0n);
      if(mask!==target&&mask!==(all^target))continue;
      const alternatives=subset.map(q=>q.filter(t=>t.cost===q[0].cost).map(t=>t.test));
      answers.push({cost:8+subset.reduce((v,q)=>v+q[0].cost,0),labels:mask===target?labels:labels.slice().reverse(),
        tests:alternatives.map(t=>t[0]),join:'count',accepted,alternatives});
    }
  }
  return answers;
}
export function countAnswer(program,read){
  let sums=new Set([0]);
  for(const group of program.alternatives){
    const values=distinct(group.map(read));
    if(values.some(x=>x==null))return;
    sums=new Set([...sums].flatMap(n=>values.map(x=>n+Number(x))));
  }
  const labels=distinct([...sums].map(n=>program.labels[+program.accepted.includes(n)]));
  if(labels.length===1)return labels[0];
}
