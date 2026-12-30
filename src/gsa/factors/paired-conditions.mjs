// Symmetric public descriptions of the same possible recipient in two
// different conditions. The changed mask indexes the common question,
// not which answer ought to hold. Exchanging the views exchanges the
// descriptions without supplying a time marker.
import {unit,move,at} from './scene.mjs';

export function differences(a,b){
  if(a.w!==b.w||a.h!==b.h)return;
  const marks=[];
  for(let y=0;y<a.h;y++)for(let x=0;x<a.w;x++)if(a.rows[y][x]!==b.rows[y][x])marks.push([x,y]);
  return marks;
}
const trueKeys=t=>Object.keys(t).filter(k=>t[k]);
const sum=(a,f)=>a.reduce((s,t)=>s+Number(f(t)),0);
const tone=t=>t.color;

export function circumstancesAt(scene,t,d,marks,point){
  if(!move(d)||!t?.bounded||t.copies!==1)return;
  const [a,b]=unit[d],area=t.area;
  const front=new Set(),edge=new Set(),touch=new Set();
  for(const [u,v]of t.mask){
    const p=[t.x+u,t.y+v];
    for(const dir of unit.slice(1)){
      const n=scene.label(at(p,dir));
      if(!n||n===t)continue;
      edge.add(n);
      if(dir===unit[d])front.add(n);
    }
  }
  for(const u of edge)for(const i of u.neighbors)touch.add(i);
  const around=new Set([...edge].map(tone)),ahead=new Set([...front].map(tone));
  const local={contacts:edge.size,materials:around.size,front:front.size,
    sameMaterial:[...front].some(u=>u.color===t.color),nearUnit:[...edge].some(u=>u.area<=area),
    enclosed:!!t.container,materialsInFront:ahead.size};
  // Anonymous structural counts. No state, action or time identifiers.
  const context={parts:scene.all.length,inks:scene.inks.size,bounded:scene.objects.length,
    singletons:sum(scene.objects,u=>u.copies===1),lines:sum(scene.objects,u=>u.a===1||u.b===1),
    mixed:sum(scene.objects,u=>!u.rectangular),population:scene.inks.get(t.color).length,
    mass:sum(scene.inks.get(t.color),u=>u.area),peers:scene.shapes.get(t.shape).length,
    siblings:scene.cells.get([t.a,t.b].join()).length};
  const some=new Set(),from=new Set(),total={marked:marks.length};
  const binding={};
  for(const k of ['bounded','edge','hollow','rare','single','broad','solid','interior','small','multiple',
    'surround','ambient','subpart','embedded','line','glyph','uniqueColour'])total[k]=0;
  for(const k of ['self','like','touching','inContact','front','nearColour','frontColour',
    'selectedTone','selectedPart','selectedShape']){
    binding[k]=0;binding['forward/'+k]=0;binding['aligned/'+k]=0;
  }
  const selected=point&&scene.label(point);
  for(const [x,y]of marks){
    const part=scene.label([x,y]);
    if(!part)continue;
    some.add(part);from.add(part.color);
    const sample={bounded:part.bounded,edge:part.margin===0,hollow:!part.rectangular,
      rare:part.count<=2,single:part.copies===1,broad:part.area>area,solid:part.rectangular,
      interior:part.margin>t.scale,small:part.area<area,multiple:part.copies>1,
      surround:part.encloses?.length,ambient:!part.bounded,subpart:part.outer,
      embedded:part.container,line:Math.min(part.a,part.b)===1,
      glyph:part.repeats>1&&part.copies===1,uniqueColour:scene.inks.get(part.color).length===1};
    for(const k of trueKeys(sample))total[k]++;
    const link={self:part.color===t.color,like:part.shape===t.shape,
      touching:edge.has(part),inContact:touch.has(part.i),
      front:front.has(part),nearColour:around.has(part.color),frontColour:ahead.has(part.color),
      selectedTone:part.color===selected?.color,selectedPart:part===selected,selectedShape:part.shape===selected?.shape};
    const forward=(2*x-t.x-t.r)*a+(2*y-t.y-t.s)*b>0;
    const aligned=a?y>=t.y&&y<=t.s:x>=t.x&&x<=t.r;
    for(const k of trueKeys(link)){
      binding[k]++;
      if(forward)binding['forward/'+k]++;
      if(aligned)binding['aligned/'+k]++;
    }
  }
  total.objects=some.size;total.colours=from.size;
  total.coverage=sum([...some],u=>u.area);
  total.partial=total.coverage>marks.length;
  total.replicated=sum([...some],u=>u.copies>1);
  total.qualified=sum([...some],u=>u.neighbors.size);
  return {local,context,material:total,relation:binding};
}
// Comparison between two descriptions is meaningful even if their
// absolute scale or pigment names change in another universe.
export function separations(x,y){
  const out={};
  for(const family of Object.keys(x).sort())for(const key of Object.keys(x[family]).sort()){
    const left=Number(x[family][key]),right=Number(y[family]?.[key]);
    if(!Number.isFinite(left)||!Number.isFinite(right))throw Error('Undefined comparison');
    if(left!==right)out[family+'/'+key]=Math.sign(right-left);
  }
  return out;
}
export function pairedConditions(x,y,t,d,marks=differences(x,y),point){
  const partner=y.kinds.get(t.kind);
  if(!marks||partner?.length!==1||t.copies!==1||partner[0].signature!==t.signature)return;
  const a=circumstancesAt(x,t,d,marks,point),b=circumstancesAt(y,partner[0],d,marks,point);
  if(!a||!b)return;
  return separations(a,b);
}
