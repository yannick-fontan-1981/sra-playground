import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {existsSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {study} from './access-arcade-study.mjs';
import {save,read} from './harness.mjs';
import {apparatus} from './paired-surface.mjs';
import {exact} from './paired-surface-examiner.mjs';
import {demo,draw,tasks} from './paired-surface-draw.mjs';
import {policies} from './destination-trials.mjs';
import {sha} from './continuing-draw.mjs';

export const list=['model','single','position','without','watch','first','direct','permuted'];
export const settings=Object.fromEntries(list.map(k=>[k,policies[k]]));
export const physics={apparatus,exact,tasks};
function seed(){
  const git=args=>execFileSync('git',args,{encoding:'utf8',windowsHide:true}).trim();
  assert.equal(git(['status','--porcelain','--untracked-files=all']),'');
  assert.match(git(['log','-1','--format=%s']),/^U758a /);
  return git(['rev-parse','HEAD']);
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [mode,file]=process.argv.slice(2);
  if(mode==='example'){
    const result=await study(demo(),list,2,settings,physics);
    console.log('development only',result.elapsed);
  }else{
    assert(mode==='draw'&&file&&!existsSync(file));
    const source=seed(),bases=draw(source);
    const r=await study(bases,list,3,settings,physics);
    assert.equal(seed(),source);
    const out={node:process.version,source,bases,settings,...r};
    save(file,out);
    assert.equal(sha(read(file)),sha(out));
    console.log('sealed',source,sha(out));
  }
}
