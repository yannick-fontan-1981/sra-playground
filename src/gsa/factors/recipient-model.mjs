// Learn a relative likelihood inside one public menu. A set of correlated
// facts describes one option. They need not cast independent votes.
import {predicates} from './contribution-table.mjs';

const actions=['move','press','point'];
const types=actions.flatMap(a=>actions.map(b=>a+'.'+b));
const width=predicates.length;
const role=predicates.map(t=>t.startsWith('role/'));
const stride=4*width;
export const dimensions=(types.length+1)*stride;
export function factors({kind,base,end,change},mode,flat=false){
  const channel=types.indexOf(kind)+1;
  if(!channel)throw Error('Unknown public action type');
  const out=[];
  const include=(g,k)=>{
    if(!Number.isInteger(k)||k<0||k>=width)throw Error('Unknown role index');
    const x=width*g+k;
    out.push(x,x+stride*channel);
  };
  const observed=flat?base:end;
  if(mode==='initial'||mode==='full')for(const k of base)include(0,k);
  if(mode==='present'||mode==='observed'||mode==='full')
    for(const k of observed)if(mode!=='present'||role[k])include(1,k);
  if(!flat&&(mode==='changes'||mode==='full'))
    for(const k of change)include(k>0?2:3,Math.abs(k)-1);
  return out;
}
export function linear(weights,row){
  let s=0;
  for(let i=0;i<row.length;i++)s+=weights[row[i]];
  return s;
}
export function encodeReceiver(model){
  if(model.length!==dimensions)throw Error('Invalid receiver dimensions');
  const cells=[];
  for(const [i,w]of model.entries()){
    if(!Number.isFinite(w)||Math.abs(w)>8)throw Error('Invalid receiver effect');
    if(w)cells.push([i,w]);
  }
  return cells;
}
export function decodeReceiver(cells){
  const weights=new Float64Array(dimensions);
  if(!Array.isArray(cells)||cells.length>dimensions)throw Error('Invalid receiver');
  let previous=-1;
  for(const t of cells){
    if(!Array.isArray(t)||t.length!==2)throw Error('Invalid cell');
    const [i,w]=t;
    if(!Number.isInteger(i)||i<=previous||i>=dimensions||!Number.isFinite(w)||Math.abs(w)>8||!w)
      throw Error('Invalid parameter');
    weights[i]=w;previous=i;
  }
  return weights;
}
