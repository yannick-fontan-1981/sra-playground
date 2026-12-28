// Passive V8 observer on a detached, already qualified pilot. Anonymous
// children get a random scratch filename, never a title or a target list.
import {Session} from 'node:inspector';
import {existsSync,readFileSync,writeFileSync,mkdirSync,mkdtempSync,rmSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {execFileSync,spawn} from 'node:child_process';
import {tmpdir} from 'node:os';
import {strict as assert} from 'node:assert';
import {randomUUID} from 'node:crypto';

const me=new URL(import.meta.url);
if(me.searchParams.has('out')&&process.send){
  const session=new Session();
  session.connect();
  session.post('Profiler.enable');
  session.post('Profiler.startPreciseCoverage',{callCount:true,detailed:false});
  process.once('disconnect',()=>{
    session.post('Profiler.takePreciseCoverage', (error,data)=>{
      if(error)throw error;
      const calls={};
      for(const s of data.result){
        const parts=s.url.split('/src/gsa/factors/');
        if(parts.length!==2)continue;
        const name=parts[1].replace(/\.mjs$/,'');
        for(const f of s.functions){
          if(!f.functionName||!f.ranges[0]?.count)continue;
          const key=name+'/'+f.functionName;
          calls[key]=(calls[key]??0)+f.ranges[0].count;
        }
      }
      writeFileSync(me.searchParams.get('out'),JSON.stringify(calls),{flag:'wx'});
      session.disconnect();
    });
  });
}else if(process.argv[1]&&pathToFileURL(process.argv[1]).href===me.href){
  const {read,save,digest,evidence}=await import('./harness.mjs');
  const [checkout,dest,cores='4',subset,panel]=process.argv.slice(2);
  const {rows,manifest}=read(panel??evidence+'U209n-milestones.json');
  if(panel){
    const allowed=read(evidence+'U209n-milestones.json').rows.filter(t=>t.won===t.levels);
    assert.equal(manifest.view,'native');
    assert(rows.every(t=>allowed.some(x=>x.code===t.code)));
  }
  const git=(...args)=>execFileSync('git',args,{cwd:checkout,encoding:'utf8',windowsHide:true}).trim();
  assert.equal(git('rev-parse','HEAD'),manifest.source);
  assert.equal(git('status','--porcelain'),'');
  const queue=rows.filter(t=>t.teacher||t.won===t.levels).filter(t=>!subset||subset.split(',').includes(t.code))
    .sort((a,b)=>b.cpuUs-a.cpuUs);
  assert(queue.length);
  mkdirSync(dest,{recursive:true});
  const root=mkdtempSync(join(tmpdir(),'measure-'));
  async function work(){
    while(queue.length){
      const r=queue.shift(),path=join(dest,r.code+'.json.gz');
      if(existsSync(path)){assert.equal(read(path).path,r.hash);assert.equal(read(path).source,manifest.source);continue}
      const folder=join(root,randomUUID());
      mkdirSync(folder);
      const p=new URL(me);p.searchParams.set('out',join(folder,'calls.json'));
      const code=await new Promise((resolve,reject)=>{
        const child=spawn(process.execPath,['--import='+p.href,'scripts/unified/panel.mjs','--worker',
          folder,JSON.stringify(manifest),r.code,'1'],{cwd:checkout,windowsHide:true,stdio:['ignore','ignore','inherit']});
        child.once('exit',resolve);child.once('error',reject);
      });
      assert.equal(code,0);
      const {receipt,sha256}=read(join(folder,'native',manifest.policy,r.code+'.json.gz'));
      assert.equal(digest(receipt),sha256);
      assert.equal(digest(receipt.steps),r.hash);
      const calls=read(join(folder,'calls.json'));
      assert(calls['agent/decide']>0);
      save(path,{code:r.code,source:manifest.source,path:r.hash,decisions:digest(receipt.unified.decisions),calls});
      rmSync(folder,{recursive:true,force:true,maxRetries:3});
      console.log(r.code,Object.keys(calls).length);
    }
  }
  const tasks=await Promise.allSettled(Array.from({length:Number(cores)},work));
  for(const task of tasks)if(task.status==='rejected')throw task.reason;
  rmSync(root,{recursive:true,force:true,maxRetries:3});
  assert.equal(git('rev-parse','HEAD'),manifest.source);
  assert.equal(git('status','--porcelain'),'');
}
