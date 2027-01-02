// Sealed K+ wrapper for F only. No second message and no external answer
// between forming the offer and committing the command. No extra search.
import './closed.mjs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {dirname,resolve} from 'node:path';
import {digest,sum} from './admissions.mjs';
import {student,seal} from './relay.mjs';
const {sources,checkSource,publishRoom}=await import('../transmission/room.mjs');
const hash=x=>createHash('sha256').update(x).digest('hex');
const script='scripts/unified/readiness/opening-duty.mjs';
const dir='src/gsa/knowledge/common/';
export async function rooms(){
  const main=await student(),root=dirname(main.dir),entry=main.entry;
  const {files}=await sources(true);
  const listing=()=>[...files].map(([p,s])=>[p,hash(s)]).sort();
  assert.equal(digest(listing()),seal);
  for(const p of [script,...['steering','initiative','commitment-window'].map(n=>dir+n+'.mjs')]){
    const s=readFileSync(p,'utf8').replaceAll('\r\n','\n');
    checkSource(p,s);
    if(files.has(p))assert.equal(String(files.get(p)),s);
    else files.set(p,s);
  }
  const original=String(files.get(entry));
  const apply=(s,a,b)=>{assert.equal(s.split(a).length,2);return s.replace(a,()=>b)};
  const bundle={main};
  for(const rule of ['proof','paid']){
    const started=performance.now();
    let s=apply(original,'let admission;',`let admission,opening=true;
const {steering}=await import('../../../src/gsa/knowledge/common/steering.mjs');
const {retain,willing}=await import('../readiness/opening-duty.mjs');`);
    const anchor='if(!proposal){channel.stop();return report}';
    s=apply(s,anchor,anchor+`
    let admissionProof;
    if(opening){
      opening=false;
      const {before,proof}=model.trace();
      const evidence=steering(proof.project);
      const reason=retain('${rule}',evidence,proof.cost.branches);
      admissionProof={evidence,reason,branches:proof.cost.branches,preview:sealed([before,proof])};
      if(!willing(reason)){
        channel.stop();
        return {admissionProof,before,cost:proof.cost};
      }
    }`);
    s=apply(s,'return {command,commitment:last,prior:', 'return {admissionProof,command,commitment:last,prior:');
    files.set(entry,s);
    const l=listing(),key=digest(l),path=resolve(root,key);
    publishRoom(root,path,files,l);
    const bytes=sum([...files.values()],s=>Buffer.byteLength(s));
    bundle[rule]={dir:path,entry,manifest:{seal:key,listing:l,source:seal,bytes},ms:performance.now()-started};
  }
  return bundle;
}
