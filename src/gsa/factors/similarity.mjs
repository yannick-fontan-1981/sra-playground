// Test resemblance before transferring a judgement. The learned
// vocabulary uses relations, never an absolute position or palette.
import {key,by} from './scene.mjs';
import {turns} from './replacements.mjs';
import {describe,encode,checkTree} from './induction.mjs';

const rotations=turns();
const cache=new WeakMap();
export function homologous(t){
  if(cache.has(t))return cache.get(t);
  const xy=t.mask.map(([x,y])=>[2*x+1-t.a,2*y+1-t.b]);
  const forms=t.rectangular?[t.area]:rotations.map(f=>xy.map(p=>key(f(p))).sort().join(':'));
  const id=[t.color,Math.min(t.a,t.b),t.scale,forms.sort()[0]].join('/');
  cache.set(t,id);
  return id;
}
const centres=new WeakMap();
export function analogues(s,t){
  if(!centres.has(s))centres.set(s,by(s.objects,homologous));
  return centres.get(s).get(homologous(t))??[];
}

export const links=['sameInk','sameForm','sameKind','congruent','turn','sameExtent','sameMass',
  'sameScale','comparable','sameMultiplicity','sameFrequency','sameShapeCount',
  'sameEdge','sameInset','sameEnclosure','sameNeighbours','sameMarking','sameDegree','sameDensity',
  'sameDescription','closeDescription','aligned','near','adjacent','overlap','contained','sameSupport','contacts','sharedGroup','similarRim'];
const flags=new WeakMap();
function properties(t){
  if(!flags.has(t))flags.set(t,{signature:homologous(t),category:describe(t),
    adjacent:[...t.largeNeighbors,...t.smallNeighbors].map(x=>x.color).sort((a,b)=>a-b).join('/')});
  return flags.get(t);
}
function bits(mask){
  let n=0;
  for(;mask;mask&=mask-1)n++;
  return n;
}
export function compare(a,b,sharedScene=true){
  const A=properties(a),B=properties(b);
  // Use twice the centres. Pixel rounding can break reflection symmetry.
  const mx=Math.max(a.scale,b.scale);
  const x=a.x+a.r-b.x-b.r,y=a.y+a.s-b.y-b.s;
  const compatible=A.signature===B.signature;
  const matching=bits(A.category^B.category);
  const shared=sharedScene&&a.largeNeighbors.some(t=>b.largeNeighbors.includes(t));
  return encode({sameInk:a.color===b.color,sameForm:a.shape===b.shape,sameKind:a.kind===b.kind,
    congruent:compatible,turn:compatible&&a.shape!==b.shape,sameExtent:a.a===b.a&&a.b===b.b,
    sameMass:a.area===b.area,sameScale:a.scale===b.scale,comparable:Math.min(a.scale,b.scale)*2>=mx,
    sameMultiplicity:a.copies===b.copies,sameFrequency:a.count===b.count,sameShapeCount:a.repeats===b.repeats,
    sameEdge:(a.margin===0)===(b.margin===0),sameInset:!!a.container===!!b.container,
    sameEnclosure:!!a.encloses.length===!!b.encloses.length,sameNeighbours:A.adjacent===B.adjacent,
    sameMarking:a.smallNeighbors.length===b.smallNeighbors.length,sameDegree:a.neighbors.size===b.neighbors.size,
    sameDensity:a.rectangular===b.rectangular,sameDescription:!matching,closeDescription:matching<=2,
    aligned:!x||!y,near:Math.abs(x)+Math.abs(y)<=4*mx,
    adjacent:sharedScene&&a.neighbors.has(b.i),overlap:a.x<=b.r&&b.x<=a.r&&a.y<=b.s&&b.y<=a.s,
    contained:sharedScene&&(a.container===b||b.container===a),sameSupport:shared,
    contacts:sharedScene&&!!a.container&&a.container===b.container,sharedGroup:!!(a.copies>1&&b.copies>1),
    similarRim:Math.abs(a.margin-b.margin)<=mx},links);
}

export const channels=['live','idle','follow'];
export function validateAnalogy(models){
  if(!models||Object.keys(models).length!==channels.length||links.length>30)throw Error('Invalid set of analogies');
  for(const k of channels)checkTree(models[k],links);
  return models;
}
