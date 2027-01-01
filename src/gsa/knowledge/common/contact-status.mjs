// Local observations only. A changed association invalidates the
// previous witness at the same site. This memory ends with the scene.
const binding=(p,c)=>JSON.stringify([p,c.op,c.plates.slice().sort((a,b)=>a-b)]);
const present=(s,p)=>s.agents.includes(p)||s.crates.includes(p)||s.mirrors.includes(p)||
  s.threats.includes(p)||!!s.covered?.includes(p);
export const contacts=(s,plates)=>plates.length>0&&plates.every(p=>present(s,p));
export function noteActivation(memory,{state,pool}){
  const tested=memory.tested??=new Set();
  for(const c of pool.conditions)if(c.op==='all'&&contacts(state,c.plates))
    for(const p of c.gates)tested.add(binding(p,c));
  pool.tested=pool.gates.map(t=>t.i).filter(k=>pool.conditions.some(c=>
    c.gates.includes(k)&&tested.has(binding(k,c))));
}
export function untested({pool,state}){
  if(!pool?.tested)return [];
  return pool.conditions.flatMap(c=>{
    if(c.op!=='all'||!c.plates.length||contacts(state,c.plates))return [];
    const gates=c.gates.filter(p=>!pool.tested.includes(p)&&pool.gates.some(t=>
      t.i===p&&!t.reversed&&!t.submerged));
    if(!gates.length)return [];
    return [{gates,plates:c.plates,missing:c.plates.filter(p=>!present(state,p))}];
  });
}
