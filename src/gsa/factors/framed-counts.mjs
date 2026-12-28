// Hypothesis from two public representations of a population. A register
// of individual marks must already account for every current member.
// The adjacent frame can require a multiset of marks or an attribute
// shared by all survivors. Nothing here prescribes a way to reach it.
import {inside,by} from './scene.mjs';
import {reserveRoles} from './material-flow.mjs';
import {applies} from './cohorts.mjs';

const signature=values=>JSON.stringify([...values].sort((a,b)=>a-b));
const readMarks=items=>items.map(t=>t.color).sort((a,b)=>a-b);
export function matchesPopulation(target,values){
  const list=[...values];
  if(!target||!list.length)return false;
  if(target.size!=null&&!applies(typeof target.size==='number'?{allowed:[target.size]}:target.size,list.length,Math.max(list.length,target.size?.max??0)))return false;
  if(target.allowed&&!list.every(c=>target.allowed.includes(c)))return false;
  if(target.roles&&reserveRoles(list,target.roles,(c,r)=>Array.isArray(r)?r.includes(c):r===c).status!=='reserved')return false;
  if(target.exact&&signature(list)!==signature(target.exact))return false;
  if(target.every!=null&&!list.every(c=>c===target.every))return false;
  return !!(target.exact||target.every!=null||target.size!=null||target.roles||target.allowed);
}

function rim(t){
  if(t.rectangular||t.a<3||t.b<3||t.area!==2*(t.a+t.b)-4)return false;
  return t.mask.every(([x,y])=>x===0||y===0||x===t.a-1||y===t.b-1);
}
function row(items,axis){
  const keys=items.map(t=>t.p[axis]).sort((a,b)=>a-b);
  const pitch=keys[1]-keys[0];
  return pitch>0&&keys.every((x,i)=>x===keys[0]+pitch*i);
}

// Restrict both readings to the same transverse band. Only accept
// separated encodings; a single narrow filled cell is ambiguous.
export function framedCounts(objects,population,attributes){
  if(population.length<2)return;
  const tally=signature(population),options=[];
  for(const box of objects.filter(rim)){
    const insideBox=objects.filter(t=>inside(t.bbox,box.bbox));
    if(!insideBox.length||insideBox.some(t=>!t.rectangular))continue;
    for(const k of [0,1]){
      const j=1-k,lo=box.bbox[j]+1,hi=box.bbox[j+2]-1;
      const band=t=>t.bbox[j]===lo&&t.bbox[j+2]===hi;
      const outside=objects.filter(t=>t.rectangular&&band(t)&&
        (t.bbox[k+2]<box.bbox[k]||t.bbox[k]>box.bbox[k+2]));
      for(const [shape,series] of by(outside,t=>t.shape)){
        if(series.length!==population.length||signature(readMarks(series))!==tally||
           !row(series,k))continue;
        const marks=insideBox.filter(t=>attributes.has(t.color));
        if(marks.length===0||!marks.every(band))continue;
        const width=box.bbox[k+2]-box.bbox[k]-1;
        const unit=series[0].bbox[k+2]-series[0].bbox[k]+1;
        if(width<=unit)continue;
        if(insideBox.length===1){
          if(marks[0].area!==width*(hi-lo+1))continue;
          options.push({every:marks[0].color});
        }else if(marks.every(t=>t.shape===shape)&&
                 new Set(insideBox.filter(t=>!attributes.has(t.color)).map(t=>t.color)).size===1){
          options.push({exact:readMarks(marks)});
        }
      }
    }
  }
  if(options.length===1)return options[0];
}
