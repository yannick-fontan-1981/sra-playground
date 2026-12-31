// Examiner for targeted observation before a potentially terminal effect.
// A memory contains only the four new public episodes plus *acquisition*
// episodes from U745. Never read a score or exposure episode into a fit.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {existsSync,writeFileSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
import {sha,series} from './continuing-draw.mjs';
import {apparatus} from './continuing-world.mjs';
import {measure,learn,load} from './continuing-study.mjs';
import {pathOf,revision,checkPublic,checkLaunch,verifyLearning} from './continuing-verdict.mjs';
import {difference} from './continuing-examiner.mjs';
import {summarize} from './continuing-clock.mjs';
import {origin,trials} from './challenge-draw.mjs';
import {summarizeDeposits,isolate,emptyPacket} from '../../src/gsa/knowledge/common/deposits.mjs';

const assets='docs/unified/evidence/U747b-disputes.json.gz';
const scenarios=[0,1];
const timing='combined';
const settings={
  earlier:{timing},safety:{timing,challenge:'protected'},
  withheld:{timing,challenge:'withheld'},eager:{timing,challenge:'first-dispute'},
  direct:{timing,challenge:'protected',direct:true},
  flat:{timing,challenge:'protected',acquired:{flat:true}},
  permutation:{timing,challenge:'protected',acquired:{reverse:true},invert:true,repeat:true,
    reverseSensors:true,reverseOptions:true}
};
function initial(){
  const former=['first','join','revise'].map(k=>load(pathOf(k)).records);
  return scenarios.map(system=>{
    const parent=former.map(a=>a.find(e=>e.rotation==='xy'&&e.system===system));
    const prior=parent.flatMap(t=>t.training.rows.map(v=>v.experience));
    const start=parent.at(-1).training.final.packet;
    const study=summarizeDeposits(prior);
    assert.equal(sha(start),sha(isolate(study)));
    return {system,prior,start,study};
  });
}
const test=(packet,o={})=>({packet,settings:{timing,...o}});
function conditions(a,trained){
  const p=trained.safety.final.packet;
  return {
    earlier:test(a.start),
    protected:test(p),direct:test(p,{direct:true}),flat:test(p,{acquired:{flat:true}}),
    permutation:test(p,{acquired:{reverse:true},invert:true,reverseSensors:true,reverseOptions:true,repeat:true}),
    withheld:test(p,{acquired:{readOnly:true}}),
    ordinary:test(trained.earlier.final.packet),
    denied:test(trained.withheld.final.packet),
    parent:test(isolate(trained.safety.study,'ancestor')),
    previousParent:test(isolate(a.study,'ancestor')),separate:test(isolate(trained.safety.study,'specific')),
    withoutSource:test({...p,profiles:p.profiles.filter(t=>t.domain!==trained.safety.rows[0].experience.measurements[0]?.domain)}),
    local:test(emptyPacket()),
    // Intervention on the new relation at constant local profiles.
    previousGuard:test({...p,ancestor:a.start.ancestor})
  };
}
function setup(seed,system,axis){
  const source=origin(seed,system,axis),target=trials(seed,system);
  const scarce=source.map(t=>({...t,quantity:1}));
  const familiar=series(revision,system,'final',null,2);
  return {source,target,scarce,familiar};
}
function save(path,data){
  writeFileSync(path,gzipSync(JSON.stringify(data),{level:6}),{flag:'wx'});
  assert.equal(sha(load(path)),sha(data));
}
async function generate(seed,a,axis){
  const {system,prior,start}=a;
  const {source,target,scarce,familiar}=setup(seed,system,axis);
  const session={},runs={},scarcity={},retention={};
  const stamp=performance.now();
  const log=(tag,k,r)=>console.log(system,axis,tag,k,r.summary.credits,r.summary.actions,Math.round(r.ms));
  for(const [k,policy] of Object.entries(settings)){
    session[k]=await learn(source,prior,start,policy);
    log('learn',k,session[k]);
    scarcity[k]=await measure(scarce,{packet:start,settings:policy});
  }
  const configs=conditions(a,session);
  for(const key of Object.keys(configs).sort()){
    const r=await measure(target,configs[key]);
    runs[key]=r;
    log('trial',key,r);
  }
  for(const k of ['earlier','protected']){
    retention[k]=await measure(familiar,configs[k]);
    log('retention',k,retention[k]);
  }
  return {seed,system,axis,initial:sha(start),session,runs,scarcity,retention,elapsed:performance.now()-stamp};
}

function contrast({source,scarce,target,familiar},a){
  const picture=s=>sha(apparatus(s).show());
  const seen=new Set([...source,...scarce,...familiar,...[0,1,2].flatMap(s=>series(revision,a.system,'acquire',s))].map(picture));
  const overlap=target.filter(s=>seen.has(picture(s)));
  const structural=v=>sha([v.quantity,v.sites.map(t=>[t.surface,t.parallel,t.aligned,t.echo,t.equal,t.lock]).sort()]);
  const prior=new Set([...source,...[0,1,2].flatMap(s=>series(revision,a.system,'acquire',s))].map(structural));
  const tilted=new Set(familiar.map(structural));
  const echo=target.filter(t=>prior.has(structural(t)));
  const regular=target.filter(t=>tilted.has(structural(t)));
  assert.equal(overlap.length,0);
  assert.equal(echo.length,0);
  const pairs=[];
  for(const [i,t]of target.entries()){
    if(t.variant!==1)continue;
    const match=k=>target.findIndex(v=>v.category===t.category&&v.variant===k&&v.view===t.view);
    const short=match(3),long=match(4);
    assert.equal(picture(t),picture(target[short]));
    const x=apparatus(t).show(),y=apparatus(target[long]).show();
    assert.deepEqual(x.frame,y.frame);
    assert.deepEqual(x.menu,y.menu);
    assert.equal(y.remaining-x.remaining,3);
    pairs.push({i,short,long});
  }
  return {training:echo.length,openings:overlap.length,earlierShapes:regular.map(t=>[t.base,t.view]),pairs};
}
const count=(rs,p)=>rs.filter(p).length;
function received(t){
  return t.rows.flatMap(r=>r.steps.flatMap((step,i)=>{
    if(!step.invested)return [];
    const f=step.feedback?.result;
    const resolved=f?.revision==='outstanding-intermediate'?r.steps[i+1]?.feedback?.result:f;
    return [{step:i,base:r.base,view:r.view,secure:step.invested.secure,signal:resolved?.signal??null,
      challenged:step.invested.signal,alternative:step.invested.alternative}];
  }));
}
function costs(){
  const ids=new Set(),program=new Set();
  const n={episodes:0,actions:0,cuts:0,peak:0};
  function note(r){
    program.add(sha(r.open.receipt));
    n.episodes+=r.rows.length;n.actions+=r.summary.actions;
    n.cuts+=r.summary.outcome.cuts;n.peak=Math.max(n.peak,r.summary.peakWidth);
  }
  function result(){
    assert.equal(program.size,1);
    return {...n,processes:ids.size,program:[...program][0]};
  }
  return {ids,note,result};
}
const same=(a,b)=>assert.equal(sha(a),sha(b));
function checkRecord(row,seed,a,axis,meter){
  const {session,runs,scarcity,retention}=row;
  const {system,prior,start}=a;
  const scenes=setup(seed,system,axis);
  const {source,target,scarce,familiar}=scenes;
  const pairing=contrast(scenes,a);
  assert.equal(row.seed,seed);
  assert.equal(row.axis,axis);
  assert.equal(row.system,system);
  assert.equal(row.initial,sha(start));
  const controls=conditions(a,session);
  const review=(run,scenario,setting)=>{
    checkLaunch(meter.ids,run);
    meter.note(run);
    assert.equal(run.setup.packet,sha(setting.packet));
    assert(run.rows.every(t=>t.packet===run.setup.packet));
    assert.deepEqual(run.settings,setting.settings);
    run.scores=checkPublic(run,scenario,false,new Map());
  };
  for(const [k,policy]of Object.entries(settings)){
    const r=session[k];
    assert.deepEqual(r.settings,policy);
    const next=verifyLearning(r,source,prior,start,meter.ids);
    meter.note(r);
    if(['direct','flat','permutation'].includes(k))same(next,session.safety.final.packet);
    review(scarcity[k],scarce,{packet:start,settings:policy});
  }
  for(const [k,c]of Object.entries(controls)){
    review(runs[k],target,c);
    for(const pair of pairing.pairs){
      const x=runs[k].rows[pair.i].steps[0],y=runs[k].rows[pair.short].steps[0];
      assert.deepEqual(x.action,y.action);
    }
  }
  for(const k of ['earlier','protected'])review(retention[k],familiar,controls[k]);
  const tested=s=>Object.fromEntries(Object.entries(s).map(([k,v])=>[k,received(v)]));
  const sameChoices=(s,k,h)=>assert.equal(difference(s[k],s[h]).same,s[k].rows.length);
  for(const k of ['direct','flat','permutation']){
    sameChoices(session,'safety',k);
    sameChoices(runs,'protected',k);
  }
  sameChoices(session,'earlier','withheld');
  sameChoices(scarcity,'earlier','withheld');
  sameChoices(runs,'ordinary','denied');
  sameChoices(runs,'local','withheld');
  assert(scarcity.safety.rows.every(r=>r.steps.every(t=>!t.invested)));
  for(const r of Object.values(session)){
    const domains=new Set(r.rows.flatMap(v=>v.experience.measurements.map(t=>t.domain)));
    assert.equal(domains.size,1);
  }
  assert.equal(controls.withoutSource.packet.profiles.length,controls.protected.packet.profiles.length-1);
  assert.equal(controls.parent.packet.profiles.length,0);
  const changed=difference(session.withheld,session.safety);
  return {pairing,learn:tested(session),scarce:tested(scarcity),changed,
    againstEager:difference(scarcity.eager,scarcity.safety),
    acquisition:session.safety.rows.map(t=>t.experience.measurements.length),
    learned:session.safety.study.parent,ordinary:session.earlier.study.parent};
}
function examine(records,seed,old){
  const meter=costs();
  const rows=[];
  assert.equal(records.length,4);
  for(const a of old)for(const axis of scenarios){
    const row=records.find(t=>t.axis===axis&&t.system===a.system);
    rows.push(checkRecord(row,seed,a,axis,meter));
  }
  const groups=scenarios.map(axis=>{
    const data=records.filter(t=>t.axis===axis);
    const prior=data.map(t=>({system:t.system,runs:t.retention}));
    const target=summarize(data,'earlier','protected');
    const retained=summarize(prior,'earlier','protected');
    const detail={};
    for(const k of Object.keys(data[0].runs)){
      const all=data.flatMap(t=>t.runs[k].scores.map((s,i)=>({...s,...t.runs[k].rows[i]})));
      detail[k]=Object.fromEntries(Object.entries(Object.groupBy(all,r=>r.family+'/'+r.stratum))
        .map(([name,g])=>[name,[count(g,t=>t.credit),g.length,count(g,t=>t.reachable)]]));
    }
    return {axis,target,retained,detail};
  });
  return {bill:meter.result(),rows,groups};
}
function print(verdict){
  console.log(verdict.bill);
  for(const {changed:g,learn:h,scarce} of verdict.rows)console.log('tests',g.changes.length,g.aligned,
    h.safety.length,h.withheld.length,scarce.safety.length,scarce.eager.length);
  for(const {axis,target,retained}of verdict.groups){
    for(const [k,{summary:x,base:b,againstPrior:d}]of Object.entries(target))
      console.log(axis,k,x.credits,b.both,x.actions,x.undo,d.gains.length,d.losses.length);
    const t=retained.protected;
    console.log(axis,'retained',t.summary.credits,t.againstPrior.gains.length,t.againstPrior.losses.length);
  }
}
const git=(...args)=>execFileSync('git',args,{encoding:'utf8'}).trim();
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [root,part]=process.argv.slice(2);
  const old=initial();
  if(root){
    assert.equal(git('status','--porcelain'),'');
    const seed=git('rev-parse','HEAD');
    const files=[];
    for(const a of old)for(const axis of scenarios){
      const key=String(a.system)+axis;
      const path=root+'-'+key+'.json.gz';files.push(path);
      if(part&&part!==key)continue;
      if(!existsSync(path))save(path,await generate(seed,a,axis));
      assert.equal(load(path).seed,seed);
    }
    if(!part){
      const records=files.map(load);
      const verdict=examine(records,seed,old);
      save(root+'.json.gz',{records,seed,verdict});
      print(verdict);
    }
  }else{
    const {records,seed,verdict}=load(assets);
    const got=examine(records,seed,old);
    assert.deepEqual(got,verdict);print(got);
  }
}
