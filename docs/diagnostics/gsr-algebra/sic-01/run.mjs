import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { PLAYGROUND_GAMES } from '../../../../src/games/playground-catalog.ts';

const [folder,arm,...requested]=process.argv.slice(2);
if(!['A','B'].includes(arm))throw Error('Specify A or B');
const all=['HDL3','HDL2','HDLE','SS13','SS15','SS14','SS12',...Array.from({length:10},(_,i)=>'SS'+(16+i))];
const queue=requested.length?requested:[...all];
const out=join(folder,arm);
mkdirSync(out,{recursive:true});
const refs=join(out,'references.json');
const budgets=Object.fromEntries(all.filter(c=>!['HDL2','HDL3'].includes(c)).map(c=>
  [c,Array(8).fill({actions:210,source:c==='HDLE'?'RS-10B HDLE cap':'RS-04 SS12-25 cap'})]));
if(!existsSync(refs))writeFileSync(refs,JSON.stringify(budgets),{flag:'wx'});
if(readFileSync(refs,'utf8')!==JSON.stringify(budgets))throw Error('Budget mismatch');
const preload=new URL('public.mjs',import.meta.url).href;
async function series(){
  while(queue.length){
    const code=queue.shift();
    if(!all.includes(code) || PLAYGROUND_GAMES.find(c=>c.code===code)?.levels!==8)throw Error(code);
    const file=join(out,code);
    // Only a scalar activation threshold leaves the control run.
    const startAfter=arm==='B'?JSON.parse(readFileSync(join(folder,'A',code))).levels:0;
    if(!Number.isInteger(startAfter))throw Error('Missing baseline '+code);
    if(existsSync(file) || existsSync(file+'.public'))throw Error('Existing run '+file);
    const start=Date.now();
    const p=spawn(process.execPath,['scripts/check-sic-chronological.mjs',code,'8',file,'1','sic'],{
      env:{...process.env,SIC_REPLAY_REFERENCES:refs,NODE_OPTIONS:'--import='+preload,GSA_ARM:arm,GSA_AFTER:String(startAfter)},
      stdio:['ignore','ignore','inherit'],windowsHide:true});
    const exit=await new Promise(resolve=>p.once('close',resolve));
    const run=existsSync(file)?JSON.parse(readFileSync(file)):{};
    writeFileSync(file+'.timing',JSON.stringify({start,end:Date.now(),exit}),{flag:'wx'});
    console.log(arm,code,run.levels,run.actions,run.reason??run.message,Math.round((Date.now()-start)/1000));
    if(exit || !run.levelStats)process.exitCode=1;
  }
}
await Promise.all(Array.from({length:Number(process.env.GSA_JOBS??4)},series));
