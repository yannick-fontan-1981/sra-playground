import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { registerHooks } from 'node:module';
import { createSignalBackend } from '../../../../src/games/signal/backend.ts';
import { campaign } from '../../../../src/games/signal/round.ts';

const {benchmark} = JSON.parse(readFileSync(new URL('protocol.json',import.meta.url)));
let calls=0;
globalThis.countAdvance=()=>calls++;
const hooks=registerHooks({load(url,ctx,next) {
  if (!url.endsWith('/sic/conditional-choice.ts')) return next(url,ctx);
  const source=readFileSync(new URL(url),'utf8').replace(/export function advance[^\n]+\{/, '$& globalThis.countAdvance();');
  return {shortCircuit:true,format:'module-typescript',source};
}});
const {rankChoices,readChoices,freshBelief}=await import('../../../../src/sic/conditional-choice.ts');
hooks.deregister();
const inputs=[];
for(const code of ['RLAI','RSRV']) for(const [i,seed] of campaign.entries()){
  const backend=createSignalBackend(code,{level:i+1,seed,side:0});
  const scene=readChoices((await backend.dispatch({type:'load',code})).frame);
  for(const mode of ['direct','explore','fixed','adaptive','reversible'])
    inputs.push([scene,freshBelief(),mode,scene.energy+2,'origin']);
}
const times=[],digest=createHash('sha256');
for(let i=-benchmark.warmups;i<benchmark.rounds;i++){
  if(i===0)calls=0;
  for(const args of inputs){
    const start=performance.now(), ranking=rankChoices(...args), ms=performance.now()-start;
    if(i>=0)times.push(ms);
    if(i===0)digest.update(JSON.stringify(ranking));
  }
}
if(!calls)throw Error('Missing counter');
times.sort((a,b)=>a-b);
const percentile=p=>Number(times[Math.ceil(p*times.length)-1].toFixed(4));
console.log(JSON.stringify({inputs:inputs.length,decisions:times.length,hash:digest.digest('hex'),calls,
  medianMs:percentile(.5),p95Ms:percentile(.95),peakRssKiB:process.resourceUsage().maxRSS}));
