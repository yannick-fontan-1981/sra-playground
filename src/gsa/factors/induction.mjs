// Compare a role against the other occupants of the *same* scene. A long
// game or a crowd of identical tiles should not dominate the prior. The
// dictionary contains predicates, never the roster, a raster or an action.
import {descriptive} from './scene.mjs';
export const roles=['translated','addressed','approached','reached','responded'];
export const features=Object.keys(descriptive({a:1,b:1,area:1,scale:1,margin:0,count:1,copies:1,
  comparable:1,repeats:1,encloses:[],neighbors:new Set(),smallNeighbors:[],largeNeighbors:[]}));
if(features.length>30)throw Error('Expand the fact mask before adding predicates');
export const describe=t=>encode(descriptive(t),features);
export function encode(d,vocabulary){
  let mask=0;
  for(let j=0;j<vocabulary.length;j++)if(d[vocabulary[j]])mask|=1<<j;
  return mask;
}
export function contrasts(scene,subjects){
  const yes=[],no=[];
  for(const t of scene.objects){
    t.facts??=describe(t);
    (subjects.has(t.i)?yes:no).push(t.facts);
  }
  if(!yes.length||!no.length)return;
  return {yes,no};
}
export function balanced(cases){
  const byFeature=new Map();
  for(const {yes,no} of cases){
    for(const [i,list] of [no,yes].entries())for(const mask of list){
      if(!byFeature.has(mask))byFeature.set(mask,[0,0]);
      byFeature.get(mask)[i]+=1/(list.length*cases.length);
    }
  }
  return [...byFeature].map(([mask,[neg,pos]])=>({mask,neg,pos})).sort((a,b)=>a.mask-b.mask);
}
const impurity=(x,y)=>x+y===0?0:2*x*y/(x+y);
function mass(rows){
  let p=0,n=0;
  const positive=new Set(),negative=new Set();
  for(const t of rows){
    p+=t.pos;n+=t.neg;
    if(t.pos>0)positive.add(t.source);
    if(t.neg>0)negative.add(t.source);
  }
  return {p,n,yes:positive.size,no:negative.size};
}
// A split must beat the unsplit account on multiple independent sources.
// Unknown conditions back off to the last replicated estimate.
export function induce(baskets,{depth=4,sources=3,penalty=.002,vocabulary=features}={}){
  const rows=baskets.flatMap((list,source)=>list.map(t=>({...t,source})));
  function grow(data,remaining,base){
    const {p,n,yes,no}=mass(data);
    let belief=(p+.25)/(p+n+.5);
    if((belief>.5&&yes<sources)||(belief<.5&&no<sources))belief=base;
    const node={belief:Math.round(belief*1000)/1000,yes,no};
    if(!remaining||!p||!n)return node;
    let best;
    const before=impurity(p,n),charge=penalty*(1+p+n);
    for(let j=0;j<vocabulary.length;j++){
      const positive=[],negative=[];
      for(const t of data)(t.mask&(1<<j)?positive:negative).push(t);
      if(!positive.length||!negative.length)continue;
      const a=mass(positive),b=mass(negative);
      if(Math.min(Math.max(a.yes,a.no),Math.max(b.yes,b.no))<sources)continue;
      const gain=before-impurity(a.p,a.n)-impurity(b.p,b.n);
      if(gain>charge&&(!best||gain>best.gain))best={gain,j,positive,negative};
    }
    if(best){
      node.test=vocabulary[best.j];
      node.then=grow(best.positive,remaining-1,node.belief);
      node.else=grow(best.negative,remaining-1,node.belief);
    }
    return node;
  }
  return grow(rows,depth,.5);
}
export function predict(tree,mask,proof,vocabulary=features){
  while(tree?.test){
    const j=vocabulary.indexOf(tree.test);
    if(j<0)throw Error('Unknown hypothesis');
    const yes=!!(mask&(1<<j));
    if(proof)proof.push((yes?'':'!')+tree.test);
    tree=yes?tree.then:tree.else;
  }
  return tree?.belief??.5;
}
export function readings(scene,models){
  for(const t of scene.objects){
    t.facts??=describe(t);
    t.ranks=Object.fromEntries(roles.map(role=>[role,predict(models[role],t.facts)]));
  }
  return scene;
}
export function checkPrior(models){
  if(!models||Object.keys(models).some(k=>!roles.includes(k)))throw Error('Unexpected role');
  for(const t of Object.values(models))checkTree(t,features);
  return models;
}
export function checkTree(root,vocabulary){
  function verify(t,d){
    if(d>6||!t||!Number.isFinite(t.belief)||t.belief<0||t.belief>1||!Number.isInteger(t.belief*1000))throw Error('Invalid belief');
    if(![t.yes,t.no].every(x=>Number.isSafeInteger(x)&&x>=0&&x<=1000))throw Error('Invalid support');
    if(t.test!=null){
      if(!vocabulary.includes(t.test)||Object.keys(t).length!==6)throw Error('Invalid condition');
      verify(t.then,d+1);verify(t.else,d+1);
    }else if(Object.keys(t).length!==3)throw Error('Unexpected payload');
  }
  verify(root,0);
  return root;
}
