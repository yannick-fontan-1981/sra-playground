// A shared third feature on two remote controls can name a latent field.
// A nearby mark mentioning that feature offers a test before leaving it.
// Never infer walkability from the mere disappearance of a texture.
function signature(t,walk){
  if(!t||t.inset||t.plain||t.bands)return [];
  return [...t.counts.keys()].filter(k=>!walk.has(k)&&k!==t.ink);
}
const profile=t=>[...t.counts.values()].sort((a,b)=>b-a).join('/');
const keys=(state,walk)=>[...state.cells].filter(([p,t])=>p!==state.end&&p!==state.current&&
  signature(t,walk).length>0);

export function inferUnseen(state,walk,claimed,gaps,remaining,paths){
  if(!remaining.length||!claimed.size||!gaps.length)return;
  const controls=keys(state,walk);
  for(const pigment of remaining){
    const flanked=(p,d)=>state.cells.has(p+d)&&state.cells.has(p-d)&&
      (d!==state.pitch||p%state.width>=d&&p%state.width+d<state.width);
    const lines=[...state.cells].filter(([p,t])=>t.bands&&!gaps.includes(p)&&
      flanked(p,t.bands==='y'?state.width*state.pitch:state.pitch)&&
      t.counts.get(pigment)&&gaps.some(q=>{
        const a=state.cells.get(q);
        return a.bands===t.bands&&a.counts.get(pigment)===t.counts.get(pigment);
      }));
    if(!lines.length)continue;
    const candidates=controls.filter(([,t])=>signature(t,walk).includes(pigment));
    for(const [pos,t]of controls){
      if(!paths.has(pos)||claimed.has(pos)||t.counts.has(pigment))continue;
      for(const seen of claimed){
        const prior=state.cells.get(seen);
        if(!prior||profile(prior)!==profile(t))continue;
        for(const v of signature(t,walk)){
          if(prior.counts.has(v))continue;
          const linked=candidates.filter(([,g])=>g.counts.has(v));
          // Two congruent marks support a relation. A solitary fragment
          // of a changing dial can share pigments without sharing a role.
          const common=linked.filter(([,g])=>linked.some(([,other])=>
            other!==g&&profile(other)===profile(g)));
          if(common.length<2)continue;
          return {pos,field:v,analogue:seen,controls:common.map(([p])=>p),
            distant:lines.map(([p])=>p),seam:pigment};
        }
      }
    }
  }
}

// Learn activated material only in areas whose public image actually
// changed. Preserve the topography of the still occluded parts.
export function reveal(geometry,openings,before,after,query,walk){
  const {field,distant,seam}=query;
  const patches=[];
  for(const [p,d]of after.cells){
    const a=before.cells.get(p);
    if(!a||p===before.current||p===after.current||p===after.end)continue;
    if(a.mark===d.mark||!walk.has(a.ink)&&!a.bands)continue;
    if(d.plain&&d.ink===field)patches.push(p);
  }
  if(patches.length<2)return;
  const touched=[];
  for(const [p,d]of after.cells){
    const a=before.cells.get(p);
    if(!a||a.mark===d.mark||p===after.end||p===after.current||p===query.pos)continue;
    if(openings.has(p))continue;
    if(distant.includes(p)&&d.bands&&d.counts.has(field)&&d.counts.has(seam)){
      touched.push(p);
      openings.add(p);
      geometry.set(p,{...d,plain:true,ink:after.backing});
    }else if(a.plain&&walk.has(a.ink)&&(d.plain&&(walk.has(d.ink)||d.ink===field)||d.inset)){
      geometry.set(p,d);
    }
  }
  return {material:field,cells:patches.length,crossings:touched};
}

// A pair of aligned apertures is evidence of a boundary extending
// through the empty image between them. Require a solid flank. Only
// use this hypothesis if a complete route remains feasible.
export function continueBoundary(state,openings,walk){
  const cells=new Map(state.cells),fence=[];
  const {width,pitch}=state;
  const aligned=(p,q,axis)=>axis==='x'?p%width===q%width:Math.floor(p/width)===Math.floor(q/width);
  for(const p of openings){
    const axis=cells.get(p)?.bands;
    if(!axis||![...openings].some(q=>q!==p&&cells.get(q)?.bands===axis&&aligned(p,q,axis)))continue;
    const stride=axis==='x'?pitch*width:pitch;
    if(![-stride,stride].every(s=>cells.get(p+s)?.plain&&!walk.has(cells.get(p+s).ink)))continue;
    for(const [q,t] of cells){
      if(openings.has(q)||q===state.end||q===state.current||!aligned(p,q,axis))continue;
      if(t.plain&&walk.has(t.ink)){
        cells.set(q,{...t,plain:false});
        fence.push(q);
      }
    }
  }
  if(fence.length)return {...state,cells,fence};
}

// Preserve only the relationship of a token to a global field change.
// No coordinates, trajectories, game labels or future resolutions transfer.
export function retainResponse(world,t,material,source,ref,changed){
  const k=world.knowledge;
  const id=k.expect({scope:'universe',subject:{profile:profile(t),material},
    relation:'remote-field-change',object:material,when:{contact:true},
    alternative:'local decoration or an unrelated global change'});
  k.justify(id,changed,{kind:'field-after-contact',source,ref});
  return id;
}
export function recognition(world,state,walk,made){
  if(walk.size!==1||state.ground!==state.backing)return [];
  const k=world.knowledge,result=[];
  const ids=k.find('remote-field-change','universe');
  if(!ids.length)return result;
  // At least one inner stripe amidst the uniform surface would be
  // informative. A decorative frame alone does not warrant a detour.
  const stripes=[...state.cells].filter(([p,t])=>{
    if(!t.bands)return false;
    const d=t.bands==='y'?state.pitch*state.width:state.pitch;
    return state.cells.has(p+d)&&state.cells.has(p-d)&&
      (t.bands!=='x'||p%state.width>=d&&p%state.width+d<state.width);
  });
  if(!stripes.length)return result;
  for(const [pos,t]of keys(state,walk)){
    if(made.has(pos))continue;
    for(const id of ids){
      if(k.status(id).state!=='supported')continue;
      const {subject}=k.meaning(id);
      if(subject.profile!==profile(t)||!signature(t,walk).includes(subject.material))continue;
      const record=k.explain(id).supporting.proofs.find(p=>p.valid);
      const field=subject.material;
      const ref=record.source.ref;
      result.push({pos,field,id,ref,distant:stripes.map(([p])=>p)});
    }
  }
  return result;
}
// Two popular new materials may be field and substrate. Use the
// controlled material and the old background to disambiguate them.
// A new mark appearing far away is not evidence about the local ground.
export function substrate(before,after,controlled){
  const votes=new Map();
  const p=after.current,w=after.width,pitch=after.pitch;
  for(const [pos,t]of after.cells){
    if(!t.plain||t.ink===controlled||t.ink===after.backing)continue;
    const a=before.cells.get(pos);
    if(!a?.plain||a.ink!==before.backing)continue;
    const distance=Math.abs(pos%w-p%w)+Math.abs(Math.floor(pos/w)-Math.floor(p/w));
    const v=votes.get(t.ink)??{near:0,total:0};
    v.total++;
    if(distance===pitch)v.near++;
    votes.set(t.ink,v);
  }
  const unique=[...votes].filter(([,t])=>t.near&&t.total>1);
  if(unique.length===1)return unique[0][0];
}
export function widespread(before,after,v){
  let count=0;
  for(const [p,t]of before.cells){
    const n=after.cells.get(p);
    if(!n?.plain||!t.plain||n.ink===t.ink)continue;
    if(n.ink===v||t.ink===v)count++;
  }
  return count>1;
}
