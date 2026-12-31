// Verify a supplied project without reading its command, preference, status,
// "visited" bit, or the post-action reviewer. No nomination or action right.
// Sites and participants are local to one continuous perceptual reference.
const same=(a,b)=>a>=0&&a===b;
const exact=(x,y)=>x.length===y.length&&x.every((p,i)=>p===y[i]);
const known=xs=>Array.isArray(xs)&&xs.length>0;
const pos=(s,a)=>s?.agents?.[a]??-1;

function resources(s){
  if(!s)return;
  return {agents:s.agents?.slice(),boxes:s.boxes?.map(xs=>xs.slice()),
    crates:s.crates?.slice(),bridges:s.bridges?.slice()};
}

// The only adapter. Entry and exit are requested effects. This explicitly
// retains the historical project's order and claims, hence degree one.
export function opening(evidence,access,at){
  if(!evidence?.prior||!evidence.frame?.centers)return;
  const centers=evidence.frame.centers.map(p=>p?.join(','));
  const index=xy=>xy?centers.indexOf(xy.join(',')):-1;
  const windows=access?.at!==at?[]:access.items.map(x=>({
    actor:x.actor,via:index(x.via),beyond:index(x.beyond),
    from:x.from,entry:x.entry,until:x.until,
    tests:x.supports.map(s=>({kind:s.kind,site:index(s.at),seen:s.present}))
  }));
  return {at,centers,now:resources(evidence.prior),windows,
    path:evidence.scope?.states?.map(resources)??[]};
}

// Physical carriers are not interchangeable by type alone. A location
// occupied by a body is insufficient to infer an unknown gate polarity,
// or whether this participant is allowed to borrow another's floor.
function atSite(s,{kind,site},actor){
  if(!s||site<0)return;
  if(kind==='bridge')return s.bridges?.includes(site)?['span']:[];
  if(kind!=='occupant'&&kind!=='borrowed')return;
  if(!s.agents||!s.boxes)return;
  const people=s.agents.flatMap((p,i)=>
    p===site&&(kind!=='borrowed'||actor!==i)?['agent/'+i]:[]);
  const cargo=s.boxes.flatMap((xs,i)=>xs.includes(site)?['load/'+i]:[]);
  return people.concat(cargo);
}

function supports(s,w){
  return w.tests.map(t=>atSite(s,t,w.actor));
}

// This is a necessary physical occupancy check, never sufficiency of a
// learned law. The first required effect can be established on the step.
// Occupancy after the exit itself is not required.
export function continuity(frame,w,{fixed=false,withoutCarrier=false}={}){
  const {at,path,now}=frame;
  const {actor:a,via,beyond,from,entry,until}=w;
  if(via<0||beyond<0||via===beyond||!w.tests.length||
      ![a,at,from,entry,until].every(Number.isInteger)||
      pos(now,a)<0||from<at||entry<from||until<entry||until-at>=path.length)
    return {route:'unknown',supply:'unknown'};
  const start=pos(now,a);
  const hit=start===via?-1:path.findIndex(s=>same(pos(s,a),via));
  const exit=path.findIndex((s,i)=>i>hit&&pos(s,a)!==via);
  if(start!==via&&hit<0||exit<0||path.slice(0,exit+1).some(s=>pos(s,a)<0))
    return {route:'unknown',supply:'unknown'};
  if(!same(pos(path[exit],a),beyond)||exit+at!==until||Math.max(hit,0)+at!==entry)
    return {route:'conflict',supply:'unknown'};
  const pre=hit===0?start:pos(path[hit-1],a);
  if(pre===beyond)return {route:'retreat',supply:'unknown'};
  if(withoutCarrier)return {route:'aligned',supply:'unknown'};
  const candidates=[],replacements=[];
  let unknown=false,missing=false,checks=0;
  // Require the current site if we stand on it. A deferred setup starts
  // at the result of from. An earlier incumbent can overlap with a backup.
  const first=from>at?from-at:w.tests.every(t=>t.seen===true)||start===via?-1:0;
  for(let i=first;i<exit;i++){
    const next=supports(i<0?now:path[i],w);
    next.forEach((xs,j)=>{
      checks++;
      if(!xs||i<0&&w.tests[j].seen==null){unknown=true;return}
      if(!xs.length){missing=true;return}
      const pool=candidates[j];
      if(!pool){candidates[j]=xs;return}
      const common=pool.filter(x=>xs.includes(x));
      if(common.length)candidates[j]=common;
      else{
        replacements.push({at:at+i,site:w.tests[j].site,previous:pool,next:xs});
        if(fixed)missing=true;
        candidates[j]=xs;
      }
    });
  }
  return {route:'aligned',supply:missing?'gap':!checks||unknown?'unknown':'covered',
    checks,replacements};
}

function linked(p,f){
  return !!(p&&f&&p.at+1===f.at&&
    p.now.agents?.length===f.now.agents?.length&&exact(p.centers,f.centers));
}
const sameRole=(a,b)=>a.actor===b.actor&&a.via===b.via&&
  a.tests.length===b.tests.length&&a.tests.every(({kind,site})=>
    b.tests.some(t=>t.site===site&&t.kind===kind));

export function watch({forgetEntry=false,fixed=false,withoutCarrier=false}={}){
  let prior,memory=[];
  function boundary(){prior=undefined;memory=[]}
  return {boundary,observe(f){
    if(!f){boundary();return []}
    if(!linked(prior,f))boundary();
    const past=memory;
    memory=f.now.agents.map((p,a)=>{
      if(forgetEntry||!prior||p<0||pos(prior.now,a)<0)return;
      const claims=prior.windows.filter(w=>w.actor===a&&w.via===p&&w.until>=f.at);
      if(pos(prior.now,a)===p){
        const old=past[a];
        return old&&{...old,claims:old.claims.filter(w=>claims.some(u=>sameRole(w,u)))};
      }
      return {from:pos(prior.now,a),at:prior.at,claims};
    });
    const facts=f.windows.map(w=>{
      const here=same(pos(f.now,w.actor),w.via);
      const entry=here?memory[w.actor]:undefined;
      const knownBefore=entry?.claims.some(u=>sameRole(w,u));
      const plan=continuity(f,w,{fixed,withoutCarrier});
      const verdict=plan.route!=='aligned'?'undetermined':!here?'pending':
        !entry?'unknown':entry.from===w.beyond?'retreat':'through';
      return {actor:w.actor,enteredAt:entry?.at,knownBefore:!!knownBefore,
        verdict,plan,expected:pos(f.path[0],w.actor)};
    });
    prior=f;
    return facts;
  }};
}

// Confirm or contradict an effect only from a subsequent reading in the
// same reference. The preceding state and prediction are immutable here.
export function settle(frame,facts,next){
  if(!frame)return [];
  return facts.map((d,i)=>{
    const w=frame.windows[i],a=w.actor;
    const actual=linked(frame,next)?pos(next.now,a):-1;
    const physical=actual<0||d.expected<0?'unknown':actual===d.expected?'same':'different';
    const moved=actual>=0&&same(pos(frame.now,a),w.via)&&actual!==w.via;
    const passage=actual<0?'unknown':!moved?'wait':!same(actual,w.beyond)?'revised':
      d.verdict==='through'?'crossed':d.verdict==='retreat'?'returned':'unproven';
    const replacements=[];
    if(actual>=0&&d.plan.replacements)for(const r of d.plan.replacements){
      if(r.at!==frame.at)continue;
      const condition=w.tests.find(t=>t.site===r.site);
      const holders=atSite(next.now,condition,a);
      if(holders)replacements.push({...r,verified:r.next.some(t=>holders.includes(t))});
    }
    return {physical,actual,passage,replacements};
  });
}
