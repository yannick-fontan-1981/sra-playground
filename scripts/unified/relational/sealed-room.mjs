// Reuse the same audited publisher and permission boundary as the native
// student. Only the explicitly listed reasoning modules enter this room.
import assert from 'node:assert/strict';
import {readFileSync,realpathSync,lstatSync,mkdirSync,existsSync,writeFileSync} from 'node:fs';
import {resolve,dirname,relative,sep} from 'node:path';
import {createHash} from 'node:crypto';
import {checkSource,publishRoom,inspect} from '../transmission/room.mjs';
import {launch} from '../continuity/isolate.mjs';

const hash=s=>createHash('sha256').update(s).digest('hex');
const read=p=>readFileSync(p,'utf8').replaceAll('\r\n','\n');
const allowed=new Set(['node:fs','node:readline']);
export function closure(worker,names){
  const entry='scripts/unified/relational/'+worker+'.mjs';
  assert(/^[a-z-]+$/.test(worker));
  const files=new Map([[entry,read(entry)]]);
  for(const n of names){
    assert(/^[a-z-]+$/.test(n));
    const path='src/gsa/knowledge/common/'+n+'.mjs';
    let s=read(path);
    // Copy only the existing pure value operations into isolated
    // consumers. The rest of knowledge.mjs loads wider dependencies.
    if(n==='knowledge'){
      assert.equal(hash(s),'5fd0f6f3c78d7a463d3b8003cf772e508d33183354ed8e80e44356da57e7b426');
      s=s.split('\n').slice(39,51).join('\n')+'\n';
      assert(s.startsWith('export function immutable(')&&s.includes('export function canonical('));
    }
    // Only the pure operation on coordinate vectors crosses into C.
    // No knowledge of motion, game trajectory, or empirical map enters.
    if(n==='transfer-successors'){
      assert.equal(hash(s),'a71910181c83b0d66af6950c7834cf796c13eb6b50b908d7c15c66490c9e88b3');
      s=s.split('\n').slice(87,92).join('\n')+'\n';
      assert(s.startsWith('export function conjugate(')&&!s.includes('import'));
    }
    checkSource(path,s);files.set(path,s);
  }
  for(const [path,s]of files)for(const [,id] of s.matchAll(/^(?:import|export)[^;]*?\bfrom\s*['"]([^'"]+)['"]/gm)){
    if(path===entry&&allowed.has(id))continue;
    const p=relative('.',resolve(dirname(path),id)).split(sep).join('/');
    assert(id.startsWith('.')&&files.has(p),id);
  }
  return {entry,files};
}
export function room(worker,names){
  const {entry,files}=closure(worker,names);
  const listing=[...files].map(([p,v])=>[p,hash(v)]).sort();
  const seal=hash(JSON.stringify(listing));
  const root=resolve(realpathSync('../u-lab'),'relationships');
  mkdirSync(root,{recursive:true});
  assert(!lstatSync(root).isSymbolicLink());
  const dir=resolve(root,seal),guard=resolve(root,'read-denied.mjs');
  if(!existsSync(guard))writeFileSync(guard,'void 0;\n',{flag:'wx'});
  assert.equal(read(guard),'void 0;\n');
  publishRoom(root,dir,files,listing);
  return {dir,entry,manifest:{seal,listing}};
}
export async function leased(bundle,params,procedure){
  inspect(bundle.dir,bundle.manifest.listing);
  const reader=await launch(bundle,params);
  try{
    const result=await procedure(reader);
    const performance=await reader.finish();
    return {result,performance};
  }finally{reader.abort()}
}
