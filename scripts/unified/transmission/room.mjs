// Examiner only. Reconstruct the *linked* U849 graph, stripping the
// proposal portions before any file is placed in the student directory.
import assert from 'node:assert/strict';
import {mkdirSync,readdirSync,readFileSync,writeFileSync,existsSync,lstatSync,realpathSync} from 'node:fs';
import {dirname,resolve,relative,sep} from 'node:path';
import {createHash} from 'node:crypto';
import {detached} from '../detached-model.mjs';
import {launch} from '../continuity/isolate.mjs';
import {policies} from '../retention-study.mjs';

const hash=x=>createHash('sha256').update(x).digest('hex');
const slash=p=>p.replaceAll(sep,'/');
const entry='scripts/unified/transmission/student.mjs';
const channel='src/gsa/factors/public-learner.mjs';
const read=p=>readFileSync(p,'utf8').replaceAll('\r\n','\n');
export const initialGraph='ebbea7e82595ea8bfcbfec39d4ed333f9e5354cf1aea3c8956179d9c751f982e';

export function checkSource(path,src){
  // There is one digest in canonical.ts. No calls to external services,
  // file system, dynamic loader, environment, generated code or clocks
  // other than the elapsed-time measurements of the reader are needed.
  src=src.replace(/^\s*\/\/.*$/gm,'');
  if(path==='src/logos-engine/canonical.ts')src=src.replace('globalThis.crypto.subtle.digest','digest');
  assert(!/(?:\bprocess\b|\bglobalThis\b|\b(?:fetch|eval|require|import|Function)\s*\(|import\.meta|\b(?:WebSocket|XMLHttpRequest|Deno|Bun)\b|['"\x60]node:)/.test(src),path);
}
const extendedGraph='774dee0fb289abaed112962687af6bf411d29eac4d341c91333c7994aa5e230c';
const extra=['lesson-contract','admitted-relations','relative-fields','signed-constraints','reflected-influence',
  'scaled-observations','episodic-stock','conditional-traversal','carried-discrepancy','reconsider-motion',
  'extended-lessons','separable-attributes','secondary-travel','symbol-neighbors',
  'temporal-discrepancy','temporal-path','temporal-means','recurring-site','carry-affordance','aperture','recover-view','situated-travel',
  'relay-fields','conditional-rows','conditional-fields','contextual-influence',
  'labelled-collections','descriptive-classes','applied-classes'];
export async function sources(extended=false){
  const {receipt}=await detached('term-inquiry');
  const graph=hash(JSON.stringify(receipt));
  assert.equal(graph,extendedGraph);
  const files=new Map([[entry,read(entry)],[channel,read(channel)]]);
  for(const [path,part] of Object.entries(receipt)){
    const full='src/'+path;
    let source=read(full);
    if(part.parts){
      assert.equal(hash(source),part.from);
      const lines=source.split('\n');
      source=part.parts.map(([a,b])=>lines.slice(a-1,b).join('\n')).join('\n');
    }
    assert.equal(hash(source),part.hash,path);
    files.set(full,source);
  }
  if(extended)for(const stem of extra){
    const path='src/gsa/knowledge/common/'+stem+'.mjs';
    assert(!files.has(path));files.set(path,read(path));
  }
  for(const [path,src]of files){
    if(path!==entry)checkSource(path,src);
    for(const m of src.matchAll(/\b(?:import|export)(?!\s+type\b)[^;]*?\bfrom\s*['"]([^'"]+)['"]/g)){
      if(path===entry&&['node:fs','node:crypto','node:readline'].includes(m[1]))continue;
      assert(m[1].startsWith('.'),m[1]);
      const dep=slash(relative('.',resolve(dirname(path),m[1])));
      assert(files.has(dep),dep);
    }
  }
  return {files,graph,receipt};
}

export function inspect(dir,listing){
  assert(!lstatSync(dir).isSymbolicLink());
  const tree=readdirSync(dir,{recursive:true,withFileTypes:true});
  assert(tree.every(e=>!e.isSymbolicLink()&&(e.isFile()||e.isDirectory())));
  const actual=tree.filter(e=>e.isFile()).map(e=>{
    const p=resolve(e.parentPath,e.name);
    return [slash(relative(dir,p)),hash(readFileSync(p))];
  }).sort();
  assert.deepEqual(actual,listing);
}
export async function isolate(extended=false){
  const start=performance.now(),{files,graph,receipt}=await sources(extended);
  const listing=[...files].map(([p,v])=>[p,hash(v)]).sort();
  const seal=hash(JSON.stringify(listing));
  const root=resolve(realpathSync('../u-lab'),'distillation');
  mkdirSync(root,{recursive:true});
  assert(!lstatSync(root).isSymbolicLink());
  const dir=resolve(root,seal);
  const guard=resolve(root,'read-denied.mjs');
  const dummy="export const probe='harmless';\n";
  if(!existsSync(guard))writeFileSync(guard,dummy,{flag:'wx'});
  assert.equal(read(guard),dummy);
  if(!existsSync(dir)){
    mkdirSync(dir);
    for(const [p,v]of files){
      const out=resolve(dir,p);
      assert(out.startsWith(dir+sep));
      mkdirSync(dirname(out),{recursive:true});
      writeFileSync(out,v,{flag:'wx'});
    }
  }
  inspect(dir,listing);
  const bytes=[...files.values()].reduce((s,v)=>s+Buffer.byteLength(v),0);
  return {dir,entry,manifest:{seal,listing,graph,receipt,bytes},ms:performance.now()-start};
}
export async function start(bundle,course){
  inspect(bundle.dir,bundle.manifest.listing);
  const payload={settings:policies.model};
  if(course&&Object.keys(course).length){
    assert.deepEqual(Object.keys(course).sort(),['controls','lessons']);
    payload.course=course;
  }
  return launch(bundle,payload);
}
