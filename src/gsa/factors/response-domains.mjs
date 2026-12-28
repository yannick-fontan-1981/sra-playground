// Adjacent fields can share a boundary. The pixels on that boundary
// need not be controlled by both neighbours. Enumerate both orientations
// per axis and let events choose a convention. Never infer an effect
// just because a component has a rectangular bounding box.
import {contains,by,key,taxicab} from './scene.mjs';
import {frames} from './lattice.mjs';

// Find actual closed contours through the component. A stem or a wire
// attached to a frame may extend its box without extending its interior.
export function rectangles(s,t,p){
 if(!contains(t.bbox,p)||t.rectangular||t.a<3||t.b<3)return [];
 const out=[],lines=[];
 const hit=(x,y)=>s.label([x,y])===t;
 for(let y=t.y;y<=t.s;y++){
   for(let x=t.x;x<=t.r;){
     if(!hit(x,y)){x++;continue}
     const left=x;
     while(x<=t.r&&hit(x,y))x++;
     if(x-left>=3&&left<=p[0]&&x>p[0])lines.push({y,left,right:x-1});
   }
 }
 for(const a of lines)for(const b of lines){
   if(a.y>p[1]||b.y<p[1]||b.y-a.y<2)continue;
   const l=Math.max(a.left,b.left),r=Math.min(a.right,b.right);
   let x0,x1;
   for(let x=l;x<=r;x++){
     let y=a.y;
     while(y<=b.y&&hit(x,y))y++;
     if(y<=b.y)continue;
     if(x<=p[0])x0??=x;
     if(x>=p[0])x1=x;
   }
   if(x1-x0>=2)out.push([x0,a.y,x1,b.y]);
 }
 return out.sort((a,b)=>(b[2]-b[0])*(b[3]-b[1])-(a[2]-a[0])*(a[3]-a[1]));
}
export function boundaries(s,p){
 const regions=[];
 const add=(name,box)=>{
   if(!contains(box,p))return;
   regions.push({name,box,test:q=>contains(box,q)});
 };
 const layers=s.objects.filter(t=>contains(t.bbox,p)).sort((a,b)=>a.a*a.b-b.a*b.b);
 for(const [j,t]of layers.entries()){
   const outer=rectangles(s,t,p)[0];
   if(outer)add('contour/'+j,outer);
   for(const {members,step:[dx,dy]}of frames(s)){
     if(!members.includes(t))continue;
     const starts=(lo,hi,width)=>[...new Set([lo,hi-width+1])];
     for(const [i,x]of starts(t.x,t.r,dx).entries())
       for(const [k,y]of starts(t.y,t.s,dy).entries())
         add('partition'+i+k+'/'+j,[x,y,x+dx-1,y+dy-1]);
   }
 }
 return regions;
}

// Keep all explanations consistent with the evidence. A proposed probe
// has value only if it can refute at least one possible explanation.
export function narrow(candidates,point,agrees){
 return candidates.filter(t=>Boolean(t.test(point))===agrees);
}
export function consensus(candidates,point){
 if(!candidates.length)return 'refuted';
 const votes=candidates.filter(h=>h.test(point)).length;
 return votes===candidates.length?'same':votes===0?'different':'uncertain';
}
export function division(scenarios,valueOf){
 const groups=by(scenarios,valueOf);
 const total=scenarios.length;
 if(!total)return {groups,worst:0,gain:0};
 const counts=Array.from(groups.values(),group=>group.length);
 return {groups,worst:Math.max(...counts),gain:total-counts.reduce((n,x)=>n+x*x,0)/total};
}
export function domains(s,p){
 const hypotheses=[];
 const propose=(name,test)=>{if(test(p))hypotheses.push({name,test})};
 const token=s.label(p);
 propose('global',()=>true);
 propose('pixel',q=>key(p)===key(q));
 propose('component',q=>s.label(q)===token);
 propose('tone',q=>s.label(q)?.color===token.color);
 propose('motif',q=>s.label(q)?.shape===token.shape);
 propose('column',q=>q[0]===p[0]);
 propose('row',q=>q[1]===p[1]);
 const layers=s.objects.filter(t=>contains(t.bbox,p)).sort((a,b)=>a.a*a.b-b.a*b.b);
 for(const [j,t]of layers.entries()){
   const [x,y,r,b]=t.bbox;
   propose('box/'+j,q=>contains(t.bbox,q));
   propose('stripX/'+j,([a])=>a>=x&&a<=r);
   propose('stripY/'+j,([,a])=>a>=y&&a<=b);
   for(const [axis,k]of ['x','y'].entries()){
     const u=t.p[axis];
     propose('half'+k+'/'+j,q=>contains(t.bbox,q)&&(q[axis]>=u)===(p[axis]>=u));
   }
   const peers=s.cells.get([t.a,t.b].join());
   if(peers?.length>1){
     const metric=q=>taxicab(t.p,q);
     propose('nearest/'+j,q=>peers.every(u=>taxicab(u.p,q)>=metric(q)));
   }
   for(const {members,step}of frames(s)){
     if(!members.includes(t))continue;
     propose('patch/'+j,q=>q.every((v,k)=>Math.abs(v-t.p[k])*2<=step[k]));
   }
 }
 return hypotheses;
}
export function contrast(s,point,bank,used){
 if(bank.length<2)return;
 const known=new Set(used.map(key));
 let best;
 for(let y=0;y<s.h;y++)for(let x=0;x<s.w;x++){
   const p=[x,y];if(known.has(key(p)))continue;
   const votes=bank.filter(h=>h.test(p)).map(h=>h.name);
   const split=Math.min(votes.length,bank.length-votes.length);
   if(!split)continue;
   const distance=taxicab(p,point),center=Number(key(s.label(p)?.point??[])===key(p));
   if(!best||best.split<split||best.split===split&&
     (best.center<center||best.center===center&&best.distance>distance))
     best={p,split,center,distance,votes};
 }
 return best;
}

// An address can cover a strict subset of its pitch. The sign showing
// an action and the region which receives it need not have the same
// extent. Each convention describes the two axes independently.
// Sparse cells and nonresponding/indistinguishable addresses are allowed.
const margins=['none','low','high','nearLow','nearHigh'];
const reach=(gap,side)=>{
  switch(side){
    case 'low':return [gap,0];
    case 'high':return [0,gap];
    case 'nearLow':return [Math.ceil(gap/2),Math.floor(gap/2)];
    case 'nearHigh':return [Math.floor(gap/2),Math.ceil(gap/2)];
    default:return [0,0];
  }
};
export function captureBoxes(boxes){
  if(!boxes.length)return [];
  const size=[0,1].map(k=>boxes[0][k+2]-boxes[0][k]+1);
  const pitch=size.map((width,k)=>{
    const values=[...new Set(boxes.map(t=>t[k]))].sort((a,b)=>a-b);
    const diffs=values.slice(1).map((v,i)=>v-values[i]);
    return diffs.length?Math.min(...diffs):width;
  });
  if(size.some((n,k)=>n<=0||pitch[k]<n||boxes.some(t=>
    t[k+2]-t[k]+1!==n||(t[k]-boxes[0][k])%pitch[k])))return [];
  const alternatives=[];
  for(const x of margins)for(const y of margins){
    const mask=[x,y].map((s,j)=>reach(pitch[j]-size[j],s));
    const bounds=boxes.map(([x,y,r,b])=>[x-mask[0][0],y-mask[1][0],r+mask[0][1],b+mask[1][1]]);
    alternatives.push({name:x+'/'+y,bounds,locate:p=>bounds.findIndex(t=>contains(t,p))});
  }
  return alternatives;
}
export function addressTest(candidates,p,effect=i=>i){
  const {groups,worst,gain}=division(candidates,t=>effect(t.locate(p)));
  const outcomes=[...groups.keys()];
  return {outcomes,worst,gain,...outcomes.length===1&&{prediction:outcomes[0]}};
}
export function addressUpdate(candidates,p,observed,effect=i=>i){
  return candidates.filter(t=>effect(t.locate(p))===observed);
}
export function addressProbe(candidates,points,{value,cost=()=>1}={}){
  let best;
  for(const p of points){
    const expense=cost(p);
    if(!Number.isFinite(expense)||expense<=0)continue;
    const test=addressTest(candidates,p,value);
    if(test.outcomes.length<2)continue;
    const score=test.gain/expense;
    if(!best||score>best.score||score===best.score&&test.worst<best.worst)
      best={p,...test,score};
  }
  return best;
}
