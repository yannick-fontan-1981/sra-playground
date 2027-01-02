// Development host. Assemble a separate candidate from the verified
// student. Refuse silent edits, public-entry changes and external imports.
import './closed.mjs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {dirname,resolve,relative,sep} from 'node:path';
import {readFileSync} from 'node:fs';
import {digest,sum} from './admissions.mjs';
const {isolate,sources,checkSource,publishRoom}=await import('../transmission/room.mjs');
const hash=src=>createHash('sha256').update(src).digest('hex');
export const original='ee873e2611b2abed14a82ca444829e9c454059986d7c42d25e1f41145cc68253';
const domain='src/gsa/knowledge/common/',extra='src/gsa/knowledge/experiments/';

export async function workshop({include,flags,changes}){
  const started=performance.now(),main=await isolate(true);
  const {files}=await sources(true);
  const listing=()=>[...files].map(([p,s])=>[p,hash(s)]).sort();
  assert.equal(main.manifest.seal,original);assert.equal(digest(listing()),original);
  const changed=new Set();
  for(const stem of include){
    assert(/^[a-z-]+$/.test(stem));
    const p=extra+stem+'.mjs';
    assert(!files.has(p));changed.add(p);
    files.set(p,readFileSync(p,'utf8').replaceAll('\r\n','\n'));
  }
  assert(flags.every(v=>/^[a-z][a-zA-Z]*$/.test(v)));
  const edit=[...changes];
  if(flags.length)edit.push(['admitted-relations','const flags=[',
    'const flags=['+flags.map(v=>JSON.stringify(v)).join(',')+',']);
  for(const [stem,a,b] of edit){
    assert(/^[a-z-]+$/.test(stem));
    const p=domain+stem+'.mjs';
    assert(files.has(p));const s=String(files.get(p));
    assert.equal(s.split(a).length,2,stem+' mismatch: '+a);
    files.set(p,s.replace(a,()=>b));changed.add(p);
  }
  for(const p of changed){
    const src=files.get(p);checkSource(p,src);
    // A pre-existing call to the built-in serializer is not a game
    // identifier. Keep rejecting quoted labels and all other four-letter tokens.
    const body=src.replace(/^\s*\/\/.*$/gm,'').replace(/\bJSON(?=\.(?:parse|stringify)\()/g,'');
    assert(!/\b(?:[A-Z]{2}[0-9]{2}|[A-Z]{4})\b/.test(body),p);
    for(const m of src.matchAll(/\b(?:import|export)(?!\s+type\b)[^;]*?\bfrom\s*['"]([^'"]+)['"]/g)){
      assert(m[1].startsWith('.'));
      const dep=relative('.',resolve(dirname(p),m[1])).split(sep).join('/');
      assert(files.has(dep),dep);
    }
  }
  const l=listing(),seal=digest(l),root=dirname(main.dir),dir=resolve(root,seal);
  publishRoom(root,dir,files,l);
  return {dir,entry:main.entry,manifest:{seal,source:original,listing:l,
    changed:[...changed].sort(),bytes:sum([...files.values()],v=>Buffer.byteLength(v)),
    graph:digest(l.filter(([p])=>p.startsWith('src/')))},ms:performance.now()-started};
}
