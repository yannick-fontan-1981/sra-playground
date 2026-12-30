import {factors,dimensions} from './recipient-model.mjs';
import {relationWords,axisGroup} from './lift-roles.mjs';

const channels=['move','press','point'];
const kinds=channels.flatMap(t=>channels.map(k=>t+'.'+k));
const width=relationWords.length;
const groups=relationWords.map((_,i)=>axisGroup(i));
export const capacity=dimensions+width*(kinds.length+1);
export function extend(record,relations,mode='joint'){
  const offset=1+kinds.indexOf(record.kind);
  if(!offset)throw Error('Unknown proposal type');
  const features=mode==='only'?[]:factors(record,'observed');
  if(mode==='baseline')return features;
  const full=mode==='joint'||mode==='only';
  let last=-1;
  for(const k of relations){
    if(!Number.isInteger(k)||k<=last||k>=width)throw Error('Invalid relation');
    last=k;
    if(!full&&groups[k]!==mode)continue;
    features.push(dimensions+k,dimensions+offset*width+k);
  }
  return features;
}
