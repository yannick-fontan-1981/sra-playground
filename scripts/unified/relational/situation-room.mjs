// Room for generated histories only. The kernel is selected from the
// audited student graph. No scenario constructor or archive is published.
import assert from 'node:assert/strict';
import {realpathSync,mkdirSync,existsSync,lstatSync,readFileSync,writeFileSync} from 'node:fs';
import {relative,dirname,resolve,sep} from 'node:path';
import {createHash} from 'node:crypto';
import {sources,checkSource,publishRoom} from '../transmission/room.mjs';
export {leased} from './sealed-room.mjs';

const hash=v=>createHash('sha256').update(v).digest('hex');
const read=path=>readFileSync(path,'utf8').replaceAll('\r\n','\n');
export async function situationRoom(worker,extension){
  for(const k of [worker,...extension])assert(/^[a-z-]+$/.test(k));
  const entry='scripts/unified/relational/'+worker+'.mjs';
  const {files:approved}=await sources(true),files=new Map();
  for(const k of extension){
    const path='src/gsa/knowledge/common/'+k+'.mjs',v=read(path);
    if(approved.has(path))assert.equal(approved.get(path),v);
    checkSource(path,v);approved.set(path,v);
  }
  function include(path){
    if(files.has(path))return;
    assert(path===entry||path.startsWith('src/'));
    const source=path===entry?read(entry):approved.get(path);
    assert(source,path);
    files.set(path,source);
    for(const m of source.matchAll(/\b(?:import|export)(?!\s+type\b)[^;]*?\bfrom\s*['"]([^'"]+)['"]/g)){
      if(path===entry&&['node:fs','node:readline'].includes(m[1]))continue;
      assert(m[1].startsWith('.'),m[1]);
      include(relative('.',resolve(dirname(path),m[1])).split(sep).join('/'));
    }
  }
  include(entry);
  const listing=[...files].map(([path,content])=>[path,hash(content)]).sort();
  const seal=hash(JSON.stringify(listing));
  const root=resolve(realpathSync('../u-lab'),'relationships');
  mkdirSync(root,{recursive:true});
  assert(!lstatSync(root).isSymbolicLink());
  const dir=resolve(root,seal),guard=resolve(root,'read-denied.mjs');
  if(!existsSync(guard))writeFileSync(guard,'void 0;\n',{flag:'wx'});
  publishRoom(root,dir,files,listing);
  return {dir,entry,manifest:{seal,listing}};
}
