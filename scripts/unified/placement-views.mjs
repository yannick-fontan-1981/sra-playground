// Reproject exactly the public development cases where the isolated
// reader obtained a level, with all of the historical view operators.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {openCode} from './discovery-roster.mjs';
import {digest,read,save,check} from './harness.mjs';
import {projections} from '../hid/strategy-views.mjs';
import {journal,metrics} from './open-reader-study.mjs';
import {play} from './continuous-play.mjs';
import {arms} from './placement-study.mjs';
import {createPlacementReader} from '../../src/gsa/knowledge/atlas/placement-reader.mjs';

const git=(...a)=>execFileSync('git',a,{encoding:'utf8',windowsHide:true}).trim();
const anchor='be0432c137c2126096ef328b97ce7f9138b6d2bb';
const evidence='docs/unified/evidence/U719b-active.json.gz';
const keys=['full','direct','first','noEmphasis','noCycle','openLoop'];
function cohort(){
  const reference=read(evidence);
  assert.equal(reference.source,anchor);
  assert.deepEqual(reference.summary,metrics(reference));
  return reference.rows.filter(t=>t.k==='full'&&t.row.won>0).map(({code})=>{
    assert.equal(openCode(code).population,'B');
    return code;
  });
}
function revision(){
  assert.equal(git('status','--porcelain','--','src/gsa','scripts/unified'),'');
  assert.equal(git('diff','--name-only',anchor,'HEAD','--','src/gsa',
    'scripts/unified/placement-study.mjs','scripts/unified/open-reader-study.mjs'),'');
  return git('rev-parse','HEAD');
}
export function facts(t){
  const {row,clock,stop}=t;
  check(row);
  assert.equal(row.hash,row.proof.hash);
  assert.equal(row.steps.length,row.proof.count);
  assert.equal(row.won,row.proof.won);
  assert.equal(row.decisions.length,row.steps.length);
  assert.equal(row.mode,'solo');
  const branches=[stop?.cost?.branches??0];
  const counts={tested:0,dispatched:0,validated:0,retained:0,contradictions:0,good:0};
  for(const [i,{before,commitment,credit,replyA:a}]of row.decisions.entries()){
    assert(before.selected&&before.candidate);
    assert.equal(commitment,digest(before));
    const {command,proof}=before.candidate;
    assert.deepEqual(command,before.q.command);
    assert.deepEqual(proof.receipt,before.q.receipt);
    const step=row.steps[i];
    assert.equal(command.d,step.action);
    if(command.p)assert.deepEqual(command.p,[step.point.x,step.point.y]);
    assert.equal(a.credit,credit);
    assert(!credit||!a.measured);
    assert(a.cost.branches<=32);
    assert(Object.values(a.cost.left).every(n=>n>=0));
    branches.push(a.cost.branches);
    if(proof.receipt.kind==='test-control')counts.tested+=Number(!!a.confirmed);
    if(proof.receipt.kind==='test-transfer'){
      counts.dispatched++;
      counts.validated+=Number(!!a.displaced);
      if(proof.receipt.expected&&a.measured){
        counts.retained++;
        counts.good+=Number(proof.receipt.expected===a.law);
        counts.contradictions+=Number(proof.receipt.expected!==a.law);
      }
    }
  }
  assert(clock.length>=row.steps.length);
  return {won:row.won,steps:row.steps.length,...counts,max:Math.max(...branches),end:stop?.lack};
}
export function audit(bundle){
  const codes=cohort();
  const cases=codes.flatMap(code=>projections.map(view=>[code,view]));
  const {rows}=bundle;
  assert.deepEqual(bundle.keys,keys);
  assert.deepEqual(rows.map(t=>[t.row.code,t.row.view,t.k]),cases.flatMap(c=>keys.map(k=>[...c,k])));
  const summary=[];
  for(const [code,view]of cases){
    const values=rows.filter(t=>t.row.code===code&&t.row.view===view);
    const scored=Object.fromEntries(values.map(t=>[t.k,facts(t)]));
    const [a,b]=values.map(t=>t.row);
    assert.equal(a.hash,b.hash);
    assert.deepEqual(scored.full,scored.direct);
    assert.deepEqual(a.decisions.map(t=>t.before.q.receipt),b.decisions.map(t=>t.before.q.receipt));
    summary.push({code,view,scored});
  }
  return JSON.parse(JSON.stringify(summary));
}
async function run([root,op,arg,total]){
  if(op==='check'){
    const bundle=read(root);
    assert.deepEqual(audit(bundle),bundle.summary);
    console.log(bundle.rows.length,bundle.rows.reduce((n,t)=>n+t.row.steps.length,0));
    return;
  }
  const codes=cohort(),source=revision(),rows=[];
  const path=(code,v,k)=>root+'/'+code+'-'+v+'-'+k+'.json.gz';
  if(op==='collect'){
    assert(!existsSync(arg));
    for(const code of codes)for(const v of projections)for(const k of keys){
      const t=read(path(code,v,k));
      assert.equal(t.source,source);
      rows.push(t);
    }
    const b={source,keys,rows};
    save(arg,{...b,summary:audit(b)});
    return;
  }
  assert.equal(op,'worker');
  const index=Number(arg),n=Number(total);
  assert(Number.isInteger(index)&&index>=0&&Number.isInteger(n)&&index<n);
  for(const code of codes)for(const [i,view]of projections.entries()){
    if(i%n!==index)continue;
    for(const k of [...keys.slice(i%keys.length),...keys.slice(0,i%keys.length)]){
      const name=path(code,view,k);
      if(existsSync(name)){assert.equal(read(name).source,source);continue}
      const {notes,instrument,duration}=journal(createPlacementReader,arms[k]);
      const row=await play(code,{view,mode:'solo',factory:()=>instrument});
      const stop=row.stopped==='abstention'?notes.at(-1):undefined;
      const t={row,stop,source,k,clock:duration()};
      facts(t);
      save(name,t);
    }
    console.log(code,view);
  }
  assert.equal(revision(),source);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
  await run(process.argv.slice(2));
