// Each action is a column. Omit rows without a required final value.
// The returned alternatives differ only in their unconstrained choices.
export function togglePlan(masks,demands){
  const n=masks.length;
  const rows=demands.flatMap((goal,i)=>goal==null?[]:
    [[...masks.map(set=>Number(set.includes(i))),Number(goal)]]);
  const pivots=[];
  for(let i=0;i<n;i++){
    const j=pivots.length,k=rows.findIndex((a,t)=>t>=j&&a[i]);
    if(k<0)continue;
    [rows[j],rows[k]]=[rows[k],rows[j]];
    for(const t of rows)if(t!==rows[j]&&t[i])for(let q=i;q<=n;q++)t[q]^=rows[j][q];
    pivots.push(i);
  }
  if(rows.slice(pivots.length).some(t=>t[n]))return;
  const free=masks.flatMap((_,i)=>pivots.includes(i)?[]:[i]);
  const limit=Math.min(14,free.length);
  let best,other;
  for(let v=0;v<(1<<limit);v++){
    const used=free.filter((_,k)=>k<limit&&(v>>k&1));
    const path=used.slice();
    for(const [j,i] of pivots.entries()){
      if(used.reduce((a,k)=>a^rows[j][k],rows[j][n]))path.push(i);
    }
    if(!best||path.length<best.length){other=best;best=path}
    else if(!other||path.length<other.length)other=path;
  }
  return {path:best,rank:pivots.length,free:free.length,alternative:other?.length??null,other:other??null,exhaustive:free.length<=limit};
}
// A set of observed values and a set of permitted values define
// discrepancies. A proposed operation can act on several variables.
// Binary effects add modulo two. For independent effects of unknown
// order we reobserve after a single intervention.
export const different=(a,b)=>a.flatMap((v,i)=>v!==b[i]?[i]:[]);
const same=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
const distinct=list=>[...new Set(list)];
const ascending=list=>distinct(list).sort((a,b)=>a-b);
export function courses(signals){
  return signals.map(({linked,origin,sign})=>{
    const predictions={
      direct:origin==null?[]:[origin],
      union:ascending([origin,...linked].filter(x=>x!=null)),
      remote:ascending(linked),
    };
    return {sign,predictions};
  });
}
export function evidence(){
  return {failed:new Set(),forms:new Map(),specific:new Map(),successors:new Map(),samples:[]};
}
export function learnScope(history,op,variable,values,after,ref){
  if(!after||values.length!==after.length||after.some(v=>v==null))return;
  const changed=different(values,after);
  const forms=history.forms.get(op.sign)??Object.keys(op.predictions);
  const kept=forms.filter(form=>same(changed,op.predictions[form]));
  history.forms.set(op.sign,kept);
  history.specific.set(variable,changed);
  if(!changed.length)history.failed.add(variable);
  for(const j of changed){
    const v=values[j];
    if(!history.successors.has(v))history.successors.set(v,new Set());
    history.successors.get(v).add(after[j]);
  }
  const result={ref,variable,changed,before:changed.map(i=>values[i]),after:changed.map(i=>after[i]),sign:op.sign,
    tested:forms,kept};
  history.samples.push(result);
  return result;
}
function estimates(op,variable,h,options){
  if(h.failed.has(variable))return [];
  const local=h.specific.get(variable);
  if(local)return [local];
  const names=options.noSpread?undefined:h.forms.get(op.sign);
  const candidates=new Map();
  for(const k of names??Object.keys(op.predictions)){
    const a=op.predictions[k];
    if(a.length)candidates.set(a.join(),a);
  }
  return [...candidates.values()].sort((a,b)=>b.length-a.length);
}
export function proposeInterventions(values,allowed,signals,history,options={}){
  if(!values.length||values.length!==allowed.length||allowed.some(a=>a&&!a.length))return;
  const wrong=values.flatMap((v,i)=>allowed[i]&&!allowed[i].includes(v)?[i]:[]);
  if(!wrong.length)return;
  const ops=courses(signals);
  const guesses=ops.map((op,i)=>estimates(op,signals[i].variable,history,options));
  const masks=guesses.map(list=>list[0]??[]);
  const domain=distinct([...values,...allowed.flatMap(v=>v??[]),...history.successors.keys(),
    ...[...history.successors.values()].flatMap(x=>[...x])]);
  const gain=i=>masks[i].reduce((z,j)=>z+(wrong.includes(j)?1:allowed[j]?-1:0),0);
  const information=i=>guesses[i].length>1?masks[i].length:0;
  let solution;
  if(!options.noCoupling&&domain.length===2&&masks.some(t=>t.length>1)&&ops.length<=128){
    const demands=allowed.map((list,i)=>list?.length===1?Number(list[0]!==values[i]):null);
    const system=togglePlan(masks,demands);
    if(system?.path.length){
      const {path,other,...basis}=system;
      path.sort((i,j)=>information(j)-information(i)||gain(j)-gain(i)||i-j);
      solution={path,basis,other};
    }
  }
  if(!solution){
    const jobs=masks.flatMap((set,i)=>gain(i)>0?[i]:[]);
    if(!jobs.length)return;
    jobs.sort((i,j)=>gain(j)-gain(i)||information(j)-information(i)||i-j);
    solution={path:jobs.slice(0,1)};
  }
  const index=solution.path[0],scope=masks[index];
  const prediction=values.slice();
  for(const j of scope){
    const before=values[j],seen=history.successors.get(before);
    prediction[j]=seen?.size===1?[...seen][0]:domain.length===2?domain.find(v=>v!==before):null;
  }
  return {...solution,index,op:ops[index],scope,alternatives:guesses[index],
    masks,wrong,domain,prediction};
}
