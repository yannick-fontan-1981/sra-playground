import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {mkdtemp,readFile,rm,writeFile} from 'node:fs/promises';
import {effects} from './prsm.mjs';
import {labels} from './common.mjs';
const modes=['base','observe','initial','no-proof','no-link','no-identity','mute'];
const fresh=process.argv.includes('--replay'),write=process.argv.includes('--write');
const source=new URL('prsm.json',import.meta.url);
const folder=fresh?await mkdtemp(join(tmpdir(),'iv-prsm-')):process.argv.find(a=>a.startsWith('--from='))?.slice(7);
const output=mode=>join(folder,'prsm-'+mode+'.json');
const timing={};
let result;
if(folder) {
  try {
    if(fresh) for(const mode of modes)
      execFileSync(process.execPath,['--max-old-space-size=340',fileURLToPath(new URL('prsm-native.mjs',import.meta.url)),mode,output(mode)],{stdio:'inherit'});
    const runs=await Promise.all(modes.map(async mode=>JSON.parse(await readFile(output(mode),'utf8'))));
    const [base,obs,active]=runs.map(x=>x.out);
    const report=runs.map(({out,time},i)=>{
      const {mode,credits,actions,costs,trace,summary,rows,trajectory}=out;
      assert.equal(mode,modes[i]);
      assert.equal(credits,6);
      const reference=['initial','mute'].includes(mode)?active:base;
      assert.deepEqual(trajectory,reference.trajectory);
      assert.equal(summary,reference.summary);
      assert.equal(trace,reference.trace);
      assert.deepEqual(costs,reference.costs);
      if(mode==='mute')assert.ok(rows.every(r=>!r.post&&!r.pre.question));
      if(mode==='no-proof')assert.equal(rows[16].decision.verdicts.split,'unknown');
      if(mode==='no-link')assert.ok(rows.every(r=>!r.link));
      if(mode==='no-identity')assert.equal(rows[16].decision.propose.suspend.length,3);
      timing[mode]=Object.fromEntries(Object.entries(time).map(([k,x])=>[k,+x.toFixed(3)]));
      const first=trajectory.findIndex((t,j)=>String(t.command)!==String(base.trajectory[j].command));
      const different=first<0?null:first+1;
      if(different) {
        assert.deepEqual(trajectory.slice(0,first),base.trajectory.slice(0,first));
        assert.equal(trajectory[first].before,base.trajectory[first].before);
      }
      return {mode,credits,actions,costs,trace,summary,different,
        applied:rows.filter(r=>r.applied).map(r=>r.n),roles:rows.flatMap(r=>r.link?[r.link]:[])};
    });
    result={report,observation:obs.rows,intervention:active.rows};
  } finally {if(fresh)await rm(folder,{recursive:true,force:true});}
}
const archived=write?null:JSON.parse(await readFile(source));
if(!result) result=archived?.result;
const {report,observation,intervention}=result;
assert.deepEqual(report.map(r=>[r.actions,r.different]),[[29,null],[29,null],[28,24],[29,null],[29,null],[29,null],[28,24]]);
assert.deepEqual(report.map(r=>r.applied),[[],[],[17,18,20,24],[],[],[],[17,18,20,24]]);
assert.deepEqual(report[0].costs,[4,4,4,4,7,6]);
assert.deepEqual(report[2].costs,[4,4,4,4,7,5]);
assert.equal(report[0].trace,report[1].trace);
for(const group of [observation,intervention]) {
  assert.deepEqual([group[1].comparison.verdict,group[5].comparison.verdict],['redundant','progress']);
  for(const row of group) {
    assert.deepEqual(Object.keys(row.fields),labels);
    for(const k of ['why','check','observed']) assert.equal(row.fields[k].status,'orange');
    assert.ok(Object.values(row.fields).every(f=>f.status==='orange'||f.status==='missing'));
    if(row.decision) {
      const {input,...expected}=row.decision;
      assert.deepEqual(effects(input),expected);
    }
  }
}
const read=n=>intervention[n-1], mixed=read(17), input=mixed.decision.input;
assert.equal(observation[16].fields.usedAt.status,'missing');
assert.equal(observation[16].revision,'proposed');
assert.equal(observation[16].retained,null);
assert.deepEqual(mixed.decision.verdicts,{reading:'contradicted',split:'confirmed',initial:'confirmed'});
assert.equal(mixed.revision,'applied');
assert.equal(read(18).decision.verdicts.split,'not-tested');
assert.deepEqual(read(20).decision.verdicts,{reading:'contradicted',split:'contradicted',initial:'not-tested'});
assert.equal(read(20).retained,mixed.after);
assert.equal(read(18).link,null);
assert.deepEqual([read(24).link.from,read(24).link.grade],[17,'changed']);
assert.equal(read(24).link.evidence,mixed.after);
assert.equal(read(24).before,observation[23].before);
assert.equal(read(24).fields.usedAt.status,'missing');
assert.deepEqual([read(24).link.command,read(24).link.without],['51,36','12,36']);
for(let i=0;i<23;i++) {
  assert.deepEqual(intervention[i].pre,observation[i].pre);
  assert.equal(intervention[i].fields.observed.text,observation[i].fields.observed.text);
}
// Counterexamples to unconditional retention. Hold intention and all other witnesses fixed.
for(const key of ['identity','bound','scoped'])assert.equal(effects({...input,[key]:false}).propose.suspend.length,3);
assert.deepEqual(effects({...input,split:'unknown'}).propose.keep,[]);
assert.deepEqual(effects({...input,split:'contradicted'}).propose.keep,[]);
assert.deepEqual(effects({...input,reading:'unreadable'}).propose.suspend,['reading']);
assert.deepEqual(effects({...input,reading:'confirmed',split:'contradicted'}).propose.keep,['reading']);
assert.equal(effects({...input,boundary:false}).trigger,null);
assert.equal(effects({...input,handled:true}).trigger,null);
if(write)await writeFile(source,JSON.stringify({result,timing})+'\n');
else assert.deepEqual(result,archived.result);
console.log('PRSM · native SIC ·', report.map(x=>[x.mode,x.actions,x.different]));
