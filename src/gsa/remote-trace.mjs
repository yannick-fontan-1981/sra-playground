// An identical neighbour translates without contact. A second instance
// vanishes while its *predicted landing* changes texture. The latter is
// not a second identity match. Keep the compound explanation tentative.
const site=p=>[p%64,p>>6].join();
const tile=(f,p)=>f.scene.tiles.get(site(p));
const mark=t=>t?.object&&!t.gate&&!t.plate&&!t.mirror&&!t.preview;
const same=(a,b)=>a?.length===b?.length&&a?.every((x,i)=>x===b[i]);
const radius=(a,b)=>Math.max(Math.abs(a%64-b%64),Math.abs((a>>6)-(b>>6)));
const remote=(a,b)=>Math.abs(a%64-b%64)+Math.abs((a>>6)-(b>>6))>1;
const glyph=(a,b)=>mark(a)&&mark(b)&&same(a.pixels,b.pixels);

export function jointTrace({actor,axis,before,after,field,prior}){
  const start=before.actors[actor];
  if(![1,-1,64,-64].includes(axis)||after.actors[actor]!==start+axis||
    radius(start,start+axis)!==1||after.actors.some((p,i)=>i!==actor&&p!==before.actors[i]))return;
  const intact=[],changed=[];
  for(const p of before.loads){
    const q=p+axis;
    if(!remote(p,start)||radius(p,q)!==1||after.loads.includes(p)||before.loads.includes(q)||
       before.actors.includes(q)||after.actors.includes(q))continue;
    const source=tile(prior,p),original=tile(prior,q),arrival=tile(field,q);
    if(!mark(source)||!original||!arrival||(!original.uniform&&!original.passable)||mark(tile(field,p)))continue;
    if(after.loads.includes(q)&&glyph(source,arrival))intact.push(p);
    else if(original.uniform&&!after.loads.includes(q)&&!arrival.uniform&&!arrival.plate&&!arrival.gate&&
      !arrival.preview&&!arrival.mirror&&!arrival.object)changed.push(p);
  }
  if(intact.length!==1)return;
  const witness=intact[0];
  const matches=changed.filter(p=>glyph(tile(prior,p),tile(prior,witness)));
  if(matches.length!==1)return;
  const companion=matches[0];
  // Never enlarge the radius on the strength of the ambiguous change.
  const span=radius(start,witness);
  if(radius(start,companion)>span)return;
  return {span,witness,companion,axis};
}

export class RemoteTrace {
  constructor(knowledge){
    this.k=knowledge;
    this.claims=new Map();
    this.paths=new WeakMap();
  }
  observe(e){
    const {role,ref,source,before,after,prior,field,actor,axis}=e;
    const t=jointTrace(e);
    if(t){
      const id=this.k.expect({subject:role,relation:'joint-displacement',object:t.span,scope:'universe',
        when:{noncontact:true,kind:'repeated load'},alternative:'coincidence or spontaneous transformation'});
      this.k.justify(id,true,{kind:'remote-trace',source,ref,...t});
      this.claims.set(role,id);
      return;
    }
    const claim=this.range(role);
    if(!claim||![1,-1,64,-64].includes(axis))return;
    const start=before.actors[actor];
    if(after.actors[actor]!==start+axis)return;
    // Test only unoccluded bodies with a free destination. A blocked
    // landing, a direct push or a surface change is inconclusive.
    for(const p of before.loads){
      if(!remote(start,p)||radius(start,p)>claim.span||radius(p,p+axis)!==1)continue;
      const a=tile(prior,p),b=tile(prior,p+axis);
      if(!mark(a)||!b?.uniform||!b.passable)continue;
      const stayed=after.loads.includes(p)&&glyph(a,tile(field,p))&&same(b.pixels,tile(field,p+axis)?.pixels);
      const moved=!after.loads.includes(p)&&after.loads.includes(p+axis)&&glyph(a,tile(field,p+axis));
      if(!stayed&&!moved)continue;
      this.k.justify(claim.id,moved,{kind:'remote-check',source,ref,p,axis});
    }
  }
  range(role){
    const id=this.claims.get(role);
    if(id&&this.k.status(id).state==='supported')return {id,span:this.k.meaning(id).object};
  }
  assign(steps,claims){
    const live=claims.filter(c=>steps.some(t=>t.actor===c.actor));
    if(!live.length)return;
    const inference={method:'joint-displacement',evidence:live};
    for(const step of steps)this.paths.set(step,inference);
  }
}
