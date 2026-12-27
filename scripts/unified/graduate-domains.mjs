import {key,contains,taxicab} from '../../src/gsa/factors/scene.mjs';
export {domains,contrast,narrow as reduce,consensus as verdict} from '../../src/gsa/factors/response-domains.mjs';

// Freeze the controls before choosing any diagnostic interventions.
// A second occurrence probes a potential same-colour or same-shape law.
export function withheld(s,point,used){
 const known=new Set(used.map(key));
 const out=[];
 function offer(kind,q){
   if(!q||!s.label(q)||known.has(key(q)))return;
   known.add(key(q));out.push({kind,p:q});
 }
 const ref=s.label(point);
 const others=s.objects.filter(t=>t!==ref&&!contains(t.bbox,point)&&!known.has(key(t.point)));
 const near=(a,b)=>taxicab(a.point,point)-taxicab(b.point,point);
 offer('replica',others.filter(t=>t.kind===ref.kind).sort(near)[0]?.point);
 offer('analogue',others.filter(t=>t.shape===ref.shape).sort(near)[0]?.point);
 const [x,y]=point;
 offer('opposite',[s.w-1-x,s.h-1-y]);
 for(const [a,b]of [[-1,-1],[1,1],[-1,1],[1,-1]])offer('diagonal',[x+a,y+b]);
 return out;
}
