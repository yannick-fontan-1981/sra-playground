// Reconstruct the historical public reader from tracked sources. This
// loader is private to a development child. No evaluations or examples
// are retrieved through Git. Refuse source paths outside the allowlist.
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const revision='5ed49b8d5eed6533df53c833e6c0c0db76cdc551';
const pooled='gsa/knowledge/atlas/learner.mjs';
const instrument='854b6231f5ac48e9c0add97d41b10975164b6caf';
const git=args=>execFileSync('git',args,{windowsHide:true,maxBuffer:4096*1024});
const listing=git(['ls-tree','-r',revision,'--','src/gsa','src/logos-engine']);
const ids=new Map(listing.toString().trim().split('\n').flatMap(s=>{
  const m=/^100\d+ blob ([a-f\d]{40})\tsrc\/(.+)$/.exec(s);
  return m?[[m[2],m[1]]]:[];
}));
const encode=s=>Buffer.from(s.toString().replaceAll('\r\n','\n'));
const blob=s=>createHash('sha1').update('blob '+s.length+'\0').update(s).digest('hex');
const meter=git(['rev-parse',instrument+':src/'+pooled]).toString().trim();
export function moduleBytes(path,url,measured){
  assert(ids.has(path),path);
  const id=measured&&path===pooled?meter:ids.get(path);
  const local=encode(readFileSync(new URL(url)));
  const source=blob(local)===id?local:git(['cat-file','blob',id]);
  assert.equal(blob(source),id);
  return source;
}
