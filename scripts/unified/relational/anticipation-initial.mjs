import {pathToFileURL} from 'node:url';
import {directory,seal,room,predictions} from './anticipation-log.mjs';
import {openings} from './anticipation-openings.mjs';

export const initial=directory+'U923b-before.json.gz';
export async function start(write=false){
  const frames=openings(),bundle=await room();
  const {record,performance}=await predictions(bundle,frames);
  const saved=seal(initial,{frames,...record},performance,write);
  console.log(saved.sealedAt,saved.hash,record.manifest.seal);
  for(const {forecast:f} of record.answers)
    console.log(f.choose,f.open,f.tested.map(v=>[v.pair,v.order,v.interaction.sign]),f.charge.branches);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
  await start(process.argv[2]==='--write');
