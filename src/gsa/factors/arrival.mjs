// A terminal interaction can depend on the parts of two objects. Draw
// all features from the same public chart. Never retain the palette,
// coordinates, terminal action or the identity of a particular picture.
import {encode} from './induction.mjs';
import {by,at,unit} from './scene.mjs';
import {emblems,unique} from './marks.mjs';
import {annotate} from './facets.mjs';

export const arrivalFeatures=['one','few','simple','newTone','distinctive','exposed','edge','accessible','junction',
  'floorCenter','floorEdge','rim','socket','window','full','rareForm','sharedTone','sharedInterior',
  'reversed','similar','contains','fits','sameInk','moreInk','slot','plug','lighter','sameSurface','recess','marked'];
export const prospectiveTiles=m=>annotate(m).cells.filter(t=>!t.flat||t.copies**2<=m.cells.length);
export function describeArrivals(m,tag){
  const pool=prospectiveTiles(m);
  if(pool.length<2)return [];
  const actor=unique(emblems(m),tag);
  const flat=by(m.cells.filter(t=>t.flat),t=>t.center);
  const support=new Set([...flat].filter(([,a])=>a.length**2>m.cells.length).map(([k])=>k));
  const local=actor?unit.slice(1).map(v=>m.at(at(actor.p,v))).filter(t=>t?.flat):[];
  const ground=new Set(local.map(t=>t.center).filter(c=>support.has(c)));
  if(!ground.size)for(const k of support)ground.add(k);
  const roles=new Map(),forms=new Map();
  for(const t of m.cells)for(const f of t.fragments){
    roles.set(f.tone,1+(roles.get(f.tone)??0));
    forms.set(f.form,1+(forms.get(f.form)??0));
  }
  const marked=t=>t.fragments.filter(f=>!support.has(f.tone));
  const positive=actor?marked(actor):[];
  const reference=actor?.ink??[];
  const from=actor?.lines.flat();
  const sameForm=(a,b)=>a.some(f=>b.some(h=>f.form===h.form));
  const toMask=(a,b)=>a?.every((x,j)=>!support.has(x)||support.has(b[j]));
  return pool.map(t=>{
    const around=unit.slice(1).map(v=>m.at(at(t.p,v)));
    const open=around.filter(k=>k?.flat&&ground.has(k.center)).length;
    const pieces=marked(t),colors=t.ink;
    const field=t.lines.flat();
    const inside=field.filter(x=>ground.has(x)).length;
    const center=ground.has(t.center),border=ground.has(t.rim);
    const frame=t.enclosed&&t.center!==t.rim;
    const intersection=pieces.filter(f=>reference.includes(f.tone));
    const attrs={
      one:t.copies===1,few:t.copies**2<=m.cells.length,simple:colors.length<=2,
      newTone:colors.some(c=>roles.get(c)===1),distinctive:colors.some(c=>roles.get(c)===t.copies),
      exposed:open>1,edge:around.includes(undefined),accessible:open>0,junction:open>2,
      floorCenter:center,floorEdge:border,rim:frame,socket:frame&&center,window:t.corners&&center,
      full:t.flat,rareForm:pieces.some(f=>forms.get(f.form)<=t.copies),
      sharedTone:!!intersection.length,sharedInterior:!!actor&&actor.center===t.center,
      reversed:!!actor&&t.corners&&t.rim===actor.center&&t.center===actor.rim,
      similar:sameForm(positive,pieces),contains:!!actor&&toMask(field,from),fits:!!actor&&toMask(from,field),
      sameInk:!!actor&&colors.length===reference.length&&colors.every(x=>reference.includes(x)),
      moreInk:!!actor&&colors.length>reference.length,
      slot:sameForm(positive,t.fragments.filter(f=>ground.has(f.tone))),
      plug:!!actor&&sameForm(pieces,actor.fragments.filter(f=>ground.has(f.tone))),
      lighter:!!actor&&inside>from.filter(x=>ground.has(x)).length,
      sameSurface:!!actor&&colors.some(k=>ground.has(k)&&reference.includes(k)),
      recess:inside>0&&inside<field.length/2,marked:!!pieces.length
    };
    return {t,mask:encode(attrs,arrivalFeatures),actor:t===actor};
  });
}
