// Certified native completions after the historical HID cohort. Keep
// the registered trajectory of a recovered teacher separate from the
// set of graduates. No enrollment path is imported by the student.
import assert from 'node:assert/strict';
import {existsSync,mkdirSync} from 'node:fs';
import {join} from 'node:path';
import {read,save,digest,check,evidence} from './harness.mjs';
import {replay} from './distill-records.mjs';
import {audit} from './graduate-bench.mjs';
import {reviewCase} from './graduate-archive.mjs';
import {replay as nativeReplay} from './replay.mjs';
import {decode} from './distill-records.mjs';
import {successes} from './admitted-games.mjs';

const folder=evidence+'admissions/';
export const admission=code=>folder+code+'.json.gz';
export async function filmFor(source){
  const packets=[];
  const native=await nativeReplay(source,(before,after,i,step,frames)=>{
    const film=frames?.length?frames:[after.frame];
    assert.deepEqual(film.at(-1),after.frame);
    packets.push(film.map(f=>f.flat().map(c=>c.toString(16)).join('')));
  });
  return {native,packets};
}
export function verifyExtra(bundle){
  const {source,trace,audit:trial,decisions,proof,native,packets}=bundle;
  check(source);
  assert(source.finished&&source.state==='WIN'&&source.view==='native');
  assert.equal(source.won,source.levels);
  assert(!successes.includes(source.code),'An existing trajectory cannot be counted twice');
  assert.equal(source.audit,digest(decisions));
  assert.equal(decisions.length,source.steps.length);
  assert.equal(native.hash,source.hash);
  assert.equal(native.state,'WIN');
  assert.equal(native.count,source.steps.length);
  assert.equal(packets.length,source.steps.length);
  for(const [i,step] of source.steps.entries()){
    const packet=packets[i],e=trace.events[i],b=trial.rows[i].after;
    assert.equal(packet.length,step.images??1);
    const views=packet.map(t=>decode(t,e.w));
    if(step.film)assert.equal(step.film,digest(views));
    const frame=views.at(-1);
    assert.equal(digest({frame,level:b.version,levelsCompleted:b.won,state:b.state,
      availableActionIds:b.menu}),step.after);
  }
  assert.equal(proof,digest([source,trace.proof,trial.proof,native,source.audit,packets]));
  const summary=reviewCase(source,trace,trial);
  assert.equal(summary.unpaired,0);
  return summary;
}
export function additionalReference(code){
  assert(/^[A-Z0-9]{4}$/.test(code));
  const bundle=read(admission(code));
  assert.equal(bundle.source.code,code);
  verifyExtra(bundle);
  return bundle;
}
export async function collect(dir,cache){
  const {rows}=read(join(dir,'panel.json.gz'));
  assert.equal(rows.length,1);
  const [source]=rows,{code}=source;
  assert(!existsSync(admission(code)));assert(source.finished);
  const {receipt,sha256}=read(join(dir,code+'.json.gz'));
  assert.equal(sha256,digest(receipt));assert.equal(source.receipt,sha256);
  assert.equal(receipt.summary.authority,0);assert.equal(receipt.summary.mode,'gsa-only');
  assert.equal(digest(receipt.steps),source.hash);
  const {decisions}=receipt.unified;
  const {native,packets}=await filmFor(source);
  mkdirSync(cache,{recursive:true});
  const trace=await replay(source,cache);
  const trial=await audit(source,trace);
  const bundle={source,trace,audit:trial,decisions,native,packets,
    proof:digest([source,trace.proof,trial.proof,native,source.audit,packets])};
  const summary=verifyExtra(bundle);
  mkdirSync(folder,{recursive:true});
  save(admission(code),bundle);
  assert.deepEqual(verifyExtra(additionalReference(code)),summary);
  return summary;
}
if(import.meta.main){
  const [mode,dir,cache]=process.argv.slice(2);
  assert(['--collect','--check'].includes(mode));
  if(mode==='--collect')console.log(await collect(dir,cache));
  else console.log(verifyExtra(additionalReference(dir)));
}
