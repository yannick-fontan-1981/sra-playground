// Qualification restricted to the 60 *already* completed games. The
// baseline is immutable, including names, seeds, memory, budgets and returns.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {read,save,evidence,check,matchSet,digest,sum} from './harness.mjs';
import {inspect} from './panel.mjs';
import {validate} from './replay.mjs';
import {successes} from './success-contrasts.mjs';
import {alternatives} from './success-passages.mjs';

const frozen=read(evidence+'U209n-milestones.json');
const roster=frozen.rows.filter(t=>successes.includes(t.code));
export function collect(dir,control) {
  const {manifest,rows}=read(join(dir,'panel.json.gz'));
  const proof=read(join(dir,'checked.json.gz'));
  matchSet(rows,successes);
  const records=rows.map(row=>{
    const raw=read(join(dir,row.code+'.json.gz'));
    assert.deepEqual(inspect(raw,manifest),row);
    const ref=read(join(control,row.code+'.json.gz'));
    const before=inspect(ref,frozen.manifest);
    const old=roster.find(t=>t.code===row.code);
    assert.equal(before.hash,old.hash);
    assert.equal(before.won,old.won);
    const {receipt:r}=raw;
    for(const k of ['node','seed','view','budgets','opening','memoryDigest'])
      assert.deepEqual(r[k],ref.receipt[k],row.code+' '+k);
    assert(r.memoryDigest);
    const searches=alternatives(row,r.unified.decisions);
    const notices=r.unified.decisions.filter(t=>t.modeling?.question?.spatial?.exclusions?.length).length;
    const {source,policy,fingerprint,audit,receipt,cpuUs,seed,opening}=before;
    return {row,control:{source,policy,fingerprint,audit,receipt,cpuUs,seed,opening},memory:r.memoryDigest,
      searches,notices};
  });
  return {manifest,records,proof};
}
export async function summarize({manifest,records,proof},replay=false){
  assert.equal(manifest.view,'native');
  const current=records.map(t=>t.row);
  matchSet(current,successes);
  matchSet(proof.runs,successes);
  if(replay)assert.deepEqual(await validate(current),proof);
  const rows=records.map(({row,control,memory,searches,notices},i)=>{
    check(row);
    const {code,levels,won,hash,policy,steps,cpuUs}=row;
    for(const k of ['source','policy','fingerprint','view'])assert.equal(row[k],manifest[k]);
    for(const k of ['source','policy','fingerprint'])assert.equal(control[k],frozen.manifest[k]);
    for(const k of ['opening','seed'])assert.equal(control[k],row[k]);
    const base=roster.find(t=>t.code===code);
    assert.equal(base.won,levels);
    const r=proof.runs[i];
    assert.deepEqual([r.code,r.policy,r.hash,r.count,r.won,r.state],
      [code,policy,hash,steps.length,won,row.state]);
    assert.equal(r.reached.length,won);
    assert.equal(memory?.length,64);
    assert.equal(new Set(searches.map(t=>t.i)).size,notices);
    for(const t of searches)assert.equal(steps[t.i].level,t.level);
    return {code,teacher:base.teacher,levels,won,before:base.gestures,moves:r.count,
      samePath:base.hash===hash,sameReplay:base.physical===r.physical,
      times:[control.cpuUs,cpuUs],investigated:notices,tests:searches.length,
      undetermined:searches.filter(t=>t.status==='undetermined').length,
      counterplans:searches.filter(t=>t.via&&t.first).length};
  });
  const names=f=>rows.filter(f).map(t=>t.code);
  return {source:manifest.source,policy:manifest.policy,baseline:frozen.manifest.source,proof:digest(records),
    completed:names(t=>t.won===t.levels).length,won:sum(rows,t=>t.won),levels:sum(rows,t=>t.levels),
    regressions:names(t=>t.won<t.levels),changed:names(t=>!t.samePath),differentPhysical:names(t=>!t.sameReplay),
    before:sum(rows,t=>t.before),moves:sum(rows,t=>t.moves),cpuUs:[0,1].map(k=>sum(rows,t=>t.times[k])),
    investigated:sum(rows,t=>t.investigated),tests:sum(rows,t=>t.tests),used:names(t=>t.tests>0),
    counterplans:sum(rows,t=>t.counterplans),undetermined:sum(rows,t=>t.undetermined),rows};
}
if(import.meta.main){
  const [op='--check',tag='U211b',dir,control]=process.argv.slice(2);
  assert(['--write','--check','--replay'].includes(op));
  assert(/^U[0-9]+[a-z]*$/.test(tag));
  const name=evidence+tag+'-60.json';
  const data=op==='--write'?collect(dir,control):read(name+'.gz');
  const result=await summarize(data,op==='--replay');
  if(op==='--write'){save(name+'.gz',data);save(name,result)}
  else assert.deepEqual(result,read(name));
  const {rows,...summary}=result;
  console.log(JSON.stringify(summary));
}
