// The last position in an old recording may be revisited by several
// identities. Preserve them separately even if only one is visible.
export const beginning=(g,histories=[])=>({p:g.origin,histories,track:[],tick:0,
  echoes:histories.map(()=>g.origin),q:g.other,back:null,bits:0});
const positions=s=>[s.p,...s.echoes,s.q];
export function openings(g,s){
  const occupied=positions(s);
  return g.doors.map(({latch,pad},i)=>latch?!!(s.bits&(1<<i)):occupied.includes(pad));
}
function trigger(g,t,k){
  for(const [i,v]of g.doors.entries())if(v.pad===k&&v.latch)t.bits^=1<<i;
}
export function jointTick(g,s,d,opt={}){
  if(d===5){
    if(!s.track.length)return {s,d,kind:'empty',won:false};
    const keep=s.histories.length+1<g.hud.slots.length;
    const next=beginning(g,keep?[...s.histories,s.track]:[]);
    return {s:next,d,kind:keep?'record':'clear',won:false};
  }
  const old=openings(g,s);
  function aim(from,dir){
    if(!dir)return from;
    const k=g.adj.get(from)?.[dir];
    if(!k||g.doors.some((v,i)=>v.home===k&&!old[i]))return from;
    return k;
  }
  const p=aim(s.p,d);
  if(p===s.p)return {s,d,kind:'blocked',won:false};
  const echoes=s.histories.map((a,i)=>aim(s.echoes[i],a[s.tick]?.d));
  const t={...s,p,echoes,tick:s.tick+1};
  const entries=new Set([p]);
  for(const [i,k]of echoes.entries())if(k!==s.echoes[i])entries.add(k);
  for(const k of entries)trigger(g,t,k);
  if(t.q&&opt.automatic!==false){
    // All agents enter using the aperture at departure. If the gate
    // then closes on the rail actor, it is absent until a rewind.
    const neighbors=g.adj.get(t.q).slice(1).filter(k=>k&&
      !g.doors.some((v,i)=>v.home===k&&!old[i]));
    const q=neighbors.find(k=>k!==s.back)??neighbors[0];
    if(q){
      t.q=q;t.back=s.q;entries.add(q);trigger(g,t,q);
    }
  }
  const actual=openings(g,t);
  const lost=t.q&&g.doors.some((v,i)=>v.home===t.q&&!actual[i]);
  if(lost){t.q=null;t.back=null}
  const pulses=[],jumps=[];
  for(const portal of g.portals){
    if(!entries.has(portal.pad))continue;
    pulses.push(portal.pad);
    function exchange(k,id){
      if(k!==portal.a&&k!==portal.b)return k;
      const to=k===portal.a?portal.b:portal.a;
      jumps.push({id,from:k,to});
      return to;
    }
    t.p=exchange(t.p,-1);
    t.echoes=t.echoes.map(exchange);
  }
  t.track=s.track.concat({p:t.p,d});
  return {s:t,d,kind:'tick',pulses,jumps,lost:!!lost,won:g.targets.includes(t.p)};
}
export const exposed=s=>[...new Set(s.echoes)].filter(k=>k!==s.p).sort();
export const nameOf=s=>[s.p,...s.echoes,s.q,s.back,s.bits,
  Math.min(s.tick,Math.max(0,...s.histories.map(a=>a.length)))].join('/');
