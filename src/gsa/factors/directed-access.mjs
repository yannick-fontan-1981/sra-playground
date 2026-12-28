// Follow links on a finite carrier. The origin is excluded. Edges can
// change orientation and need not correspond to pixels or even to a grid.
// A missing edge ends the component. A closed site ends it before contact.
// After exactly 'through' contacts, record all open destinations up to
// (but excluding) the next contact. Return that contact when present.
// The distance cap bounds even cycles through mirrors or periodic spaces.
export const contact=Symbol('contact'),closed=Symbol('closed');

export function follow(origin,direction,limit,next,read,visit,through=0){
  if(!Number.isSafeInteger(Math.floor(limit))||!Number.isSafeInteger(through)||through<0)return;
  let site=origin,last;
  for(let cost=1;cost<=limit;cost++){
    site=next(site,direction,cost);
    if(site==null)return;
    const response=read?.(site,direction,cost);
    if(response===closed)return;
    if(response===contact){
      if(!through)return site;
      through--;
      last=site;
      continue;
    }
    // Undefined means no turn. Zero can be a valid direction.
    if(response!=null)direction=response;
    if(!through&&visit)visit(site,last,cost,direction);
  }
}
