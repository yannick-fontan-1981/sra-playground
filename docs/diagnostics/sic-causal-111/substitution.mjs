/** Learn replaceable action sequences from interventions at a fixed public boundary.
 * No game identity, coordinates or game state. Training episodes must share their
 * boundary and subsequent challenge. A proposal always needs a fresh check. */
export function induce(episodes){
  const nullTrial=episodes.find(t=>!t.sequence.length);
  if(!nullTrial || nullTrial.success)return [];
  const groups=new Map();
  for(const t of episodes){
    if(!t.success||!t.sequence.length||!t.suffix.length)continue;
    const key=JSON.stringify([t.sequence.length,t.suffix]);
    if(!groups.has(key))groups.set(key,new Map());
    groups.get(key).set(JSON.stringify(t.sequence),t.sequence);
  }
  return [...groups.values()].filter(g=>g.size>1).map(g=>[...g.values()]);
}
export function substitute(classes,original,available){
  const allowed=new Set(available);
  const candidates=classes.filter(group=>group.some(s=>JSON.stringify(s)===JSON.stringify(original)))
    .flat().filter(s=>s.every(action=>allowed.has(action))&&JSON.stringify(s)!==JSON.stringify(original));
  return candidates.sort((a,b)=>a.filter(x=>original.includes(x)).length-b.filter(x=>original.includes(x)).length
    || JSON.stringify(a).localeCompare(JSON.stringify(b)))[0];
}
