import {pathToFileURL} from 'node:url';
import {bases,conditions} from './correspondence-draw.mjs';
import {problems,windows} from './correspondence-silence.mjs';
import {signature} from './correspondence-judge.mjs';
import {policies} from './term-study.mjs';
import {publicCampaign} from './public-campaign.mjs';

export const arms={...windows,onehop:{...policies.onehop,responseWindow:'local'},
  rigid:{...policies.rigid,responseWindow:'local'},unbound:policies.prior,specialist:null};
export function design(seed){
  const used=new Set(Object.values(problems).map(signature));
  return bases(seed).map(t=>{
    const hash=signature(t.spec),overlap=used.has(hash);used.add(hash);
    return {...t,hash,overlap};
  });
}
export const {names,fingerprint,collect,run}=publicCampaign({arms,design,conditions});
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
  await run(process.argv[2],process.argv[3],Number(process.argv[4]),process.argv[5]);
