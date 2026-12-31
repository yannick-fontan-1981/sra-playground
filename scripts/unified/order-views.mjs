import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {openCode} from './discovery-roster.mjs';
import {read,save} from './harness.mjs';
import {projections} from '../hid/strategy-views.mjs';
import {journal} from './open-reader-study.mjs';
import {play} from './continuous-play.mjs';
import {facts} from './placement-views.mjs';
import {createPlacementReader} from '../../src/gsa/knowledge/atlas/placement-reader.mjs';

const git=(...a)=>execFileSync('git',a,{encoding:'utf8',windowsHide:true}).trim();
const anchor='ea592f770c39396f22504e1456d7ff16aa45c39c';
const evidence='docs/unified/evidence/U720b-views.json.gz';
const policies={full:{},direct:{direct:true},common:{refuseCue:true},positive:{fixedOrder:1},
  inverted:{invertedCue:true},early:{immediateCue:true},probe:{challenge:true}};
const keys=Object.keys(policies);
function cohort(){
  const former=read(evidence);
  assert.equal(former.source,anchor);
  const codes=[...new Set(former.rows.map(t=>t.row.code))];
  for(const code of codes)assert.equal(openCode(code).population,'B');
  return codes.flatMap(code=>['native',...projections].map(view=>[code,view]));
}
function revision(){
  assert.equal(git('status','--porcelain','--','src/gsa','scripts/unified'),'');
  return git('rev-parse','HEAD');
}
export function score(t){
  const f=facts(t),a=t.row.decisions;
  const i=a.findIndex(d=>d.before.candidate.proof.reading?.status==='assumed');
  const request=a.find(d=>d.before.candidate.proof.reason==='test-order')?.replyA;
  const base=i<0?null:a[i].before.candidate.proof.reading;
  return {...f,at:i<0?null:i+1,sign:base?.sign??null,
    shared:a.filter(d=>d.before.candidate.proof.joint&&d.replyA?.displaced).length,
    probe:request?{changes:request.changed,ends:request.signs}:null};
}
export function review(bundle){
  const cases=cohort();
  const {rows}=bundle;
  assert.deepEqual(bundle.policies,policies);
  assert.deepEqual(rows.map(t=>[t.row.code,t.row.view,t.k]),cases.flatMap(r=>keys.map(k=>[...r,k])));
  const summary=[];
  for(const [code,view]of cases){
    const part=rows.filter(t=>t.row.code===code&&t.row.view===view);
    const scored=Object.fromEntries(part.map(t=>[t.k,score(t)]));
    assert.equal(part[0].row.hash,part[1].row.hash);
    assert.deepEqual(scored.full,scored.direct);
    assert.deepEqual(...part.slice(0,2).map(t=>t.row.decisions.map(d=>d.before.q.receipt)));
    summary.push({code,view,scored});
  }
  return JSON.parse(JSON.stringify(summary));
}
async function run([root,op,arg,total]){
  if(op==='check'){
    const bundle=read(root);
    assert.deepEqual(review(bundle),bundle.summary);
    console.log(bundle.rows.length,bundle.rows.reduce((n,t)=>n+t.row.steps.length,0));
    return;
  }
  const cases=cohort(),source=revision(),rows=[];
  const path=(code,v,k)=>root+'/'+code+'-'+v+'-'+k+'.json.gz';
  if(op==='collect'){
    assert(!existsSync(arg));
    for(const [code,v]of cases)for(const k of keys){
      const t=read(path(code,v,k));
      assert.equal(t.source,source);
      rows.push(t);
    }
    const b={source,policies,rows};
    save(arg,{...b,summary:review(b)});
    return;
  }
  assert.equal(op,'worker');
  const index=Number(arg),n=Number(total);
  assert(Number.isInteger(index)&&index>=0&&Number.isInteger(n)&&index<n);
  for(const [i,[code,view]]of cases.entries()){
    if(i%n!==index)continue;
    for(const k of [...keys.slice(i%keys.length),...keys.slice(0,i%keys.length)]){
      const name=path(code,view,k);
      if(existsSync(name)){assert.equal(read(name).source,source);continue}
      const options={compareOrder:true,...policies[k]};
      const {notes,instrument,duration}=journal(createPlacementReader,options);
      const row=await play(code,{view,mode:'solo',factory:()=>instrument});
      const stop=row.stopped==='abstention'?notes.at(-1):undefined;
      const t={row,stop,source,k,clock:duration()};
      score(t);
      save(name,t);
    }
    console.log(code,view);
  }
  assert.equal(revision(),source);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
  await run(process.argv.slice(2));
