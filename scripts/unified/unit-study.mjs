// Development only. No draw; all original problems are now exposed.
import {pathToFileURL} from 'node:url';
import {publicCampaign} from './public-campaign.mjs';
import {design as previous,arms as before,original as old} from './correspondence-challenge.mjs';
import {laws} from './correspondence-reserve.mjs';

const enrich=(key,extra={})=>({...before[key],terms:{...before[key].terms,inferUnit:true,...extra}});
export const arms={model:enrich('model'),previous:before.model,
  single:enrich('model',{singleUnit:true}),timing:enrich('timing'),
  simple:enrich('simple'),direct:enrich('direct')};
export const original={seed:old.seed,source:'89f6180645539ed03f000d734afb925bdbd35312'};
// One problem. Vary only the selected expression, the local response
// and its rendering. Never count these probes as independent tasks.
export const cfg={edges:[[0,[2,0],[0,2,1]],[0,[1,2],[1,0,0]],[1,[0,2,1],[1,2]],[1,[1,0,0],[0,1]]],
  input:[0,1,1,2,0,1],output:[1,2,0,1,1,2],modifies:'examples'};
export function design(seed){
  return previous(seed).concat(Array.from({length:8},(_,index)=>({
    family:'composed',index,spec:{...cfg,active:index}
  })));
}
export const conditions=family=>family==='composed'?['inverse','lag','compound','frozen']:laws(family);
export const {names,fingerprint,collect,run}=publicCampaign({arms,design,conditions,original});
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
  await run(process.argv[2],process.argv[3],Number(process.argv[4]),process.argv[5]);