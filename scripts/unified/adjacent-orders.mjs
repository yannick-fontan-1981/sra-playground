// A stable projection: the first distinct permutation must exchange
// exactly the first two operands. Longer delays do not enter this task.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {existsSync} from 'node:fs';
import {admitted} from './observed-repertoire.mjs';
import {digest,evidence,save,read} from './harness.mjs';
import {project} from './recheck-adjacent.mjs';
import {analyseTrial,schedules} from './prepare-later.mjs';
export function auditAdjacent(d,row,parent){
  assert.equal(d.code,row.code);assert.equal(row.hash,d.source);
  assert.equal(d.parent,digest(parent));
  const needed=[];
  for(const {branches}of parent.chunks)for(const x of branches){
    if(x.omitted)continue;
    const [original,other]=schedules(row.steps,x.i,x.plan);
    if(other?.at!==1)continue;
    const c=d.cases.find(t=>t.i===x.i);
    assert(c);needed.push(x.i);
    assert.equal(c.level,row.steps[x.i].level);
    assert.deepEqual(c.original,original);
    assert.equal(c.base,x.i?row.steps[x.i-1].after:row.opening);
    assert.equal(c.trials.length,1);
    const t=c.trials[0],{sequence,at,slots}=t;
    assert.deepEqual({sequence,at,slots},other);
    let before=c.base;
    for(const [j,z]of t.history.entries()){
      assert.equal(z.at,t.sequence[j]);assert.equal(z.before,before);before=z.after;
      if(z.credit)assert.equal(j,t.history.length-1);
    }
    const expected=[row.steps[x.i].after,...x.kept];
    for(const [k,v]of Object.entries(analyseTrial(t,expected)))assert.equal(v,t[k]);
  }
  assert.deepEqual(d.cases.map(x=>x.i).sort((a,b)=>a-b),needed.sort((a,b)=>a-b));
}
export function main(input,folder,replications){
  const {rows}=admitted(input);
  const parent=read(evidence+'U451b-prerequisites.json.gz'),p=read(evidence+'U493a-protocol.json');
  assert.equal(digest(parent.all),parent.summary.proof);
  const full=evidence+'U493b-schedules.json.gz',complete=existsSync(full)?read(full):undefined;
  if(complete)assert.equal(digest(complete.all),complete.summary.proof);
  const all=[],extra=[];
  for(const row of rows){
    const file=row.code+'.json.gz',out=join(folder,file),second=join(replications,file);
    const primary=complete?.all.find(w=>w.code===row.code)??(existsSync(out)?read(out):undefined);
    const replicate=existsSync(second)?read(second):undefined;
    if(primary)assert.equal(primary.protocol,digest(p));
    const report=project(primary??replicate);
    const source=parent.all.find(t=>t.code===row.code);assert(source.verified);
    auditAdjacent(report,row,source);
    if(replicate){
      if(primary)assert.deepEqual(project(replicate),report);
      extra.push({code:row.code,matched:!!primary,expenses:replicate.costs});
    }
    all.push(report);
  }
  const summary={parent:parent.summary.proof,protocol:digest(p),proof:digest(all),
    worlds:all.length,cases:all.flatMap(w=>w.cases).length};
  const path=evidence+'U493c-adjacent.json.gz';
  if(existsSync(path))assert.deepEqual(read(path),{summary,all});
  if(process.argv.includes('--save')){
    save(path,{summary,all});
    if(complete)save(evidence+'U493c-replication.json',{...summary,complete:complete.summary.proof,extra});
  }
  console.log(JSON.stringify({summary,extra}));
}
if(import.meta.main)main(...process.argv.slice(2));
