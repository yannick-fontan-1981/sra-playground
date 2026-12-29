// A role may be marked on a copy of the whole layout, on its edge or
// by a repeated relation within it. Test conservation on a second public
// image before treating a changed pattern as a transport of tokens.
import {frames} from './lattice.mjs';
import {period,key,midpoint,contains,by,move} from './scene.mjs';
import {indices} from './collections.mjs';
import {same,assign} from './permutation.mjs';
import {opKey} from './effects.mjs';
const compare=(a,b)=>a[1]-b[1]||a[0]-b[0];
const bag=tokens=>JSON.stringify(tokens.slice().sort());
const distance=(p,q)=>Math.abs(p[0]-q[0])+Math.abs(p[1]-q[1]);
const groups=space=>{
  const points=space.members.map(space.place),pool=new Map(points.map((p,i)=>[key(p),i]));
  const groups=[];
  for(const [start,i]of pool){
    const members=[i];pool.delete(start);
    for(const j of members){
      const [x,y]=points[j];
      for(const p of [[x,y-1],[x,y+1],[x-1,y],[x+1,y]]){
        const k=key(p);
        if(pool.has(k)){members.push(pool.get(k));pool.delete(k)}
      }
    }
    if(members.length>=4&&members.length<=48)groups.push(members.map(i=>space.members[i]));
  }
  return groups;
};
function contents(s,box){
  const [x,y,r,b]=box;
  if(r>=s.w||b>=s.h||x<0||y<0)return;
  const a=r+1-x,h=b+1-y,g=period(a,h,(i,j)=>s.rows[y+j][x+i]);
  const tokens=[];
  for(let j=y;j<=b;j+=g)for(let i=x;i<=r;i+=g)tokens.push(s.rows[j][i]);
  return [a/g,h/g,tokens.join(',')].join('/');
}
function patch(s,boxes){return boxes.map(t=>contents(s,t))}
function decode(s,field){
  const a=patch(s,field.boxes).map(t=>field.alphabet.indexOf(t));
  if(!a.includes(-1))return a;
}
export const readField=(s,f)=>s&&decode(s,f);
export function charts(s){
  const out=[];
  for(const space of frames(s)){
    for(const members of groups(space)){
      const ordered=members.slice().sort((a,b)=>compare(a.p,b.p));
      const boxes=ordered.map(t=>t.bbox);
      const left=Math.min(...ordered.map(t=>t.x)),top=Math.min(...ordered.map(t=>t.y));
      const first=[left,top];
      const relative=ordered.map(t=>[t.x,t.y].map((v,j)=>(v-first[j])/space.step[j]));
      const size=[0,1].map(j=>1+Math.max(...relative.map(p=>p[j])));
      if(size.some(n=>n<2)||size[0]*size[1]>relative.length*2)continue;
      const points=relative.map(p=>p.map((x,j)=>2*x+1-size[j]));
      const before=patch(s,boxes),alphabet=[...new Set(before)];
      if(alphabet.length<2)continue;
      const start=first.map((x,j)=>x+Math.floor((space.size[j]-1)/2));
      const center=p=>p.map((x,j)=>Math.round(2*(x-start[j])/space.step[j])+1-size[j]);
      out.push({points,boxes,size,center,step:space.step,alphabet,
        types:ordered.map(t=>t.shape),shape:JSON.stringify(points),before,
        values:before.map(t=>alphabet.indexOf(t)),stock:bag(before)});
    }
  }
  return out;
}
function axes(s,f,axis){
  if(f.points.length!==f.size[0]*f.size[1])return [];
  const groups=[...by(indices(f.points.length),i=>f.points[i][axis]).values()];
  const colours=f.alphabet;
  if(groups.length!==colours.length||groups.length<2||groups.length>9||
    groups[0].length<2||groups.some((g,v)=>f.values.filter(x=>x===v).length!==g.length))return [];
  const costs=groups.map(g=>colours.map((_,v)=>g.filter(i=>f.values[i]!==v).length));
  const match=assign(costs),loss=match.reduce((s,c,i)=>s+costs[i][c],0);
  const result=[];
  const arrange=order=>{
    const target=f.points.map(()=>-1);
    groups.forEach((g,i)=>{for(const j of g)target[j]=order[i]});
    return target;
  };
  // A direction of grouping is provisional. Do not impose an arbitrary
  // order when there is a second equally good colour assignment.
  if(loss>0&&loss*3<=f.points.length){
    const alternative=match.some((v,i)=>{
      const other=costs.map(a=>a.slice());other[i][v]=f.points.length+1;
      return assign(other).reduce((s,t,j)=>s+other[j][t],0)===loss;
    });
    if(!alternative)result.push({name:'group',target:arrange(match),strength:.7,axis});
  }
  // Look for a row or column of aligned labels outside the field.
  const coloursOf=colours.map(t=>t.split('/')[2]);
  if(coloursOf.some(k=>k.includes(','))||new Set(coloursOf).size!==colours.length)return result;
  const stations=groups.map(g=>midpoint(f.boxes[g[0]])[axis]);
  const edge=f.boxes.map(t=>midpoint(t)[1-axis]);
  const left=Math.min(...edge),right=Math.max(...edge);
  const labels=s.objects.filter(t=>coloursOf.includes(String(t.color))&&
    (t.p[1-axis]<left-f.step[1-axis]/2||t.p[1-axis]>right+f.step[1-axis]/2)&&
    stations.includes(t.p[axis]));
  for(const group of by(labels,t=>t.p[1-axis]).values()){
    if(group.length!==groups.length)continue;
    const order=stations.map(p=>coloursOf.indexOf(String(group.find(t=>t.p[axis]===p)?.color)));
    if(order.includes(-1)||new Set(order).size!==order.length)continue;
    result.push({name:'axes',target:arrange(order),strength:1.2,axis,
      witness:group.map(t=>({p:t.p,ink:t.color}))});
  }
  return result;
}
function goals(s,n,f,fields){
  const result=new Map(),add=t=>{
    const k=t.target.join();
    if(k===f.values.join()||t.target.includes(-1))return;
    if(!result.has(k)||result.get(k).strength<t.strength)result.set(k,t);
  };
  for(const other of fields){
    if(other===f||f.stock!==other.stock||f.shape!==other.shape)continue;
    const target=decode(s,{boxes:other.boxes,alphabet:f.alphabet});
    if(!target||!same(other.before,patch(n,other.boxes)))continue;
    add({name:'portrait',target,strength:2,reference:other.boxes});
  }
  for(const j of [0,1])for(const g of axes(s,f,j))add(g);
  return [...result.values()].sort((a,b)=>b.strength-a.strength);
}
export function stillGoal(s,f,g){
  if(g.reference){
    const current=decode(s,{boxes:g.reference,alphabet:f.alphabet});
    return !!current&&same(current,g.target);
  }
  return !g.witness||g.witness.every(t=>s.label(t.p)?.color===t.ink);
}
export function fieldsInMotion(s,n){
  if(!n||n.w!==s.w||n.h!==s.h)return [];
  const fields=charts(s),out=[];
  for(const f of fields){
    const changed=patch(n,f.boxes);
    if(same(f.before,changed)||bag(changed)!==f.stock)continue;
    const targets=goals(s,n,f,fields);
    if(!targets.length)continue;
    const after=changed.map(t=>f.alphabet.indexOf(t));
    out.push({field:f,before:f.values,after,targets});
  }
  return out;
}
export function tools(s,f,c,menu,defended=[]){
  const controls=new Map();
  const add=(command,anchor,role)=>{
    const k=opKey(command);
    if(!controls.has(k))controls.set(k,{command,anchor,role});
  };
  for(const d of menu)if(move(d)||d===5)add({d},[0,0],'key');
  if(c.p){
    const i=f.boxes.findIndex(b=>contains(b,c.p));
    if(i>=0)for(const [j,box]of f.boxes.entries())add({d:6,p:i===j?c.p:midpoint(box)},f.points[j],'site');
    else{
      const t=s.label(c.p);
      const anchor=f.center(c.p);
      add(c,anchor,'instrument');
      const eligible=s.objects.filter(u=>u!==t&&t&&(u.shape===t.shape||u.a===t.a&&u.b===t.b&&u.area===t.area)&&
        !f.boxes.some(b=>contains(b,u.p))&&!defended.some(b=>contains(b,u.p)));
      eligible.sort((u,v)=>distance(t.p,u.p)-distance(t.p,v.p));
      for(const u of eligible.slice(0,32))add({d:6,p:u.point},f.center(u.p),'instrument');
    }
  }
  return [...controls.values()];
}
