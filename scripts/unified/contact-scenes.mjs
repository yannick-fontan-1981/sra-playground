// Offline, prospective tasks. The task factory never runs in the student.
// Three distinct contact laws share one opening, palette and action menu.
import assert from 'node:assert/strict';

export const controls=[1,2,3,4];
export const laws=['ahead','behind','flank'];
export const views=['small','large'];
export const budget=32;
const n=5,area=n*n,rank=(a,b)=>a-b;
const heading=[null,[0,-1],[0,1],[-1,0],[1,0]];
const key=({actor,items})=>area*(actor*area+items[0])+items[1];
export const done=(scene,s)=>s.items.every((item,i)=>item===scene.goal[i]);
const range=n=>Array.from({length:n},(_,i)=>i);
function dice(seed){
  assert(Number.isSafeInteger(seed)&&seed>=0&&seed<=0xffffffff);
  let x=seed;
  return n=>{
    let v=x=(x+0x6d2b79f5)>>>0;
    v=Math.imul(v^(v>>>15),v|1);
    v^=v+Math.imul(v^(v>>>7),v|61);
    return Math.floor(((v^(v>>>14))>>>0)/2**32*n);
  };
}
function mix(n,toss){
  const a=range(n);
  for(let i=n-1;i>0;i--){
    const j=toss(i+1);
    [a[i],a[j]]=[a[j],a[i]];
  }
  return a;
}

function neighbour(p,dx,dy){
  const x=p%n+dx,y=Math.floor(p/n)+dy;
  return x<0||x>=n||y<0||y>=n?-1:y*n+x;
}
export function move(scene,law,s,d){
  const {items,actor}=s,[dx,dy]=heading[d];
  const next=neighbour(actor,dx,dy);
  if(next<0||next===scene.wall)return s;
  if(items.includes(next)&&law!=='ahead')return s;
  const source=law==='ahead'?next:law==='behind'?neighbour(actor,-dx,-dy):neighbour(actor,dy,-dx);
  if(!items.includes(source))return {actor:next,items};
  const end=neighbour(source,dx,dy);
  if(end<0||end===scene.wall||items.includes(end))return s;
  return {actor:next,items:items.map(t=>t===source?end:t).sort(rank)};
}

export function distance(scene,law,limit=budget){
  const seen=new Set([key(scene.start)]);
  let layer=[scene.start];
  if(done(scene,scene.start))return 0;
  for(let t=1;t<=limit&&layer.length;t++){
    const next=[];
    for(const a of layer)for(const d of controls){
      const b=move(scene,law,a,d);
      if(seen.has(key(b)))continue;
      if(done(scene,b))return t;
      seen.add(key(b));next.push(b);
    }
    layer=next;
  }
  return Infinity;
}
export function compose(seed){
  const toss=dice(seed);
  for(let trial=0;trial<10000;trial++){
    const [actor,a,b,c,d,wall]=mix(area,toss);
    const scene={wall,start:{actor,items:[a,b].sort(rank)},goal:[c,d].sort(rank)};
    const lengths=[];
    for(const law of laws){
      const h=distance(scene,law,14);
      if(h<6||h>14)break;
      lengths.push(h);
    }
    if(lengths.length!==laws.length)continue;
    return {...scene,lengths,inks:mix(16,toss).slice(0,6),x:toss(13),y:toss(13)};
  }
  throw Error('No admissible triple');
}

function draw(scene,view,{actor,items}){
  const [back,solid,floor,mark,piece,handle]=scene.inks;
  const rows=Array.from({length:64},()=>Array(64).fill(back));
  const stride=view==='small'?3:5,r=(stride-1)/2;
  for(let j=-1;j<=n;j++)for(let i=-1;i<=n;i++){
    const p=j*n+i,wall=j<0||j>=n||i<0||i>=n||p===scene.wall;
    for(let b=0;b<stride;b++)for(let a=0;a<stride;a++){
      const x=scene.x+(i+1)*stride+a,y=scene.y+(j+1)*stride+b;
      const u=Math.abs(a-r),v=Math.abs(b-r);
      let ink=wall?solid:floor;
      if(!wall){
        if(scene.goal.includes(p)&&u===r&&v===r)ink=mark;
        if(items.includes(p)&&u+v<=r)ink=piece;
        if(actor===p&&(u===v&&u<r||u+v===r&&Math.min(u,v)===0))ink=handle;
        // Keep the handle and payload visually distinct even at three pixels.
        if(actor===p&&a===r&&b===0)ink=floor;
      }
      rows[y][x]=ink;
    }
  }
  return rows;
}

export function materialize(scene,law,view){
  assert(laws.includes(law)&&views.includes(view));
  const history=[scene.start];
  let paid=0;
  function observe(){
    const s=history.at(-1);
    return {ids:[...controls],left:budget-paid,canUndo:history.length>1,
      rows:draw(scene,view,s),won:done(scene,s)};
  }
  function send({d}){
    const a=history.at(-1);
    assert(paid<budget&&!done(scene,a));
    if(d==='undo'){assert(history.length>1);history.pop()}
    else if(d==='reset')history.length=1;
    else{
      assert(controls.includes(d));
      history.push(move(scene,law,a,d));
    }
    paid++;
    return observe();
  }
  return {observe,send};
}

// Absorb winning histories and distribute each remaining state's mass
// uniformly over all four legal directions, including blocked moves.
export function uniform(scene,law){
  let layer=[{s:scene.start,mass:1}],won=0;
  for(let i=0;i<budget;i++){
    const later=new Map();
    for(const {s,mass}of layer)for(const d of controls){
      const t=move(scene,law,s,d);
      if(done(scene,t)){won+=mass/4;continue}
      const k=key(t),entry=later.get(k)??{s:t,mass:0};
      entry.mass+=mass/4;
      later.set(k,entry);
    }
    layer=[...later.values()];
  }
  assert(Math.abs(layer.reduce((a,t)=>a+t.mass,won)-1)<1e-9);
  return won;
}
