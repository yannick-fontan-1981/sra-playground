// A region is described by its internal partition and the containment
// forest of the immediate components. Translation, palette and pixel
// area cannot identify a class here.
import {inside,midpoint} from './scene.mjs';
import {distinct,sameEncoding} from './collections.mjs';

export function nesting({byPart,parent},root){
  const cache=new Map(),visiting=new Set();
  function walk(node){
    if(cache.has(node))return cache.get(node);
    if(visiting.has(node))throw Error('Cycle in containment');
    visiting.add(node);
    const pockets=byPart.get(node)??[];
    const shape=pockets.map(g=>g.filter(x=>parent.get(x)===node).map(walk).sort()).map(v=>v.join('')).sort();
    const result='('+shape.map(s=>'['+s+']').join('')+')';
    cache.set(node,result);visiting.delete(node);
    return result;
  }
  return walk(root);
}
export function translateContours(source,subjects,target,queries){
  const index=new Map(),keys=[],needs=[],indices=[];
  for(const [i,s]of subjects.entries()){
    const word=nesting(source,s.subject),prior=index.get(word);
    if(s.implicit||s.label==null||prior!=null&&subjects[prior].label!==s.label)return;
    keys.push(word);
    if(prior==null)index.set(word,i);
  }
  for(const q of queries){
    const word=nesting(target,q.subject);
    if(!index.has(word))return;
    needs.push(word);indices.push(index.get(word));
  }
  const labels=indices.map(i=>subjects[i].label);
  if(distinct(labels).length<2)return;
  return {claim:{left:{field:'containment',op:'nesting'},keys,needs,indices,labels,
    coverage:distinct(indices).length},conflicts:0,alternatives:[]};
}

const disjoint=(a,b)=>a[0]>b[2]||a[1]>b[3]||a[2]<b[0]||a[3]<b[1];
const covers=(box,p)=>p[0]>=box[0]&&p[1]>=box[1]&&p[0]<=box[2]&&p[1]<=box[3];
export function boundaryCandidates(frame,members,examples,axis=0){
  if(examples.length<2||!members.length||axis!==0&&axis!==1)return [];
  const side=1-axis;
  const extent=(parts,k)=>[Math.min(...parts.map(t=>t.bbox[k])),Math.max(...parts.map(t=>t.bbox[k+2]))];
  const pattern=(parts,k)=>{
    const q=parts.map(t=>t.p[k]).sort((a,b)=>a-b);
    return q.slice(1).map((v,i)=>v-q[i]);
  };
  const gaps=distinct(examples.flatMap(t=>pattern(t.parts.flat(),axis)));
  if(!gaps.length||!pattern(members,axis).every(x=>x>0&&gaps.includes(x)))return [];
  if(!members.every(t=>t.p[side]===members[0].p[side]))return [];
  const box=frame.bbox,proposed=[];
  for(const {subject,parts}of examples){
    const points=parts.flat();
    if(!points.length||points.some(t=>t.p[side]!==points[0].p[side]))return [];
    // Each witnessed margin tuple stays joint, even if its four values
    // are not identical. Do not fill the gaps between two hypotheses.
    const next=[];
    for(const k of [0,1]){
      const [lo,hi]=extent(points,k),[min,max]=extent(members,k);
      next[k]=min-(lo-subject.bbox[k]);
      next[k+2]=max+(subject.bbox[k+2]-hi);
    }
    if(!inside(next,box)||members.some(t=>!inside(t.bbox,next))||
      examples.some(t=>!disjoint(next,t.subject.bbox))||proposed.some(t=>sameEncoding(t.bbox,next)))continue;
    proposed.push({bbox:next,p:midpoint(next),color:frame.color});
  }
  return proposed;
}
export function boundaryQuestion(alternatives,accessible){
  if(alternatives.length<2)return;
  let best;
  for(const point of accessible){
    const predictions=alternatives.map(t=>covers(t.bbox,point));
    const k=predictions.filter(Boolean).length;
    const gain=Math.min(k,predictions.length-k);
    if(gain&&(!best||gain>best.gain))best={point,predictions,gain};
  }
  return best;
}
export function ruleOut(alternatives,test,observed){
  if(!test||typeof observed!=='boolean')return alternatives;
  return alternatives.filter(t=>covers(t.bbox,test.point)===observed);
}

export function impliedFrame(frame,rows,axis,words){
  if(!words.groups.has(frame.color))return;
  const peers=rows.filter(t=>t.parts.length);
  const floating=rows.filter(t=>!t.parts.length).map(t=>t.subject);
  if(peers.length<2||floating.length<2)return;
  const shapes=new Set(peers.flatMap(t=>t.parts.flat().map(p=>p.shape)));
  if(floating.some(t=>!shapes.has(t.shape)))return;
  const choices=boundaryCandidates(frame,floating,peers,axis);
  if(!choices.length)return;
  const probes=choices.flatMap(({bbox:[x,y,r,s]})=>[[x,y],[r,s],[x,s],[r,y]]);
  return {choices,question:boundaryQuestion(choices,probes),peers,floating};
}
