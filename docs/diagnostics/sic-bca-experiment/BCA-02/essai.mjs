// node docs/diagnostics/sic-bca-experiment/BCA-02/essai.mjs <NEW_OUTPUT_DIRECTORY>
// The first study is archived. Later replays have development status.
import assert from 'node:assert/strict';
import {execFileSync,spawnSync} from 'node:child_process';
import {readFileSync,writeFileSync,openSync,closeSync,readdirSync,mkdirSync,mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {gzipSync} from 'node:zlib';
import {gel,session,sha} from './session.mjs';

const read = path=>readFileSync(new URL(path,import.meta.url));
const git = (...args)=>execFileSync('git',args,{encoding:'utf8'}).trim();
const modules=['measure-and-match','linked-displays','expected-coherence'];
function coverage(dir) {
  // VM counters only. Do not wrap a method or add a rule to SIC.
  const scripts=readdirSync(dir).flatMap(p=>JSON.parse(readFileSync(join(dir,p))).result);
  return Object.fromEntries(modules.map(name=>{
    const code=scripts.find(s=>s.url.endsWith('/src/sic/'+name+'.ts'));
    assert.ok(code);
    return [name,code.functions.filter(f=>f.functionName).map(f=>({
      name:f.functionName,ranges:f.ranges
    }))];
  }));
}
if(process.argv[2]==='--child') {
  const [variant,mask]=gel.order[Number(process.argv[3])];
  const {createGame}=await import('./reserve/cible.mjs');
  const game=createGame(variant);
  // Synchronous append supplies the event order independently of final credit.
  const emit=record=>writeFileSync(1,JSON.stringify(record)+'\n');
  const last=await session(game,mask,emit);
  if(last.error) process.exitCode=1;
} else {
  const out=resolve(process.argv[2]);
  assert.equal(git('rev-parse',gel.reference+'^{tree}'),gel.tree);
  for(const [path,tree] of [['src',gel.src],['src/sic',gel.sic]]) assert.equal(git('rev-parse','HEAD:'+path),tree);
  git('diff','--exit-code',gel.reference,'--','src','reference','experiments','tests','scripts','.github');
  git('diff','--exit-code','HEAD','--','docs/diagnostics/sic-bca-experiment/BCA-02');
  const seal=read('sceau.sha256');
  for(const line of seal.toString().trim().split('\n')) {
    const [hash,path]=line.split('  ');
    assert.equal(sha(read('reserve/'+path)),hash);
  }
  mkdirSync(out);
  const meta={head:git('rev-parse','HEAD'),seal:sha(seal),gel:sha(read('gel.json')),
    runner:sha(read('essai.mjs')),session:sha(read('session.mjs')),node:process.version};
  const runs=[];
  for (const [index,[variant,mask]] of gel.order.entries()) {
    const label=variant+'-'+mask;
    const temp=mkdtempSync(join(tmpdir(),'bca-v8-'));
    console.log('start',label);
    const spool=join(out,label+'.jsonl');
    const fd=openSync(spool,'wx');
    const r=spawnSync(process.execPath,[import.meta.filename,'--child',String(index)],{
      env:{...process.env,NODE_V8_COVERAGE:temp},stdio:['ignore',fd,'pipe']});
    closeSync(fd);
    const raw=readFileSync(spool);
    const compressed=gzipSync(raw,{level:9});
    writeFileSync(join(out,label+'.jsonl.gz'),compressed,{flag:'wx'});
    const row={label,sha256:sha(compressed),raw:sha(raw),status:r.status,signal:r.signal};
    if(r.status!==0) row.error=r.stderr.toString();
    try {
      row.coverage=coverage(temp);
      row.end=JSON.parse(raw.toString().trim().split('\n').at(-1));
    } catch(e) {row.instrumentationError=e.message;}
    rmSync(spool);
    runs.push(row);
    writeFileSync(join(out,'index.json'),JSON.stringify({meta,runs},null,2)+'\n');
    rmSync(temp,{recursive:true,force:true});
    console.log('closed',label,r.status,compressed.length);
  }
  if(runs.some(r=>r.status!==0||r.end?.error||r.instrumentationError)) process.exitCode=1;
}
