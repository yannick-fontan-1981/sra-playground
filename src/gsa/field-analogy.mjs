// Learn a relative layout only when a controlled contrast actually
// exposes the surface. In a later scene align the two apertures and
// the marks referring to their shared field. Disagreement remains open.
function vector(a,b,m){
  return [(b%m.width-a%m.width)/m.pitch,
    (Math.floor(b/m.width)-Math.floor(a/m.width))/m.pitch];
}
const transforms=[false,true].flatMap(f=>[-1,1].flatMap(u=>[-1,1].map(v=>
  ([x,y])=>f?[u*y,v*x]:[u*x,v*y])));
function position(m,base,[x,y]){
  const u=base%m.width+x*m.pitch,v=Math.floor(base/m.width)+y*m.pitch;
  if(u<0||u>=m.width||v<0)return;
  const p=u+v*m.width;
  if(m.cells.has(p))return p;
}
function key(t){
  return [...t.counts.values()].sort((a,b)=>a-b).join('/');
}
const relation='relative-layout-after-intervention';
export function memorizeLayout(world,before,after,survey,discovery,gaps,source,ref){
  if(!discovery||discovery.crossings.length!==1||gaps.length!==1||survey.controls.length<2)return;
  const [origin]=gaps,[remote]=discovery.crossings;
  const delta=p=>vector(origin,p,before);
  const anchors=survey.controls.map(p=>({offset:delta(p),shape:key(before.cells.get(p))}));
  const ribs=[];
  for(const [p,t]of after.cells){
    const a=before.cells.get(p);
    if(t.plain&&a?.plain&&t.ink!==a.ink&&t.ink===survey.field)ribs.push(delta(p));
  }
  if(!ribs.length)return;
  const subject={remote:delta(remote),anchors,profile:key(before.cells.get(survey.pos)),
    parallel:before.cells.get(origin).bands===before.cells.get(remote).bands};
  const k=world.knowledge;
  const id=k.expect({scope:'universe',subject,relation,object:ribs,when:{visible:true},
    alternative:'A different arrangement can produce the same markings'});
  k.justify(id,true,{kind:'surveyed-field',source,ref});
  return id;
}
export function alignLayouts(world,state,origin,walk){
  const a=state.cells.get(origin);
  if(!a?.bands)return;
  const k=world.knowledge;
  const fits=[];
  for(const id of k.find(relation,'universe')){
    if(k.status(id).state!=='supported')continue;
    const {subject,object:ribs}=k.meaning(id);
    for(const transform of transforms){
      const at=v=>position(state,origin,transform(v));
      const remote=at(subject.remote),b=state.cells.get(remote);
      if(!b?.bands||subject.parallel!==(a.bands===b.bands))continue;
      const seals=[...a.counts.keys()].filter(v=>!walk.has(v)&&a.counts.get(v)===b.counts.get(v));
      if(!seals.length)continue;
      const targets=subject.anchors.map(t=>at(t.offset));
      if(!targets.every((p,i)=>{
        const t=state.cells.get(p);
        return t&&key(t)===subject.anchors[i].shape&&seals.some(v=>t.counts.has(v));
      }))continue;
      const first=state.cells.get(targets[0]);
      const common=[...first.counts.keys()].filter(v=>v!==first.ink&&!walk.has(v)&&
        !seals.includes(v)&&targets.every(p=>state.cells.get(p).counts.has(v)));
      if(common.length!==1)continue;
      const [field]=common;
      // Prefer the opportunity of a fresh observation when possible.
      if([...state.cells.values()].some(t=>t.counts.has(field)&&key(t)===subject.profile))continue;
      const positions=ribs.map(at);
      if(positions.some(p=>p===undefined))continue;
      const ref=k.explain(id).supporting.proofs.find(p=>p.valid).source.ref;
      const walls=positions.filter(p=>{
        const t=state.cells.get(p);
        return t.plain&&walk.has(t.ink)&&p!==state.current&&p!==state.end;
      });
      if(walls.length)fits.push({id,ref,origin,remote,targets,field,walls});
    }
  }
  if(!fits.length)return;
  const {remote,field,targets}=fits[0];
  if(!fits.every(t=>t.remote===remote&&t.field===field))return;
  const walls=fits[0].walls.filter(p=>fits.every(t=>t.walls.includes(p)));
  if(!walls.length)return;
  return {origin,remote,field,targets,walls,records:fits.map(({id,ref})=>({id,ref}))};
}

export function extrapolate(m,contour,estimate){
  const cells=new Map(contour);
  for(const p of estimate.walls)cells.set(p,{...cells.get(p),plain:false});
  const t=m.cells.get(estimate.remote);
  cells.set(estimate.remote,{...t,plain:true,ink:m.backing});
  return cells;
}
