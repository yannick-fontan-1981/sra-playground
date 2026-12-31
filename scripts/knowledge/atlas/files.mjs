// Offline discovery only. The runtime index never scans a directory.
import {readdirSync,readFileSync} from 'node:fs';
const dir=new URL('../../../src/gsa/knowledge/atlas/',import.meta.url);
const examples=new URL('../../../tests/knowledge/atlas/',import.meta.url);
export const paths=['world','reasoning','mobilization'].flatMap(f=>
  readdirSync(new URL(f+'/',dir)).filter(x=>x.endsWith('.mjs')).sort().map(x=>f+'/'+x));
export async function readAtlas(filter=''){
  const forms=[],probes=new Map();
  for(const path of paths.filter(p=>p.includes(filter))){
    const block=(await import(new URL(path,dir))).default;
    const specs=JSON.parse(readFileSync(new URL(block[0].topic+'.json',examples),'utf8'));
    if(block.length!==Object.keys(specs).length)throw Error('Unmatched fixture '+path);
    for(const f of block){
      if(probes.has(f.id)||!specs[f.id.split('.').at(-1)]?.length)throw Error('Fixture '+f.id);
      forms.push(f);probes.set(f.id,specs[f.id.split('.').at(-1)]);
    }
  }
  return {forms,probes};
}
