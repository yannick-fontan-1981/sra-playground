// Retrospective interventions confined to teachers and previously registered successes.
// This examiner never enters the pilot. All controls start at the public opening.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {join,resolve} from 'node:path';
import {read,save,evidence,digest,check,sum} from './harness.mjs';
import {inspect,trainingPacket} from './panel.mjs';
import {validate} from './replay.mjs';
import {withdrawals} from '../../src/gsa/factors/editions.mjs';

const manifest=read(evidence+'U209n-milestones.json').manifest;
const file=evidence+'U210d-native.json.gz';
const names=['walk','joint','exchange','redirect','depletion'];
const pairs=names.flatMap((a,i)=>names.slice(i+1).map(b=>[a,b]));
const pilots=['CAVA','PORT','SS04','TICT'];
const program=cut=>manifest.policy+(cut?'without'+cut:'');
const plan=[
  ...['',...names,'caution','exposure','bare'].map(cut=>['U210d',cut,[pilots[0]]]),
  ...pairs.map(pair=>['U210d-pair',pair.join(''),[pilots[0]]]),
  ...['',...names,'jointredirect'].map(cut=>['U210d-other',cut,pilots.slice(1)]),
];
const hash=/^[0-9a-f]{64}$/;
function run(checkout,params){
  execFileSync(process.execPath,['scripts/unified/'+params[0]+'.mjs',...params.slice(1)],
    {cwd:checkout,windowsHide:true,stdio:'inherit'});
}
function experiment(checkout,dir){
  const git=(...args)=>execFileSync('git',args,{encoding:'utf8',cwd:checkout,windowsHide:true}).trim();
  assert.equal(git('rev-parse','HEAD'),manifest.source);
  assert.equal(git('status','--porcelain'),'');
  for(const [folder,cut,codes] of plan){
    const root=resolve(dir,folder),p=program(cut),path=join(root,'native',p);
    run(checkout,['panel',root,p,'native',codes.join(','),'2']);
    run(checkout,['replay',join(path,'panel.json.gz'),join(path,'replay.json.gz')]);
  }
}
function compile(dir){
  const trials=[];
  for(const [folder,cut,codes] of plan){
    const p=program(cut),path=join(dir,folder,'native',p);
    const {manifest:stamp,rows}=read(join(path,'panel.json.gz'));
    assert.deepEqual({...manifest,policy:p},stamp);
    const {runs}=read(join(path,'replay.json.gz'));
    assert.deepEqual(rows.map(t=>t.code).sort(),[...codes].sort());
    for(const code of codes){
      const raw=read(join(path,code+'.json.gz')),r=raw.receipt;
      const row=inspect(raw,stamp),proof=runs.find(t=>t.code===code);
      assert.deepEqual(rows.find(t=>t.code===code),row);
      const base=!cut&&code===pilots[0];
      trials.push({row,proof,memory:r.memoryDigest,...base&&{decisions:r.unified.decisions}});
    }
  }
  return trials;
}
export function openingPlans(row,decisions){
  assert.equal(digest(decisions),row.audit);
  assert.equal(decisions.length,row.steps.length);
  const result=[];
  for(let start=0;start<row.steps.length;){
    const level=row.steps[start].level;
    const q=decisions[start].modeling.question,id=q.prospect.id;
    const used=row.cost[level-1],since=decisions.slice(start,start+used);
    const checks=since.flatMap(t=>t.modelReceipt.prospects??[]).filter(r=>r.id===id);
    assert.equal(checks.length,1);
    const [review]=checks;
    assert.equal(q.steps.length,q.prospect.length);
    let matched=0;
    for(const [i,[x,y]] of q.steps.entries()){
      const step=row.steps[start+i];
      if(i>=used||step.action!==6||step.point.x!==x||step.point.y!==y)break;
      matched++;
    }
    assert.equal(matched,review.taken);
    const exact=matched===used&&matched===q.steps.length&&level<=row.won;
    assert.equal(review.status==='verified',exact);
    if(exact)assert(review.proof);
    const redirects=since.flatMap((d,i)=>{
      const observed=d.modelReceipt?.spatial?.relay;
      if(!observed)return [];
      return [{step:i+1,expected:d.modeling?.question?.spatial?.redirect??null,observed}];
    });
    result.push({level,planned:q.steps.length,used,matched,exact,redirects});
    start+=used;
  }
  return result;
}
export async function memoryFor(trials){
  const expected=new Map();
  for(const code of pilots){
    const packet=await trainingPacket(manifest.policy,code);
    expected.set(code,digest(packet));
    if(code===pilots[0]){
      const [{sites,...other}]=packet;
      assert(sites);
      const reduced=await trainingPacket(program('bare'),code);
      assert.equal(digest(reduced),digest([other]));
      expected.set(code+'/bare',digest(reduced));
    }
  }
  for(const {row,memory}of trials)assert.equal(memory,expected.get(row.code+(row.policy===program('bare')?'/bare':'')));
}
export function compare(trials){
  const groups=Object.groupBy(trials,t=>t.row.code);
  const milestones=read(evidence+'U209n-milestones.json').rows;
  assert.deepEqual(Object.keys(groups).sort(),[...pilots].sort());
  return pilots.map(code=>{
    const all=groups[code],stamp=milestones.find(t=>t.code===code);
    assert(stamp.teacher||stamp.won===stamp.levels);
    const cuts=plan.filter(a=>a[2].includes(code)).map(a=>a[1]);
    const byCut=Object.fromEntries(all.map(t=>[withdrawals(t.row.policy).join(''),t]));
    assert.deepEqual(Object.keys(byCut).sort(),[...cuts].sort());
    assert.equal(all.length,cuts.length);
    const base=byCut[''],r=base.row;
    assert.equal(r.hash,stamp.hash);
    assert.equal(base.proof.physical,stamp.physical);
    assert(hash.test(base.memory));
    const controls=cuts.map(cut=>{
      const {row:a,proof:b,memory}=byCut[cut];
      check(a);
      assert.equal(a.source,manifest.source);
      assert.equal(a.fingerprint,manifest.fingerprint);
      assert.equal(a.view,manifest.view);
      assert.equal(a.policy,program(cut));
      assert.equal(a.opening,r.opening);
      assert.equal(a.seed,r.seed);
      if(cut==='bare')assert.notEqual(memory,base.memory);else assert.equal(memory,base.memory);
      for(const key of ['code','policy','view','hash','won','state'])assert.equal(b[key],a[key]);
      assert.equal(b.count,a.steps.length);
      assert.equal(b.reached.length,b.won);
      assert.equal(sum(a.cost,k=>k),b.count);
      return {cut,won:a.won,moves:b.count,unchanged:a.hash===r.hash,cpuUs:a.cpuUs};
    });
    const interactions=pairs.filter(ab=>byCut[ab.join('')]).map(([a,b])=>{
      const joint=byCut[a+b].row,x=byCut[a].row,y=byCut[b].row;
      const delta=metric=>metric(r)-metric(x)-metric(y)+metric(joint);
      return {a,b,levels:delta(t=>t.won),games:delta(t=>Number(t.finished))};
    });
    return {code,levels:r.levels,controls,interactions,
      ...base.decisions&&{plans:openingPlans(r,base.decisions)}};
  });
}
if(import.meta.main){
  const [flag='--check',dir,checkout]=process.argv.slice(2);
  assert(['--experiment','--archive','--replay','--check'].includes(flag));
  if(flag==='--experiment')experiment(checkout,dir);
  const archive=flag==='--archive'||flag==='--experiment';
  const trials=archive?compile(dir):read(file);
  await memoryFor(trials);
  const result=compare(trials);
  if(archive){save(file,trials);save(evidence+'U210d-results.json',result)}
  else assert.deepEqual(result,read(evidence+'U210d-results.json'));
  if(flag==='--replay'){
    const proof=await validate(trials.map(t=>t.row));
    assert.deepEqual(proof.runs,trials.map(t=>t.proof));
    console.log('Native replay',proof.records,proof.distinct,proof.steps,proof.executed);
  }
  console.log(result.map(t=>[t.code,t.controls.map(k=>k.won),t.plans?.map(p=>p.exact)]));
}
