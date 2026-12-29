// Describe a proposed receiver from what is already visible when a
// part starts moving. No outcome, learned score or source family enters
// the encoder. Fragments and surfaces have independent descriptions.
import {at,unit,key,by} from './scene.mjs';
import {describeArrivals,arrivalFeatures} from './arrival.mjs';
import {cues} from './facets.mjs';
import {encode,predict,checkTree} from './induction.mjs';

export const surrounds=['solitary','minority','few','border','solid','likeBody','sharesInk',
  'free','access','surrounded','narrow','opposed','bend','trace','seen','sameRim','sameCore',
  'coreExposed','rimExposed','sparse','rareSurface','inset','paired','sameLayer','opposedLayer',
  'onlyShape','framed','repeatedInk','nearOthers','branch'];
export const receiverFeatures={site:cues,parts:arrivalFeatures,position:surrounds};
export function attributesOf(view,memory){
  const {m,ref,actor}=view;
  const part=new Map(describeArrivals(m,ref.tag).map(x=>[x.t,x.mask]));
  const ink=actor.fragments.find(t=>t.tag===ref.tag)?.tone;
  const groups=by(m.cells,c=>c.center);
  const area=m.cells.length;
  const rare=t=>!!t&&t.copies**2<area;
  const frequent=t=>!!t&&t.flat&&!rare(t);
  const open=t=>!!t&&(memory?.revealed.has(t.code)||memory?.entered.has(key(t.p))||t===actor);
  const desc=new Map();
  const revealed=[...(memory?.revealed??[])].flatMap(code=>m.classes.get(code)?.filter(t=>t.flat).map(t=>t.center)??[]);
  const floors=new Set(revealed);
  for(const t of m.cells){
    if(t===actor)continue;
    const near=unit.slice(1).map(v=>m.at(at(t.p,v)));
    const spaces=near.map(v=>frequent(v)||open(v));
    const n=spaces.filter(Boolean).length;
    const opposed=spaces[0]&&spaces[1]||spaces[2]&&spaces[3];
    const parents=near.filter(x=>x&&rare(x)&&x!==actor);
    const field=encode({solitary:t.copies===1,minority:rare(t),few:t.copies<=2,
      border:near.includes(undefined),solid:t.flat,likeBody:t.center===ink,sharesInk:t.ink.includes(ink),
      free:spaces.some(Boolean),access:n>=2,surrounded:n===4,narrow:n===1,opposed,bend:n===2&&!opposed,
      trace:open(t),seen:near.some(open),sameRim:t.rim===actor.rim,sameCore:t.center===actor.center,
      coreExposed:floors.has(t.center),rimExposed:floors.has(t.rim),sparse:!parents.length,
      rareSurface:t.flat&&rare(t),inset:t.enclosed&&t.center!==t.rim,paired:t.copies===2,
      sameLayer:near.some(c=>c?.rim===t.rim&&c.code!==t.code),
      opposedLayer:near.some(c=>c&&!c.flat&&c.rim===t.center&&c.center===t.rim),
      onlyShape:t.fragments.some(f=>m.signs.get(f.tag)?.length===1),framed:t.corners&&t.center!==t.rim,
      repeatedInk:groups.get(t.center).length>t.copies,nearOthers:parents.length>0,branch:n>=3},surrounds);
    desc.set(key(t.p),{site:t.mask,position:field,parts:part.get(t)??null});
  }
  return desc;
}
export function receiverPrior(prior){
  if(Object.keys(prior).length!==Object.keys(receiverFeatures).length)throw Error('Invalid receiver domains');
  for(const [k,names]of Object.entries(receiverFeatures))checkTree(prior[k],names);
  return prior;
}
export function recognitions(t,prior){
  const scores={};
  for(const [k,names]of Object.entries(receiverFeatures))scores[k]=t[k]==null?.5:predict(prior[k],t[k],null,names);
  return {...scores,mean:(scores.site+scores.position+scores.parts)/3};
}
