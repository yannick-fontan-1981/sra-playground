import {pathToFileURL} from 'node:url';
import {read} from './harness.mjs';
import {publicCampaign} from './public-campaign.mjs';
import {population,laws} from './correspondence-reserve.mjs';
import {signature} from './correspondence-judge.mjs';
import {problems,windows} from './correspondence-silence.mjs';
import {asset} from './correspondence-verdict.mjs';
import {policies} from './deficit-revisit.mjs';

const {model,prior,timing,imagined,simple,first,pool,passive,direct,rigid,rebuild}=policies;
export const arms={model,prior,timing,imagined,simple,first,pool,passive,direct,rigid,rebuild,
  repeat:windows.repeat,specialist:null};
export const calibration='d6d6d6d6d6d6d6d6d6d6d6d6d6d6d6d6d6d6d6d6d6d6d6d6d6d6d6d6d6d6d6d6';
export function design(seed){
  const known=new Set(Object.values(problems).map(signature));
  for(const t of read(asset).plan.worlds)known.add(signature(t.spec));
  for(const t of population(calibration))known.add(signature(t.spec));
  const current=new Set();
  return population(seed).map(t=>{
    const hash=signature(t.spec),old=known.has(hash),duplicate=current.has(hash);
    current.add(hash);
    return {...t,hash,old,duplicate,overlap:old||duplicate};
  });
}
export const original={source:'8491a8fb3a267ec28b9800ceed83a4882696d59b',
  seed:'551c124c586cd72efc62d00cb06ce20139a74d53f72fbc94ec5176d924146fbc'};
export const {names,fingerprint,collect,run}=publicCampaign({arms,design,conditions:laws,original});
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
  await run(process.argv[2],process.argv[3],Number(process.argv[4]),process.argv[5]);