// Test resemblance before transferring a judgement. The learned
// vocabulary uses relations, never an absolute position or palette.
import {key,by,descriptive} from './scene.mjs';
import {lattice} from './figures.mjs';
import {turns} from './replacements.mjs';
import {describe,encode,checkTree} from './induction.mjs';

const rotations=turns();
const silhouette=(a,b,shape)=>{
  if(!shape)return String(a*b);
  const xy=shape.map(([x,y])=>[2*x+1-a,2*y+1-b]);
  return rotations.map(r=>xy.map(v=>key(r(v))).sort().join(':')).sort()[0];
};
const cache=new WeakMap();
export function homologous(t){
  if(cache.has(t))return cache.get(t);
  const form=silhouette(t.a,t.b,t.rectangular?undefined:t.mask);
  const id=[t.color,Math.min(t.a,t.b),t.scale,form].join('/');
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

// A change of size or orientation must not change the identity of
// a repeated symbol. Preserve holes and every pixel of its outline.
const normalCache=new WeakMap();
export function prototype(t){
  if(normalCache.has(t))return normalCache.get(t);
  const {a,b,pixels,w,scale}=lattice([t]);
  const boundary=Math.min(a,b)+'/'+Math.max(a,b);
  let contour=boundary;
  if(!t.rectangular){
    const points=[];
    for(let y=0;y<b;y++)for(let x=0;x<a;x++)if(pixels[(y*w+x)*scale]>=0)
      points.push([x,y]);
    contour+='/'+silhouette(a,b,points);
  }
  const traits=descriptive(t);
  delete traits.dot;delete traits.line;
  const context=Object.entries(traits).filter(([,v])=>v).map(([k])=>k);
  const adjacent=[...t.largeNeighbors,...t.smallNeighbors];
  const stamp={boundary,contour,context,neighbours:adjacent.map(x=>x.color).sort((x,y)=>x-y).join('/'),
    palette:new Set(adjacent.map(x=>x.color)).size,
    variety:t.repeats>t.copies,consistent:t.count===t.copies,
    band:t.copies===1?0:t.copies===2?1:2,
    degrees:t.neighbors.size};
  normalCache.set(t,stamp);
  return stamp;
}
export const dimensions=['sameInk','outline','pigmented','proportion','consistentGroup','repeatedMark',
  'commonType','sameBand','equallyFrequent','sameCopies','cohort','variety','bothSeries','bothSingle',
  'sameMargin','bothExterior','equallyEnclosed','bothInset','encloses','localTouches','likeContacts',
  'sameDegree','adjacentColours','localPalette','density','description','related','uniform','simplicity','peripheral'];
export function align(a,b){
  const p=prototype(a),q=prototype(b);
  let distance=0;
  for(const t of p.context)if(!q.context.includes(t))distance++;
  for(const t of q.context)if(!p.context.includes(t))distance++;
  const sameInk=a.color===b.color,outline=p.contour===q.contour;
  const repeated=a.copies>1&&b.copies>1;
  return encode({sameInk,outline,pigmented:sameInk&&outline,proportion:p.boundary===q.boundary,
    consistentGroup:p.consistent&&q.consistent,repeatedMark:repeated&&sameInk,
    commonType:p.consistent===q.consistent,sameBand:p.band===q.band,equallyFrequent:a.count===b.count,
    sameCopies:a.copies===b.copies,cohort:a.repeats===b.repeats,variety:p.variety===q.variety,
    bothSeries:repeated,bothSingle:a.count===1&&b.count===1,
    sameMargin:(a.margin===0)===(b.margin===0),bothExterior:a.outer&&b.outer,
    equallyEnclosed:!!a.container===!!b.container,bothInset:a.container&&b.container,
    encloses:!!a.encloses.length===!!b.encloses.length,localTouches:a.smallNeighbors.length===b.smallNeighbors.length,
    likeContacts:a.largeNeighbors.length===b.largeNeighbors.length,sameDegree:p.degrees===q.degrees,
    adjacentColours:p.neighbours===q.neighbours,localPalette:p.palette===q.palette,
    density:a.area*b.a*b.b===b.area*a.a*a.b,description:!distance,related:distance<=2,
    uniform:a.rectangular&&b.rectangular,simplicity:a.rectangular===b.rectangular,
    peripheral:(a.margin<a.scale)===(b.margin<b.scale)},dimensions);
}
