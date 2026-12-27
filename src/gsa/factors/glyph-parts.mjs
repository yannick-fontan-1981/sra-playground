// A glyph is an observed relation between strokes and variable pigments.
// Keep orientation, layout and the local bindings separate. Even two slots
// with equal areas can be told apart by their positions in this frame.
import {by,period,unit} from './scene.mjs';
import {form,orient} from './orbits.mjs';

const xy=([x,y])=>x+','+y;
const box=points=>{
  let l=Infinity,u=l,r=-l,b=r;
  for(const [x,y]of points){l=Math.min(l,x);u=Math.min(u,y);r=Math.max(r,x);b=Math.max(b,y)}
  return [l,u,r,b];
};

// A straight run ends at a change of pigment. Runs can share a junction.
// Single pixels survive even when no direction is justified.
function strokes(cells){
  const set=new Set(cells.map(xy)),out=[];
  for(const [x,y]of cells){
    for(const [dx,dy]of [[1,0],[0,1],[1,1],[1,-1]]){
      const has=(i,j)=>set.has(xy([x+i*dx,y+j*dy]));
      // Trace diagonals only across empty elbows. At an elbow
      // orthogonal strokes already explain the corner.
      const step=i=>has(i+1,i+1)&&(!dx||!dy||!has(i,i+1)&&!has(i+1,i));
      if(has(-1,-1)&&step(-1)||!step(0))continue;
      let n=2;while(step(n-1))n++;
      out.push([x,y,dx,dy,n]);
    }
    if(!unit.slice(1).some(([dx,dy])=>set.has(xy([x+dx,y+dy])))&&
       ![-1,1].some(dx=>[-1,1].some(dy=>set.has(xy([x+dx,y+dy])))))out.push([x,y,0,0,1]);
  }
  return out;
}
function pieces(points){
  const unvisited=new Map(points.map(p=>[xy(p),p])),parts=[];
  for(const [p,first]of unvisited){
    const cells=[first];unvisited.delete(p);
    for(const [x,y]of cells)for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++){
      const k=xy([x+dx,y+dy]);
      if(unvisited.has(k)){cells.push(unvisited.get(k));unvisited.delete(k)}
    }
    const [l,u,r,b]=box(cells),mask=cells.map(([x,y])=>[x-l,y-u]).sort(([x,y],[i,j])=>y-j||x-i);
    const runs=strokes(mask);
    parts.push({at:[l,u],size:[r-l+1,b-u+1],mass:mask.length,
      shape:mask.map(xy).join('/'),strokes:runs});
  }
  return parts;
}
function bind(patch){
  const slots=new Map();
  const tokens=patch.tokens.map(c=>{
    if(c==null)return -1;
    if(!slots.has(c))slots.set(c,slots.size);
    return slots.get(c);
  });
  return {addresses:[...slots.keys()],shape:form({...patch,tokens})};
}
export function decompose(points){
  if(!points.length)return;
  const pixels=new Map();
  for(const p of points){
    const [x,y,ink]=p;
    if(!Number.isSafeInteger(x)||!Number.isSafeInteger(y)||ink==null||
       (pixels.has(xy(p))&&pixels.get(xy(p))!==ink))return;
    pixels.set(xy(p),ink);
  }
  const [l,u,r,b]=box(points),w=r-l+1,h=b-u+1;
  if(w*h>65536)return;
  const pixel=(x,y)=>pixels.get(xy([x+l,y+u]));
  const scale=period(w,h,pixel),a=w/scale,z=h/scale;
  const tokens=Array.from({length:a*z},(_,i)=>pixel((i%a)*scale,Math.floor(i/a)*scale));
  const patch={a,b:z,tokens};
  const {addresses,shape}=bind(patch);
  const places=new Map(addresses.map((v,i)=>[v,i]));
  const contacts=new Map(),cells=[];
  for(const [i,c]of tokens.entries()){
    if(c==null)continue;
    const x=i%a,y=Math.floor(i/a),k=places.get(c);
    cells.push([x,y,c]);
    for(const [dx,dy]of [unit[2],unit[4]]){
      if(x+dx>=a||y+dy>=z)continue;
      const j=places.get(tokens[i+dx+dy*a]);
      if(j==null||j===k)continue;
      const id=[k,j,dx,dy].join();
      contacts.set(id,(contacts.get(id)??0)+1);
    }
  }
  const slots=[...by(cells,t=>t[2])].map(([address,group])=>({address,parts:pieces(group)}));
  const joins=[...contacts].map(([id,count])=>[...id.split(',').map(Number),count]);
  return {origin:[l,u],scale,shape,slots,joins,patch};
}

// Explicitly choose an equivalence group. A rotation of a figure is
// sometimes a different sign, and can also exchange its arguments.
export function orientedReading(glyph,transform){
  return bind(orient(glyph.patch,transform));
}

export function tokenPoints(t){
  return t.tokens.flatMap((value,i)=>value<0?[]:[[i%t.a,Math.floor(i/t.a),value]]);
}

// Recover an attested smaller sign and the exact additional strokes.
// Renaming an address is allowed. An embedding with incompatible bindings
// or several equally close placements is ambiguous.
export function constituent(sign,core){
  const {a:w,b:h,tokens:m}=sign.patch,{a,b,tokens:n}=core.patch;
  if(a>w||b>h||core.slots.length!==sign.slots.length)return;
  const smaller=n.filter(t=>t!=null).length;
  if(!smaller||smaller>=m.filter(t=>t!=null).length)return;
  const variants=[];
  for(let y=0;y<=h-b;y++)for(let x=0;x<=w-a;x++){
    const alias=new Map(),included=new Set();
    for(const [i,c]of n.entries())if(c!=null){
      const k=(y+Math.floor(i/a))*w+x+i%a;
      if(m[k]==null||alias.has(c)&&alias.get(c)!==m[k])break;
      alias.set(c,m[k]);included.add(k);
    }
    if(included.size!==smaller||new Set(alias.values()).size!==alias.size)continue;
    const order=core.slots.map(s=>sign.slots.findIndex(v=>v.address===alias.get(s.address)));
    const extra=m.flatMap((t,i)=>t==null||included.has(i)?[]:
      [[i%w,Math.floor(i/w),sign.slots.findIndex(s=>s.address===t)]]);
    const offset=[x,y],distance=Math.abs(2*x+a-w)+Math.abs(2*y+b-h);
    variants.push({order,offset,extra,distance});
  }
  variants.sort((p,q)=>p.distance-q.distance);
  if(variants.length&&variants[0].distance!==variants[1]?.distance)return variants[0];
}

// Rendering the parts is useful when the same figure must be matched to
// a second surface with missing pixels. Junctions are emitted only once.
export function glyphCells(g){
  const cells=new Map();
  for(const {address,parts}of g.slots)for(const {at,strokes}of parts)
    for(const [x,y,dx,dy,n]of strokes)for(let j=0;j<n;j++){
      const a=at[0]+x+j*dx,b=at[1]+y+j*dy;
      cells.set(xy([a,b]),[a,b,address]);
    }
  return [...cells.values()];
}
