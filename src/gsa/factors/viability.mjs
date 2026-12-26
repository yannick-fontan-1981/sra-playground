// Necessary resources for a first move. Begin by pretending every
// occupied position is unavailable. Release any position that could
// depart if all previously released resources were free. A remaining
// group has no possible first member. Negative evidence is valid only
// when one member moves at a time and all its alternatives were listed.
export function immobile(occupied,departures,reachable){
  const pinned=new Set(occupied);
  let changed;
  do{
    changed=false;
    const access=reachable?.(pinned);
    for(const p of pinned){
      if(!departures[p]?.some(need=>(!access||access.has(need[0]))&&need.every(q=>q===p||!pinned.has(q))))continue;
      pinned.delete(p);
      changed=true;
    }
  }while(changed);
  return [...pinned];
}

export function accessFrom(actor,adjacent,blocked){
  const free=new Set([actor]);
  for(const p of free)for(const q of adjacent[p])if(!blocked.has(q))free.add(q);
  return free;
}
