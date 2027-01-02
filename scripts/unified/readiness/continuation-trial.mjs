import './closed.mjs';
import {pathToFileURL} from 'node:url';
import {rooms as source} from './reproject-trial.mjs';
import {build} from './continuation-acquisition.mjs';
import {runSeries} from './development-pairs.mjs';
export const flags=['omitMobileHistory','omitMaterialHistory','omitOrderHistory'];
const cross=(base,control)=>({...base,controls:{...base.controls,...control}});
export const rooms={careful:source.careful,quiet:source.quiet,
  once:cross(source.careful,{oneRevision:true}),direct:source.direct,
  untreated:source.old};
for(const name of ['active','silent']){
  for(let mask=0;mask<8;mask++)rooms[name+mask]=cross(source[name],
    Object.fromEntries(flags.filter((_,i)=>mask&(1<<i)).map(k=>[k,true])));
  rooms[name+'Paid']=cross(source[name],{suppressUse:true});
}
export const plan=['SS08','SS18'].flatMap((code,i)=>{
  const names=Object.keys(rooms);
  return names.map((_,j)=>({code,arm:names[(i+j)%names.length]}));
});
export const chamber='af2b29e035fca129b99b61db5b4f7865c80743f33fd35140b689bb36cd1c1b92';
export const scratch='../u-lab/U942-history/';
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
  await runSeries({url:import.meta.url,build,chamber,plan,rooms,scratch});
