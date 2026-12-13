// Usage from the candidate checkout: node .../strict.mjs candidate-dir synchronized-dir
// F fixes every per-level budget. Compare the actual synchronized solver and
// the candidate independently, including trajectories that have diverged from F.
import assert from 'node:assert/strict';
import {readFileSync, writeFileSync, readdirSync} from 'node:fs';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {isDeepStrictEqual as same} from 'node:util';

const [dir, baseDir] = process.argv.slice(2);
const sha = execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
const baseSha = '563bdab7d91f5842d562db03939baeca4e0ebb85';
const fSha = '4f9d2632957dfafcb9752a870435ca91d6ac4bc4';
const digest = raw => createHash('sha256').update(raw).digest('hex');
const expected = JSON.parse(readFileSync(new URL('../campaign-2/baseline.json',import.meta.url))).rows;
const frozen = new Map(), signed = [];
for (const {game,actions,levels,trace} of expected) {
  const raw = readFileSync('docs/diagnostics/sic-choice-rationale-109/candidate-f-native-receipts/'+game+'.json');
  const f = JSON.parse(raw);
  signed.push([game,digest(raw)]);
  assert.deepEqual([f.code,f.sourceSha,f.startLevel,f.actions,f.target,f.trace],
    [game,fSha,1,actions,levels,trace],game+' F');
  frozen.set(game,f);
}
const manifest = digest(JSON.stringify(signed));
assert.equal(manifest,'95e8662e78450e509d9da7a0f421f7c92141cfc110119f504618c4f267aaec61');
const totals = results => {
  const levels=results.flatMap(x=>x.levels);
  return {games:results.length,levels:levels.length,actions:levels.reduce((s,x)=>s+x.actions,0),
    ms:levels.reduce((s,x)=>s+x.ms,0)};
};
const fTotals = totals([...frozen.values()].map(r=>({levels:r.levelStats})));
assert.deepEqual([fTotals.games,fTotals.levels,fTotals.actions],[22,143,3888]);

function load(folder, commit) {
  const read=name=>readFileSync(join(folder,name),'utf8');
  const byGame=new Map(), receipts=[];
  for (const name of readdirSync(folder).filter(x=>/^strict-\d+\.jsonl$/.test(x)).sort()) {
    assert.equal(read(name+'.sha').trim(),commit,name+' source');
    const raw=read(name);
    receipts.push([name,digest(raw)]);
    for(const line of raw.trim().split('\n')){
      const r=JSON.parse(line), code=r.code;
      assert.ok(frozen.has(code)&&!byGame.has(code),name+' duplicate or unknown '+code);
      byGame.set(code,r);
    }
  }
  assert.deepEqual([...byGame.keys()].sort(),[...frozen.keys()].sort(),commit+' coverage');
  return {byGame,receipts};
}
const base=load(baseDir,baseSha), candidate=load(dir,sha);
const decisionKeys=['series','pathKinds','decisions','resumes','usage'];
function check(r, f, ref) {
  const code=f.code, expectedActions=ref ? ref.actions : r.effects.length;
  assert.deepEqual([r.mode,r.parallelWorkers,r.reason,r.authority,r.actions,r.levels,r.target,r.recoveries],
    ['sic',1,'target_levels_completed',expectedActions,expectedActions,f.target,f.target,{reset:0,undo:0}],code);
  assert.equal(r.status,f.status,code);
  assert.ok(Array.isArray(r.series) && Array.isArray(r.pathKinds) && Number.isInteger(r.resumes),code);
  assert.ok(r.decisions && r.usage,code);
  if(ref) {
    assert.equal(r.trace,ref.trace,code+' trajectory');
    for(const key of decisionKeys) assert.deepEqual(r[key],ref[key],code+' '+key);
  }
  assert.equal(r.effects.length,r.actions,code);
  let richer=0, offset=0;
  for(const [i,e] of r.effects.entries()){
    const at=code+' A'+(i+1);
    assert.equal(e.length,10,at);
    if(!ref) continue;
    const prior=ref.effects[i];
    assert.deepEqual(e.slice(0,9),prior.slice(0,9),at);
    assert.ok(e[9]===prior[9] || (Number.isInteger(e[9]) && Number.isInteger(prior[9]) && e[9]>prior[9]),at+' evidence');
    if(e[9]>prior[9]) richer++;
  }
  assert.equal(r.levelStats.length,f.target,code);
  const levels=r.levelStats.map(({level,actions,won,scoredMs,activeMs,prefixHash,budget,ms},i)=>{
    const original=f.levelStats[i], at=code+' L'+level;
    assert.deepEqual([level,won,budget.actions,budget.activeTimeMs],
      [i+1,true,original.budget.actions,original.budget.activeTimeMs],at);
    if(ref) assert.deepEqual([actions,prefixHash],[ref.levelStats[i].actions,ref.levelStats[i].prefixHash],at);
    assert.deepEqual(budget,original.budget,at+' F budget');
    assert.match(prefixHash,/^[0-9a-f]{64}$/,at);
    assert.ok([activeMs,ms,scoredMs].every(n=>Number.isFinite(n)&&n>=0),at);
    assert.ok(Number.isInteger(actions)&&actions>0&&actions<=budget.actions &&
      activeMs<=budget.activeTimeMs&&scoredMs<=budget.activeTimeMs,at);
    for(let k=1;k<=actions;k++)assert.equal(r.effects[offset++][5],k===actions?level:level-1,at+' completion');
    return {level,actions,scoredMs,activeMs,ms,cap:budget.activeTimeMs,limit:budget.actions,prefixHash};
  });
  assert.equal(offset,r.actions,code);
  assert.equal(levels.at(-1).prefixHash,r.trace,code);
  return {code,richer,trace:r.trace,levels};
}

// Prefix hashes are cumulative. Compare commands inside each level separately
// so a shorter early level does not invent later command differences.
function fromF(f,b) {
  const fields=['actions','trace',...decisionKeys].filter(k=>!same(f[k],b[k]));
  const levels=[];
  let i=0,j=0;
  for(const [index,old] of f.levelStats.entries()) {
    const now=b.levelStats[index];
    const before=f.effects.slice(i,i+old.actions), after=b.effects.slice(j,j+now.actions);
    i+=old.actions;
    j+=now.actions;
    const first=width=>{
      for(let k=0;k<Math.max(before.length,after.length);k++)
        if(!same(before[k]?.slice(0,width),after[k]?.slice(0,width)))return k+1;
      return null;
    };
    const firstCommand=first(2), firstPhysical=first(6), firstDecision=first(9), firstEvidence=first(10);
    if(firstEvidence || old.prefixHash!==now.prefixHash)
      levels.push({level:old.level,actions:[old.actions,now.actions],prefixHash:[old.prefixHash,now.prefixHash],
        firstCommand,firstPhysical,firstDecision,firstEvidence});
  }
  if(fields.length || levels.length) return {code:f.code,actions:[f.actions,b.actions],trace:[f.trace,b.trace],fields,levels};
}
const original=[],results=[],changesFromF=[];
for(const [code,f] of frozen){
  const b=base.byGame.get(code), c=candidate.byGame.get(code);
  original.push(check(b,f));
  results.push(check(c,f,b));
  const change=fromF(f,b);
  if(change) changesFromF.push(change);
}
const summary={sha,receipts:candidate.receipts,totals:totals(results),results,
  baseline:{sha:baseSha,receipts:base.receipts,totals:totals(original),results:original},
  candidateF:{sha:fSha,manifest,receipts:signed,totals:fTotals},changesFromF};
for(const k of ['games','levels','actions'])assert.equal(summary.totals[k],summary.baseline.totals[k],k);
assert.deepEqual([summary.totals.games,summary.totals.levels],[22,143]);
writeFileSync(join(dir,'strict-summary.json'),JSON.stringify(summary)+'\n');
console.log(JSON.stringify({totals:summary.totals,fromF:changesFromF.map(x=>[x.code,...x.actions,x.fields])}));
