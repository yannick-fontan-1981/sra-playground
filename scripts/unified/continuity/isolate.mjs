// Materialise the runtime closure only. No type-only modules, traces,
// source specialists, simulator, generator or scoring code belong here.
import {readFileSync,writeFileSync,mkdirSync,readdirSync,existsSync,realpathSync,lstatSync} from 'node:fs';
import {relative,resolve,dirname,sep} from 'node:path';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {createInterface} from 'node:readline';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';

const worker=survey=>survey?'scripts/unified/continuity/acquire.mjs':'scripts/unified/continuity/worker.mjs';
const allowed=/^(src\/gsa\/knowledge\/(atlas|common)\/|src\/gsa\/(world-schema|factors\/scene)\.mjs$|src\/logos-engine\/(v6-native-observer|canonical|bounded-weak-cache)\.ts$)/;
const local=p=>p.replaceAll(sep,'/');
const hash=x=>createHash('sha256').update(x).digest('hex');
export function closure(survey=false){
  const entry=worker(survey);
  const files=new Map();
  function visit(p){
    if(files.has(p))return;
    assert(p===entry||allowed.test(p),p);
    const source=readFileSync(p,'utf8').replaceAll('\r\n','\n');
    files.set(p,source);
    for(const m of source.matchAll(/^import(?!\s+type\b)[^;]*?\sfrom\s+['"]([^'"]+)['"]/gm)){
      if(m[1]==='node:readline')continue;
      assert(m[1].startsWith('.'),m[1]);
      visit(local(relative('.',resolve(dirname(p),m[1]))));
    }
  }
  visit(entry);
  return files;
}
export function isolate(survey=false){
  const start=performance.now(),files=closure(survey);
  const listing=[...files].map(([p,v])=>[p,hash(v)]).sort();
  const seal=hash(JSON.stringify(listing));
  const root=realpathSync('../u-lab');
  const dir=resolve(root,'continuity-'+seal.slice(0,24));
  if(!existsSync(dir)){
    mkdirSync(dir);
    for(const [p,source]of files){
      const q=resolve(dir,p);
      assert(q.startsWith(dir+sep));
      mkdirSync(dirname(q),{recursive:true});
      writeFileSync(q,source,{flag:'wx'});
    }
  }
  assert(!lstatSync(dir).isSymbolicLink());
  const contents=readdirSync(dir,{recursive:true,withFileTypes:true});
  assert(contents.every(v=>!v.isSymbolicLink()));
  const actual=contents.filter(v=>v.isFile()).map(v=>{
    const p=resolve(v.parentPath,v.name);
    return [local(relative(dir,p)),hash(readFileSync(p))];
  }).sort();
  assert.deepEqual(actual,listing);
  return {dir,entry:worker(survey),manifest:{seal,listing},ms:performance.now()-start};
}
export async function launch(bundle,params){
  const start=performance.now();
  const child=spawn(process.execPath,['--permission','--allow-fs-read='+bundle.dir,bundle.entry],
    {cwd:bundle.dir,stdio:['pipe','pipe','pipe'],windowsHide:true,
      env:{...process.env.SystemRoot&&{SystemRoot:process.env.SystemRoot}}});
  const ended=once(child,'close');
  const reader=createInterface({input:child.stdout,crlfDelay:Infinity})[Symbol.asyncIterator]();
  let err='',peak=0,cpu=0,closed=false;
  child.stderr.on('data',chunk=>{err+=chunk.toString()});
  async function send(request){
    if(closed)throw Error('Closed channel');
    child.stdin.write(JSON.stringify(request)+'\n');
    const x=await reader.next();
    if(x.done){await ended;throw Error('Reader stopped '+err)}
    const reply=JSON.parse(x.value);
    peak=Math.max(peak,reply.rss);
    cpu+=reply.cpu;
    return reply;
  }
  try{
    const ready=await send({start:params});
    assert(ready.result.restricted);
    const bootMs=performance.now()-start;
    return {send,bootMs,async finish(){
      const t=await send({end:true});
      child.stdin.end();closed=true;
      const [code]=await ended;
      assert.equal(code,0,err);
      return {state:t.result,peak,cpu,bootMs,startCost:ready.ms,endCost:t.ms,
        ms:performance.now()-start};
    },abort(){if(!closed)child.stdin.end()}};
  }catch(e){child.stdin.end();throw e}
}
