// A menu cannot by itself establish a consequence. Look for typed
// arguments on either side of repeated drawings, and for independent
// witnesses in the scene. Retain ambiguity rather than sorting by hue.
import {contains,taxicab} from './scene.mjs';
import {panels} from './setting-panels.mjs';
import {readingUnderCover} from './glyph-sight.mjs';

const single=xs=>xs.length===1?xs[0]:undefined;
const uniq=xs=>[...new Set(xs)];
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const one=xs=>single(uniq(xs));

function* axes(q){
  for(const a of ['i','j']){
    const b=a==='i'?'j':'i';
    const line=one(q.signs.map(t=>t[a]));
    if(line==null)continue;
    const ts=q.cards.flatMap(c=>c.tiles);
    for(const dir of [-1,1]){
      const domain=ts.filter(t=>dir*(t[a]-line)<0);
      const args=ts.filter(t=>dir*(t[a]-line)>0);
      if(!domain.length||!args.length||domain.some(t=>!t.solid))continue;
      if(!q.signs.every(x=>ts.some(t=>t[a]===line&&t[b]===x[b])))continue;
      yield {a,b,line,dir};
    }
  }
}
function span(parts){
  return [Math.min(...parts.map(t=>t.x)),Math.min(...parts.map(t=>t.y)),
    Math.max(...parts.map(t=>t.r)),Math.max(...parts.map(t=>t.b))];
}
function areas(q,axis){
  const {a,line,dir}=axis;
  const candidates=uniq(q.cards.flatMap(c=>c.tiles.filter(t=>dir*(t[a]-line)>0&&t.solid).map(t=>t.ink)));
  return candidates.flatMap(ink=>{
    const field=q.objects.filter(t=>t.ink===ink&&Math.min(t.w,t.h)>q.step);
    return field.length?[{ink,box:span(field)}]:[];
  });
}
const resides=(zones,p)=>single(zones.filter(z=>contains(z.box,p)))?.ink;

function representatives(q,zones){
  const actors=q.cards.map(t=>q.objects.filter(x=>x.ink===t.ink&&x.glyph&&resides(zones,x.p)!=null));
  const patterns=uniq(actors.flat().map(x=>x.glyph.shape));
  const shared=single(patterns.filter(k=>actors.every(xs=>xs.filter(t=>t.glyph.shape===k).length===1)));
  if(!shared)return;
  return actors.map(xs=>xs.find(t=>t.glyph.shape===shared));
}
const dimensions=q=>q.step-2;
function adjacent(q,drawing,zone){
  const size=dimensions(q),[x,y]=drawing.p;
  const near=q.objects.flatMap(t=>{
    if(!t.solid||t.w!==size||t.h!==size||t.ink===q.paper||!contains(zone.box,t.p))return [];
    const [u,v]=t.p,dist=taxicab(t.p,drawing.p);
    if((x!==u&&y!==v)||dist<size||dist>=2*size)return [];
    return [{ink:t.ink,p:t.p,d:[u-x,v-y]}];
  });
  if(near.length===1)return near;
  if(near.length===2&&near[0].d.every((x,i)=>x===-near[1].d[i]))return near;
}

function diagrams(q,axis,zones,prior,owners,options){
  const {b}=axis;
  const signs=q.signs.map(t=>({row:t[b],shape:t.glyph.shape,sites:t.sites}));
  for(const t of prior?.symbols??[])if(!signs.some(s=>s.row===t.row)){
    signs.push({row:t.row,shape:t.shape,sites:q.objects.filter(x=>x.glyph?.shape===t.shape)});
  }
  const entries=new Map(prior?.symbols.map(t=>[t.row,{...t}])??[]);
  if(uniq(signs.map(t=>t.row)).length!==signs.length)return;
  for(const {row,shape,sites} of signs){
    const old=entries.get(row);
    if(old&&old.shape!==shape)return;
    const records=sites.flatMap(t=>{
      const z=single(zones.filter(z=>contains(z.box,t.p)));
      if(!z)return [];
      const neighbors=adjacent(q,t,z);
      return neighbors?[{ink:z.ink,p:t.p,neighbors}]:[];
    });
    const arity=one(records.map(r=>r.neighbors.length));
    if(records.length===zones.length&&records.length===sites.length&&arity&&uniq(records.map(t=>t.ink)).length===records.length){
      entries.set(row,{row,shape,arity,records});
    }else if(!old){
      // An unpaired mark between named regions can connect them.
      const links=sites.map(t=>zones.filter(z=>{
        const [x,y,r,b]=z.box,[u,v]=t.p;
        return Math.max(x-u,u-r,y-v,v-b)<dimensions(q);
      }).map(z=>z.ink));
      if(links.length&&links.every(pair=>pair.length===2)&&uniq(links.flat()).length===zones.length)
        entries.set(row,{row,shape,arity:0,links});
    }
  }
  const symbols=[...entries.values()];
  if(!symbols.length||signs.some(t=>!entries.has(t.row)))return;
  const solids=q.objects.filter(t=>t.solid&&t.w===dimensions(q)&&t.h===dimensions(q));
  const covered=[];
  for(const s of symbols)for(const r of s.records??[])for(const n of r.neighbors){
    const previous=prior?.symbols.find(v=>v.shape===s.shape)?.records
      ?.find(t=>t.ink===r.ink)?.neighbors.find(v=>same(v.p,n.p));
    const cell={p:n.p,w:dimensions(q),h:dimensions(q)};
    const result=readingUnderCover(previous&&{...cell,ink:previous.ink},cell,
      solids,owners,{fresh:!prior?.live||options?.noCover});
    if(result?.ink!==n.ink)return;
    if(!result.observed)covered.push({p:n.p,ink:n.ink,by:result.by});
  }
  return {symbols,covered};
}

function fields(q,axis,zones,owners,symbols,prior){
  const {a,b,line,dir}=axis;
  const controls=q.cards.map((c,i)=>{
    const home=resides(zones,owners[i].p);
    const inputs=c.tiles.filter(t=>dir*(t[a]-line)<0);
    const marks=c.tiles.filter(t=>t[a]===line).map(t=>{
      const symbol=symbols.find(k=>k.row===t[b]&&k.shape===t.glyph.shape);
      const args=c.tiles.filter(x=>dir*(x[a]-line)>0&&x[b]===t[b]);
      return {...t,row:t[b],symbol,args};
    });
    if(marks.some(t=>!t.symbol)||uniq(inputs.map(t=>t.ink)).length!==inputs.length)return;
    return {who:c.ink,home,inputs,marks};
  });
  if(controls.some(t=>!t))return;
  const selection=uniq(controls.flatMap(c=>c.inputs.concat(c.marks))
    .map(t=>t.frame).filter(k=>k!==q.paper));
  if(selection.length>1)return;
  const on=selection[0]??prior?.on;
  if(selection.length&&prior?.on!=null&&on!==prior.on)return;
  for(const c of controls){
    const chosen=t=>t.frame===on;
    if(c.inputs.filter(chosen).length>1||c.marks.filter(chosen).length>1)return;
    c.item=c.inputs.find(chosen)?.ink;
    c.mark=c.marks.find(chosen)?.row;
    for(const m of c.marks){
      if(m.args.filter(chosen).length>1)return;
      if(!m.symbol.arity&&m.args.some(t=>!zones.some(z=>z.ink===t.ink)||t.ink===c.home))return;
      m.target=m.args.find(chosen)?.ink;
    }
  }
  for(const t of symbols){
    if(t.arity!==2)continue;
    const possibilities=[0,1].filter(d=>controls.every(c=>{
      const m=c.marks.find(m=>m.row===t.row);
      if(!m)return true;
      const operands=t.records.find(r=>r.ink===c.home)?.neighbors;
      return operands&&c.inputs.some(i=>i.ink===operands[d].ink)&&
        m.args.some(a=>a.ink===operands[1-d].ink);
    }));
    const from=single(possibilities)??prior?.symbols.find(x=>x.shape===t.shape)?.from;
    if(!possibilities.includes(from))return;
    t.from=from;
  }
  return {controls,on};
}

// Adjacent occupied or empty slots can share a connected component.
// Recover units from a verified tiling, never merely from total area.
function units(q){
  const n=dimensions(q),places=[];
  for(const t of q.scene.all){
    if(t.color===q.paper||t.a%n||t.b%n||t.area<(n*4-4)*(t.a/n)*(t.b/n))continue;
    const cells=[];
    for(let x=t.x;x<t.r;x+=n)for(let y=t.y;y<t.s;y+=n){
      const p=[x+(n>>1),y+(n>>1)];
      let full=true,hole=true;
      for(let i=x;i<x+n;i++)for(let j=y;j<y+n;j++){
        const edge=i===x||j===y||i===x+n-1||j===y+n-1;
        const ink=q.scene.rows[j][i];
        if(ink!==t.color)full=false;
        if(ink!==(edge?t.color:q.paper))hole=false;
      }
      if(full||hole)cells.push({p,ink:t.color,full});
    }
    if(cells.length===t.a*t.b/(n*n))places.push(...cells);
  }
  return places;
}
export function inventory(q,zones,symbols){
  const reserved=symbols.flatMap(t=>t.records?.flatMap(r=>r.neighbors.map(n=>n.p))??[]);
  const cells=units(q);
  return zones.map(({ink,box})=>{
    const sites=cells.filter(t=>contains(box,t.p)&&!reserved.some(p=>same(p,t.p)));
    return {ink,items:sites.filter(t=>t.full).map(t=>t.ink),places:sites.map(t=>t.p)};
  });
}

function* interpretations(q,prior,options){
  if(dimensions(q)<2)return;
  const names=q.cards.map(t=>t.ink);
  if(uniq(names).length!==names.length)return;
  if(prior&&!same(prior.identity,[q.w,q.h,q.step,names]))prior=undefined;
  for(const axis of prior?[prior.axis]:axes(q)){
    const zones=prior?.zones??areas(q,axis);
    if(zones.length<2)continue;
    const owners=representatives(q,zones);
    if(!owners)continue;
    const reading=diagrams(q,axis,zones,prior,owners,options);
    if(!reading)continue;
    const {symbols,covered}=reading;
    const f=fields(q,axis,zones,owners,symbols,prior);
    if(!f)continue;
    const stock=inventory(q,zones,symbols);
    if(f.controls.some(c=>c.inputs.some(t=>!stock.find(z=>z.ink===c.home)?.items.includes(t.ink))))continue;
    const memory={identity:[q.w,q.h,q.step,names],axis,zones,symbols,on:f.on};
    memory.live=true;
    yield {...f,memory,view:q,stock,owners,covered};
  }
}
export function ground(scene,prior,options){
  const forms=[];
  for(const q of panels(scene,options))forms.push(...interpretations(q,prior,options));
  return single(forms);
}
