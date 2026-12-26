// Approximate remaining work by role, supply, stance and destination.
// Other participants are allowed to help where their own surfaces permit.
// All prerequisites are rechecked by the forward model.
import {assignment} from './diverse-search.mjs';
const rev=[0,2,1,4,3];
function reachable(g,r){
  const surfaces=[...new Set([r.b,...r.walk])];
  for(let c of surfaces)for(let other of g.roles){
    if(other===r)continue;
    // Moving a block can disclose its former substrate.
    if(c===other.walk[0]&&!surfaces.includes(other.b))surfaces.push(other.b);
    if(c===other.a||c===other.b)for(let v of other.walk)if(!surfaces.includes(v))surfaces.push(v);
  }
  return surfaces;
}
function itinerary(g,r,p){
 const alternate=reachable(g,r);const d=new Int16Array(g.q.cells.length).fill(-1),queue=[p];
 d[p]=0;
 function possible(i){
  if(i<0)return false;
  const v=g.conditions[i]?.pass??g.start.v[i],h=g.homes[i];
  return alternate.includes(v)||h===r.b||h===r.a||r.walk.includes(h);
 }
 for(const i of queue)for(let j=1;j<=4;j++){
   const z=g.step[j][i];
   if(!possible(z))continue;
   if(d[z]<0){d[z]=d[i]+1;queue.push(z)}
 }
 return {d}
}
const man=(g,i,j)=>Math.abs(i%g.w-j%g.w)+Math.abs((i/g.w|0)-(j/g.w|0));

function cargoPaths(g,r,goal){
 const can=reachable(g,r),N=g.start.v.length;
 const free=g.start.v.map((v,i)=>v!==g.k.background&&(
   can.includes(g.conditions[i]?.pass??v)||r.walk.includes(g.homes[i])||g.homes[i]===r.a||g.homes[i]===r.b));
 const d=new Array(N).fill(Infinity),stand=[],f=new Array(N*5).fill(Infinity),queue=[];
 function relax(i,axis,c){
   if(c>=f[5*i+axis])return;
   f[5*i+axis]=c;queue.push(i*5+axis);
 }
 for(let k=1;k<=4;k++)if(free[g.step[k][goal]])relax(goal,k,0);
 const contact=Array.from({length:N},()=>[]);
 const traverse=(i,k)=>{
  if(contact[i][k])return contact[i][k];
  const init=g.step[k][i],group=[init];
  let w=new Int16Array(N).fill(-1);w[init]=0;
  for(let t of group)for(let h=1;h<=4;h++){
    const j=g.step[h][t];
    if(j!==i&&free[j]&&w[j]<0){
      w[j]=w[t]+1;group.push(j);
    }
  }
  return contact[i][k]=w;
 };
 for(const h of queue){
   let k=h%5,i=h/5|0,t=f[h];
   // Reverse one directed cargo displacement. A stance to the side
   // requires a detour that cannot cross the cargo.
   let j=g.step[r.push?k:rev[k]][i];
   if(!free[j])continue;
   let who=g.step[k][j];
   if(!free[who])continue;
   if(t+1<d[j]){d[j]=t+1;stand[j]=[]}
   if(t+1===d[j]&&!stand[j].includes(who))stand[j].push(who);
   let w=traverse(j,k);
   for(let m=1;m<=4;m++){
     let p=g.step[m][j];
     if(w[p]>=0)relax(j,m,t+1+.55*w[p]);
   }
 }
 d[goal]=0;return {d,stand};
}
export function guide(g){
 const roles=g.roles.map((r,j)=>{
  const homes=g.docks.filter(t=>t.dock===r.a).map(t=>({...t,...itinerary(g,r,t.i)}));
  const targets=g.bays.filter(t=>t.bay===r.b).map(t=>({...t,...cargoPaths(g,r,t.i)}));
  const source=g.start.v.flatMap((v,i)=>v!==g.k.background&&v>=0?[i]:[]);
  return {...r,j,homes,targets,source};
 });
 const far=g.w+g.h;
 return t=>{
  let score=0;
  for(let {j,b,homes,targets,source} of roles){
    const who=t.p[j];let need=0,near=far;
    if(targets.length){
      let items=[];
      for(let i of source)if((g.conditions[i]?.pass===b&&t.v[i]===g.conditions[i].gate)||t.v[i]===b||t.layer?.[i]===b||t.under?.[i]===b)items.push(i);
      const demand=targets.map(goal=>items.map(i=>{
        if(i===goal.i)return 0;
        return isFinite(goal.d[i])?goal.d[i]:far*2;
      }));
      for(let p of targets){
        if(t.v[p.i]===b||t.under?.[p.i]===b)continue;
        need++;
        for(let a=0;a<items.length;a++){
          let i=items[a];if(g.homes[i]===b)continue;
          if(p.stand[i])for(let u of p.stand[i])near=Math.min(near,man(g,u,who));
        }
      }
      score+=Math.min(assignment(demand,items.length),far*2*targets.length)*3;
    }
    if(need)score+=need*8+near*1.2;
    for(let p of homes)if(p.i!==who){
      let d=p.d[who]<0?man(g,p.i,who):p.d[who];
      score+=d*(need ? .4 : 2);
    }

  }
  return score;
 };
}
