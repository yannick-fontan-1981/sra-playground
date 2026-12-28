// Signed, portable preferences over predicted futures. Spatial
// relations concern the moving subjects and their potential recipients.
// A colour can be compared for equality but cannot be named by a vote.
import {unit,move,key,taxicab} from './scene.mjs';
import {contrast} from './scene-order.mjs';
import {progressFields} from './progress-signs.mjs';

export const approach=[
  'any','form','material','area','rare','unique','group','compact','outline','landmark','enclosed',
  'paired','novel','seen','match','different','aligned','target','singleForm','span'];
export const pathFields=[
  'direct','opposite','steered','distance','clear','newPosition','separation'];
export const motionFields=[...progressFields,approach.map(t=>'approach.'+t),pathFields.map(t=>'movement.'+t)];
function roles(r,t,visited){
  const same=t.color===r.color,like=t.shape===r.shape;
  return [true,like,same,t.area===r.area,t.count<=2,t.count===1,t.copies>1,
    t.rectangular,!t.rectangular,t.copies===1&&t.margin>0,!!t.container,
    t.count===2,!visited,visited,same&&like,!same&&!like,true,
    t.neighbors.size===1,t.repeats===1,t.scale===r.scale];
}
export function receivers(e,s,bodies){
  const ignore=new Set(bodies.map(r=>r.t.i));
  const sites=s.objects.filter(t=>!ignore.has(t.i));
  return bodies.map(({t:r})=>sites.map(t=>{
    const active=roles(r,t,!!e.visited.get(key(t.p)));
    return {t,active:active.flatMap((v,i)=>v?[i]:[])};
  }));
}
const lines=approach.indexOf('aligned');
export function outcome(e,edges,bodies,d,forecast,previous){
  const {features,next,uncertain}=forecast;
  const nearest=approach.map(()=>null);
  let distance=0,fresh=0,separation=0,steered=0;
  const centres=next.map(([x,y],i)=>{
    const {t}=bodies[i];
    return [2*(x-t.p[0])+t.x+t.r,2*(y-t.p[1])+t.y+t.s];
  });
  for(const [j,p]of next.entries()){
    const length=taxicab(bodies[j].t.p,p);
    distance+=length;
    if(length)steered++;
    fresh+=+!e.visited.get(key(p));
    for(let i=0;i<j;i++)separation+=taxicab(centres[i],centres[j]);
    for(const {t,active}of edges[j]){
      const dx=Math.abs(centres[j][0]-t.x-t.r),dy=Math.abs(centres[j][1]-t.y-t.s);
      for(const k of active){
        const v=-(k===lines?Math.min(dx,dy):dx+dy);
        if(nearest[k]==null||v>nearest[k])nearest[k]=v;
      }
    }
  }
  const back=move(previous)&&unit[previous][0]===-unit[d][0]&&unit[previous][1]===-unit[d][1];
  const journey=[+(previous===d),+!!back,steered,distance,+!uncertain,fresh,separation];
  return {features,extra:[nearest,journey]};
}
export function pair(a,b,orient){
  const x=a.features,y=b.features;
  const extra=motionFields.slice(progressFields.length);
  const [u,v]=orient([contrast(x,y),contrast(y,x)]);
  return [[...u,...contrast(a.extra,b.extra,extra)],[...v,...contrast(b.extra,a.extra,extra)]];
}

export function motionTerms(e,s,bodies,ready,history,previous){
  const edges=receivers(e,s,bodies);
  const projected=ready.map(([d,x])=>outcome(e,edges,bodies,d,x,previous));
  return projected.map((a,j)=>projected.map((b,k)=>j<k?pair(a,b,history):null));
}

// All opponents carry the same weight. A pair contributes equal and
// opposite support to its two sides. Ties are retained, never broken by
// a direction or the order in which the controls were presented.
export function tournament(terms,vote){
  const weights=terms.map(()=>0);
  for(let j=0;j<terms.length;j++)for(let k=j+1;k<terms.length;k++){
    const [a,b]=terms[j][k];
    const delta=vote(a)-vote(b);
    weights[j]+=delta;weights[k]-=delta;
  }
  return weights;
}
