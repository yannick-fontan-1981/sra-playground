// Transfer the relevance of a condition independently of which order
// it favours. Inputs are anonymous statements made before the choice.
// Only choices on completed paths may be used to reorient a question.
const epsilon=1e-10;
const sum=(a,f)=>a.reduce((s,x)=>s+f(x),0);
const compare=(a,b)=>a.key<b.key?-1:a.key>b.key?1:0;
const identity=spec=>JSON.stringify(spec);

export function query(spec,facts){
  const [a,b,op]=spec,x=facts.has(a);
  if(spec.length===1)return x;
  const y=facts.has(b);
  if(op==='both')return x&&y;
  if(op==='only')return x&&!y;
  if(op==='xor')return x!==y;
  throw Error('Unknown question');
}
export function conjugate(keys){
  const result=[],names=[...new Set(keys)].sort();
  for(const [i,x]of names.entries())for(const y of names.slice(i+1))
    result.push([x,y,'both'],[x,y,'only'],[y,x,'only'],[x,y,'xor']);
  return result;
}
export function episodes(groups,projections=true){
  return groups.map(group=>{
    const rows=group.map(t=>{
      if(typeof t.moveFirst!=='boolean')throw Error('Incomplete demonstration');
      const facts=new Set(t.experience.filter(k=>projections||!(/^(effect|possible)\//).test(k)));
      return {facts,positive:t.moveFirst};
    });
    const n=rows.filter(t=>t.positive).length;
    return {rows,n,m:rows.length-n};
  }).filter(t=>t.n&&t.m);
}
// Difference in affirmative rates conditional on the demonstrated order.
// A feature without variation has no predictive contrast.
export function measure(spec,path){
  let total=0,squares=0;
  for(const {rows,n,m}of path){
    let left=0,right=0;
    for(const {facts,positive}of rows){
      if(!query(spec,facts))continue;
      if(positive)left++;else right++;
    }
    const v=left/n-right/m;
    total+=v;squares+=v*v;
  }
  const n=path.length;
  const stability=n>1?(total*total-squares)/(n*(n-1)):0;
  return {n,orientation:n?total/n:0,stability};
}
const terms=paths=>[...new Set(paths.flatMap(path=>path.flatMap(g=>g.rows.flatMap(r=>[...r.facts]))))].sort();
function learn(spec,paths){
  const stats=paths.map(path=>measure(spec,path));
  const avg=f=>sum(stats,f)/Math.max(1,paths.length);
  return {key:identity(spec),spec,n:paths.length,
    orientation:avg(t=>t.orientation),stability:avg(t=>t.stability)};
}
const top=(terms,score,limit)=>terms.filter(t=>score(t)>epsilon)
  .sort((x,y)=>Math.abs(score(y)-score(x))>epsilon?score(y)-score(x):compare(x,y)).slice(0,limit);
const strength=t=>t.stability;
export function priorQuestions(sources,{projections=true,limit=24}={}){
  const paths=sources.map(p=>episodes(p,projections)).filter(t=>t.length);
  const atoms=terms(paths).map(k=>learn([k],paths));
  const base=top(atoms,strength,limit);
  const more=conjugate(base.map(t=>t.spec[0])).map(spec=>learn(spec,paths));
  const pairs=top(more,strength,limit);
  return {base,pairs,projections,limit,sources:paths.length,atoms:atoms.length,crossed:more.length};
}
function reliability(v){
  // One episode supplies an orientation, never confirmation of stability.
  return v.n===1?v.orientation**2/2:Math.max(0,v.stability);
}
function focus(all){
  const peak=Math.max(0,...all.map(t=>t.score));
  if(peak<=epsilon)return [];
  return all.filter(t=>peak-t.score<=epsilon&&Math.abs(t.polarity)>epsilon).map(({spec,polarity})=>({spec,polarity}));
}
export function acquire(prior,history,{compose=true}={}){
  const past=episodes(history,prior.projections),n=past.length;
  const active=new Map();
  function observe(spec){
    const key=identity(spec);
    if(!active.has(key))active.set(key,{key,spec,...measure(spec,past)});
    return active.get(key);
  }
  const inventory=terms([past]).map(k=>observe([k]));
  const base=top(inventory,reliability,prior.limit);
  const generated=compose?conjugate(base.map(t=>t.spec[0])).map(observe):[];
  const extras=top(generated,reliability,prior.limit);
  const personal=[...base,...extras];
  const prepared=compose?[...prior.base,...prior.pairs]:prior.base;
  const old=new Map(prepared.map(t=>[t.key,t]));
  const merged=new Map([...prepared,...personal].map(t=>[t.key,observe(t.spec)]));
  const vote=(v,weight,orientation)=>({spec:v.spec,score:weight,polarity:orientation});
  // A local observation can change the direction of a transferred rule
  // while previous evidence that the question matters survives.
  const decide=(v,include=true)=>{
    const p=old.get(v.key),r=reliability(v);
    const carried=include?(p?.stability??0):0;
    const score=(carried+n*r)/(1+n);
    const orientation=Math.abs(v.orientation)>epsilon?v.orientation:p?.orientation??0;
    return vote(v,score,orientation);
  };
  return {n,atoms:inventory.length,crossed:generated.length,novel:personal.filter(t=>!old.has(t.key)).length,
    rules:{
      fixed:focus(prepared.map(t=>vote(t,Math.abs(t.orientation),t.orientation))),
      personal:focus(personal.map(t=>vote(t,reliability(t),t.orientation))),
      carried:focus(prepared.map(t=>vote(t,t.stability,t.orientation))),
      reoriented:focus(prepared.map(t=>vote(t,t.stability,observe(t.spec).orientation||t.orientation))),
      imported:focus(prepared.map(t=>decide(observe(t.spec)))),
      joint:focus([...merged.values()].map(t=>decide(t))),
      uniform:focus([...merged.values()].map(t=>decide(t,false)))
    }};
}
export function applyQuestions(model,statements){
  const facts=new Set(statements);
  const results={};
  for(const [name,answers]of Object.entries(model.rules)){
    const value=sum(answers,({spec,polarity})=>(query(spec,facts)?1:-1)*polarity);
    results[name]=.5+.5*value/Math.max(1,answers.length);
  }
  return results;
}
