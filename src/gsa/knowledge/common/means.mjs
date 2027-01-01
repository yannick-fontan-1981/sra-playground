// Derive conditions on resources, not orders. A condition is necessary
// only within the current description of the permitted surface.
export function occupies(s,{role,layer,site}){
  if(layer===null)return (role==='agent'?s.agents:s.crates).includes(site);
  return role==='agent'?s.agents[layer]===site:s.boxes[layer].includes(site);
}
export function satisfied(s,marks){
  return marks.flatMap((m,i)=>occupies(s,m)?[i]:[]);
}
export function resources(s,site){
  return [...s.agents.flatMap((a,layer)=>a===site?[{role:'agent',layer}]:[]),
    ...s.boxes.flatMap((b,layer)=>b.includes(site)?[{role:'cargo',layer}]:[])];
}
export function inaccessible(x,initial,obligations,effort,options={}){
  const n=x.owners.length,requirements=[];
  for(const [layer,from]of initial.agents.entries()){
    const ends=obligations.filter(t=>t.layer===layer).map(t=>t.site);
    if(!ends.length)continue;
    const supports=x.supports[layer];
    const allowed=new Set(supports.filter(t=>t.role==='agent'||initial.boxes[t.layer].length).map(t=>t.layer));
    const surface=x.owners.map((owner,i)=>owner===layer||allowed.has(owner)||i===from);
    // A witness bearing a participant cannot move underneath it.
    // Crossing between two foreign sites requires both witnesses at
    // once. The old optimistic reachability treated these independently.
    const quantity=new Map();
    for(const t of supports)quantity.set(t.layer,(quantity.get(t.layer)??0)+
      (t.role==='agent'?1:initial.boxes[t.layer].length));
    function covered(blocked){
      const reached=new Set([from]);
      for(const i of reached)for(let d=1;d<=4;d++){
        const j=x.step[d][i];
        if(!surface[j]||blocked.includes(j))continue;
        const a=x.owners[i],b=x.owners[j];
        if(!options.independent&&a!==layer&&a===b&&(quantity.get(a)??0)<2)continue;
        reached.add(j);
      }
      if(!effort(4*reached.size+n))return;
      return ends.filter(t=>!reached.has(t));
    }
    const absent=covered([]);
    if(!absent)return;
    if(absent.length)return {requirements,absence:{layer,absent}};
    // An intermediate stage may require several conditions to be
    // held simultaneously. Their providers are still unassigned.
    for(const [site,owner]of x.owners.entries()){
      if(!surface[site]||owner===layer||site===from)continue;
      const targets=covered([site]);
      if(!targets)return;
      if(targets.length)requirements.push({kind:'surface',layer,site,targets,
        means:supports.filter(t=>t.layer===owner)});
    }
    for(const {site,receivers}of x.ties){
      const targets=covered(receivers);
      if(!targets)return;
      if(targets.length){
        const i=x.owners[site];
        requirements.push({kind:'linked',layer,site,targets,receivers,means:[
          {role:'agent',layer:i},...initial.boxes[i]?.length?[{role:'cargo',layer:i}]:[]
        ]});
      }
    }
  }
  return {requirements};
}

// A bearer that must remain under a terminal occupant cannot also
// be promised to a distinct final mark. Propagate uniquely forced
// occupations. Nothing is added for a mere transit location.
export function settleSupports(x,goals){
  const out=goals.slice(),reasons=[];
  for(const {site,layer,role}of out){
    const owner=x.owners[site];
    if(owner<0||owner===layer||!['agent','cargo'].includes(role))continue;
    const options=x.supports[layer].filter(t=>t.layer===owner);
    const used=t=>out.filter(k=>k.role===t.role&&k.layer===t.layer);
    if(options.some(t=>used(t).some(v=>v.site===site)))continue;
    const valid=options.filter(t=>used(t).length<(t.role==='agent'?1:x.state.boxes[owner].length));
    if(valid.length!==1)continue;
    const holder={...valid[0],site};
    out.push(holder);
    reasons.push({beneficiary:{site,layer,role},holder,excluded:options.filter(t=>t!==valid[0])});
  }
  return {goals:out,reasons};
}

// Bind the same supplier to obligations that can share one place.
// Distinct duties cannot take the same unit at the same time.
export function capacity(s,needs,options={}){
  const allowed=v=>v.layer>=0&&v.layer<s.agents.length&&
    !(options.actorsOnly&&v.role==='cargo'||options.cargoOnly&&v.role==='agent');
  const jobs=new Map();
  for(const r of needs){
    const prior=jobs.get(r.site);
    const avail=r.means.filter(v=>allowed(v)&&(!prior||
      prior.some(t=>t.role===v.role&&t.layer===v.layer)));
    if(!avail.length)return {reason:'no-suitable-holder',site:r.site,bindings:[]};
    jobs.set(r.site,avail);
  }
  const obligations=[...jobs].sort((a,b)=>a[1].length-b[1].length||a[0]-b[0]);
  const limit=options.limit??32;
  const choices=[],reserved=new Map(),bindings=[];
  let examined=0;
  function recur(i){
    if(examined>=limit)return;
    if(i===obligations.length){bindings.push(choices.slice());return}
    const [site,means]=obligations[i];
    for(const {role,layer}of means){
      if(examined>=limit)break;
      examined++;
      const key=role+'/'+layer,n=reserved.get(key)??0;
      if(n>=(role==='agent'?1:s.boxes[layer].length))continue;
      reserved.set(key,n+1);
      choices.push({site,layer,role});
      recur(i+1);
      choices.pop();
      reserved.set(key,n);
    }
  }
  recur(0);
  return {examined,bindings,...!bindings.length&&{reason:examined>=limit?'binding-budget':'capacity-conflict'}};
}
