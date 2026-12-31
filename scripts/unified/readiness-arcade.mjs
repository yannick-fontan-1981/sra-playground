// Replication and repair on U754, exposed. Every episode starts from M0.
// The solver is in a separate child without access to the comparison.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {existsSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {save} from './harness.mjs';
import {draw} from './access-arcade-draw.mjs';
import {study} from './access-arcade-study.mjs';
import {policies} from './readiness-trials.mjs';
import {sha} from './continuing-draw.mjs';

export const seed='5e48b13869823ebae462c315f5e1469da8fe282d';
export const list=['model','late','guard','early','reactive','first','direct','screen'];
export const settings=Object.fromEntries(list.map(name=>[name,policies[name]]));
function source(){
  const git=args=>execFileSync('git',args,{encoding:'utf8',windowsHide:true}).trim();
  assert.equal(git(['status','--porcelain','--untracked-files=all']),'');
  return git(['rev-parse','HEAD']);
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const file=process.argv[2];
  assert(file&&!existsSync(file));
  const before=source();
  const bases=draw(seed);
  const packet=await study(bases,list,3,settings);
  assert.equal(before,source());
  const out={source:before,node:process.version,seed,bases,settings,...packet};
  save(file,out);
  console.log('exposed',before,sha(out));
}
