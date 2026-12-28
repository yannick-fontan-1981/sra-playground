// Find equal frames and their repeated button lattice. Use the same
// transcription on the controls and on marks outside their frame.
// No template, screen direction or meaning is assigned to a silhouette.
import {indices as range} from './collections.mjs';
import {by,contains,grain,gcd,midpoint,scan} from './scene.mjs';
import {decompose} from './glyph-parts.mjs';
import {rim} from './printed-relations.mjs';

const key=JSON.stringify;
const greatest=xs=>xs.sort((a,b)=>b[1].length-a[1].length);

function* surfaces(s){
  const rings=s.all.filter(t=>!t.rectangular&&t.area===2*(t.a+t.b)-4&&
    rim(s.rows,{x:t.x,y:t.y,r:t.r,b:t.s})===t.color);
  for(const frames of by(rings,t=>t.shape).values()){
    if(frames.length<2)continue;
    const {a,b}=frames[0],w=a-2,h=b-2,d=gcd(w,h);
    for(let step=3;step<=d;step++){
      if(d%step||w<=step||h<=step)continue;
      const at=range(h/step).flatMap(j=>range(w/step).map(i=>[i,j]));
      const raw=frames.map(t=>at.map(([i,j])=>{
        const x=t.x+1+step*i,y=t.y+1+step*j,r=x+step-1,b=y+step-1;
        const frame=rim(s.rows,{x,y,r,b});
        return {i,j,frame,p:midpoint([x,y,r,b]),x,y,r,b};
      }));
      if(raw.some(row=>row.some(t=>t.frame==null)))continue;
      const [[paper,base],other]=greatest([...by(raw.flat(),t=>t.frame)]);
      if(other&&other[1].length>=base.length)continue;
      const cards=frames.map((t,k)=>{
        const tiles=raw[k].flatMap(t=>{
          const points=[];
          for(let y=t.y+1;y<t.b;y++)for(let x=t.x+1;x<t.r;x++){
            const c=s.rows[y][x];
            if(c!==paper)points.push([x,y,c]);
          }
          const glyph=decompose(points);
          if(!glyph)return [];
          const ink=glyph.slots.length===1?glyph.slots[0].address:undefined;
          return [{...t,glyph,ink,solid:ink!=null&&points.length===(step-2)**2}];
        });
        return {ink:t.color,box:t.bbox,tiles};
      });
      if(cards.some(c=>c.tiles.some(t=>!t.solid)))yield {cards,paper,step,w:w/step,h:h/step};
    }
  }
}

// Rejoin disconnected strokes through diagonal contacts, retaining
// the component geometry which a colour-independent comparison needs.
function exterior(s,cards,step){
  const outside=p=>!cards.some(t=>contains(t.box,p));
  const parts=s.all.filter(t=>outside(t.p));
  const seen=new Set(),objects=[];
  for(const t of parts){
    if(seen.has(t))continue;
    const group=new Set([t]),points=[];
    for(const m of group){
      seen.add(m);
      for(const [u,v]of m.mask){
        const x=m.x+u,y=m.y+v;
        points.push([x,y,m.color]);
        for(const dx of [-1,1])for(const dy of [-1,1]){
          const n=s.label([x+dx,y+dy]);
          if(n&&n!==m&&n.color===m.color&&outside(n.p))group.add(n);
        }
      }
    }
    const x=Math.min(...[...group].map(t=>t.x)),r=Math.max(...[...group].map(t=>t.r));
    const y=Math.min(...[...group].map(t=>t.y)),b=Math.max(...[...group].map(t=>t.s));
    const w=r+1-x,h=b+1-y;
    const glyph=Math.max(w,h)<=step?decompose(points):undefined;
    objects.push({ink:t.color,x,y,r,b,p:midpoint([x,y,r,b]),w,h,mass:points.length,glyph,solid:points.length===w*h});
  }
  return objects;
}

export function homology(cards,objects,{sameInk,opaque}={}){
  const form=t=>opaque?[t.glyph.patch.a,t.glyph.patch.b,t.glyph.patch.tokens.filter(x=>x!=null).length].join():t.refersTo??t.glyph.shape;
  const place=t=>key([t.i,t.j,t.glyph.shape]);
  const controls=by(cards.flatMap(t=>t.tiles.filter(q=>!q.solid)),place);
  const outside=by(objects.filter(t=>t.glyph&&!t.solid),form);
  return [...controls.values()].flatMap(buttons=>{
    const {glyph,i,j}=buttons[0];
    const sites=outside.get(form(buttons[0]))?.filter(t=>!sameInk||buttons.some(b=>b.ink===t.ink));
    if(!sites?.length)return [];
    return [{glyph,i,j,buttons,sites}];
  });
}

export function* panels(scene,options){
  const zoom=grain(scene);
  const s=zoom>1?scan(scene.rows.filter((_,y)=>y%zoom===0).map(r=>r.filter((_,x)=>x%zoom===0))):scene;
  for(const surface of surfaces(s)){
    const {cards,step}=surface;
    const objects=exterior(s,cards,step);
    const signs=homology(cards,objects,options);
    if(options?.aliases||signs.length||cards.some(c=>!c.tiles.length))yield {...surface,zoom,objects,signs,scene:s};
  }
}

export function hit(p,z){
  return p.map(v=>v*z+Math.floor(z/2));
}
