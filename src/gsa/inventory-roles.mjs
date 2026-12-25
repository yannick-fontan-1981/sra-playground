import {readIntentions} from './strategy.mjs';
import {inventoryPatch as patch,inventorySlots} from './resource-lab.mjs';
import {directions} from './law-program.mjs';

const allSame=a=>a.every(t=>t===a[0]);
export const stencil=(a,c)=>a.map(t=>Number(t===c)).join('');
export const flat=(x,y)=>[x,y].join();
export const inner=(v,n)=>v.filter((_,i)=>i%n&&i%n<n-1&&i>=n&&i<n*n-n);
export const outside=(v,n)=>v.filter((_,i)=>!(i%n)||i%n===n-1||i<n||i>=n*n-n);
export const frame=(g,r,k)=>patch(r,g.nodes.get(k),g.pitch);
function locateBar(r,m,slots){
  const margin=Math.min(...slots.map(t=>t.x))-(m.pitch>>1),bands=[];
  const y=Math.max(...[...m.nodes.values()].map(t=>t.y))+(m.pitch>>1)+1;
  for(let j=y;j<r.length;j++){
    const off=r[j][0];
    for(let i=1;i<margin;){
      const ink=r[j][i];let end=i+1;
      while(end<margin&&r[j][end]===ink)end++;
      if(ink!==off&&end-i>=m.pitch&&end<margin)bands.push({x:i,y:j,ink,shown:end-i,space:margin-i-1});
      i=end;
    }
  }
  if(bands.length===1)return bands[0];
}
function read(g,carry){
  const {rows:r,pitch:n,nodes,origin}=g;
  const slots=inventorySlots(g,r);
  if(!slots.length||slots.length>4||slots.some(t=>t.y!==slots[0].y))return;
  const meter=locateBar(r,g,slots);
  if(!meter)return;
  const body=frame(g,r,origin),wall=body[0],half=n>>1;
  if(!allSame(outside(body,n)))return;
  const plain=[...nodes.keys()].find(t=>t!==origin&&!g.targets.includes(t)&&!g.actions.has(t));
  if(!plain)return;
  const ground=frame(g,r,plain),floor=ground[n*half+half];
  if(!allSame(inner(ground,n))||floor===wall)return;
  const doors=[],tools=[],stations=[],required=new Set();
  for(const target of g.targets)if(frame(g,r,target)[n*half+half]!==floor)required.add(target);
  const first=nodes.get(origin);
  // An ornament can separate an object from the plain floor components.
  // Rescan the measured lattice and admit such an object by its mask.
  const candidates=[];
  for(let y=first.y%n;y<slots[0].y-n;y+=n)for(let x=first.x%n;x<r[0].length-half;x+=n){
    const k=flat(x,y);
    if(x<half||y<half||k===origin||g.targets.includes(k))continue;
    const v=patch(r,{x,y},n);
    if(g.actions.has(k)){
      if(v.every((c,i)=>(i%n===half||Math.floor(i/n)===half)===(c===meter.ink))){
        stations.push(k);continue;
      }
      if(!v.includes(floor)&&v.includes(wall)&&new Set(v).size===2){
        doors.push({k,mask:stencil(v,wall),ink:v.find(t=>t!==wall)});continue;
      }
    }
    if(!v.includes(floor)||allSame(inner(v,n)))continue;
    const inks=[...new Set(v)].filter(c=>c!==wall&&c!==floor);
    if(inks.length&&inks.length<=2)candidates.push({k,x,y,inks,v});
  }
  if(!doors.length||doors.length>8||stations.length>8)return;
  for(const {k,x,y,inks,v}of candidates){
    const choices=inks.filter(c=>doors.some(t=>t.mask===stencil(v,c)));
    // A tool with no matching local lock can satisfy a marked receiver
    // and can be the only evidence about a later, occluded possession.
    const ink=choices.length===1?choices[0]:g.actions.has(k)&&inks.length===1?inks[0]:undefined;
    if(ink==null)continue;
    if(!nodes.has(k))nodes.set(k,{key:k,x,y});
    const tint=inks.find(c=>c!==ink);
    tools.push({k,ink,mask:stencil(v,ink),decorated:tint!=null,reusable:tint!=null,tint});
  }
  const hand=[];
  for(const slot of slots)if(slot.full){
    const decorated=slot.tint!==slot.rim;
    const earlier=carry.find(t=>t.decorated===decorated);
    if(earlier){
      hand.push(tools.length);
      tools.push({...earlier,k:null,fromEpisode:true});
    }else{
      const masks=[...new Set(doors.map(t=>t.mask))];
      hand.push(tools.length);
      tools.push({k:null,decorated,reusable:decorated,alternatives:masks,mask:masks[0]});
    }
  }
  if(!tools.length||tools.length>8||hand.length>1)return;
  const grid=new Map();
  for(const [k,{x,y}]of nodes)grid.set(k,directions.map(([dx,dy])=>flat(x+n*dx,y+n*dy)));
  if([...g.actions.keys()].some(k=>!stations.includes(k)&&!doors.some(t=>t.k===k)&&!tools.some(t=>t.k===k)))return;
  return {...g,slots,required,grid,body:inner(body,n),doors,stations,tools,wall,floor,ground,meter,hand,
    masked:slots.some(t=>t.full),initial:tools.map(t=>t.k)};
}
export function readInventory(rows,carry=[]){
  const choices=readIntentions(rows).filter(t=>t.kind==='prepare');
  if(choices.length===1)return read(choices[0],carry);
}
