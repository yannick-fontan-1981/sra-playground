export const opposite=x=>-x-1;
export const consistent=s=>[...s].every(x=>!s.has(opposite(x)));
export const subset=(a,b)=>a.every(x=>b.has(x));
export function closure(facts,rules){
  if(rules.some(row=>!row.length))return;
  const result=new Map(facts.map(x=>[x,0])),indices=new Map();
  const needs=rules.map((r,i)=>{
    const dep=new Set(r.slice(1));
    for(const x of dep){if(!indices.has(x))indices.set(x,[]);indices.get(x).push(i)}
    if(!dep.size)result.set(r[0],0);
    return dep.size;
  });
  for(const [x,depth] of result)for(const i of indices.get(x)??[]){
    if(!--needs[i]&&!result.has(rules[i][0]))result.set(rules[i][0],depth+1);
  }
  return result;
}
export const variables=cs=>[...new Set(cs.flat().map(x=>x<0?opposite(x):x))].sort((x,y)=>x-y);
export function models(cs){
  const vars=variables(cs);
  if(vars.length>11||cs.flat().length*2**vars.length>400000)return;
  const m=[];
  for(let mask=0;mask<2**vars.length;mask++){
    const s=new Set(vars.map((x,i)=>mask&1<<i?x:opposite(x)));
    if(cs.every(c=>c.some(x=>s.has(x))))m.push([...s]);
  }
  return m;
}
export const pick=(xs,m)=>xs.filter((_,i)=>m&1<<i);
export const num=(a,b)=>a-b;
