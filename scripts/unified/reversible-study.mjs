import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {existsSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {study} from './access-arcade-study.mjs';
import {save,read} from './harness.mjs';
import {apparatus} from './paired-surface.mjs';
import {exact} from './paired-surface-examiner.mjs';
import {draw,tasks} from './paired-surface-draw.mjs';
import {policies as settings,names as list} from './contingency-trials.mjs';
import {source as exposed} from './paired-surface-verdict.mjs';
import {sha} from './continuing-draw.mjs';

export {settings,list};
export const physics={apparatus,exact,tasks};
function seed(){
  const git=args=>execFileSync('git',args,{encoding:'utf8',windowsHide:true}).trim();
  assert.equal(git(['status','--porcelain','--untracked-files=all']),'');
  assert.match(git(['log','-1','--format=%s']),/^U760a /);
  return git(['rev-parse','HEAD']);
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [mode,file]=process.argv.slice(2);
  const bases=draw(exposed);
  if(mode==='example'){
    const result=await study(bases,['without','model','protect','bypass','single'],2,settings,
      {...physics,tasks:b=>tasks(b).filter((_,i)=>i===194||i===195)});
    for(const [n,v]of Object.entries(result.runs))console.log(n,JSON.stringify(v.rows[0].events.flatMap((e,i)=>
      e.uncertain||e.bypass?[{at:i+1,selected:e.command,bypass:e.bypass,pending:e.uncertain?.chosen,
        indicators:e.uncertain?.bounds.map(t=>[t.index,t.length,t.conditions.length]),dismissals:e.uncertain?.reasons}]:[])));
    console.log('development only',result.elapsed);
  }else{
    assert(mode==='revisit'&&file&&!existsSync(file));
    const source=seed();
    const r=await study(bases,list,3,settings,physics);
    assert.equal(seed(),source);
    const out={node:process.version,source,exposed,bases,settings,...r};
    save(file,out);
    assert.equal(sha(read(file)),sha(out));
    console.log('sealed',source,sha(out));
  }
}
