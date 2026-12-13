// Comparison uses witnesses only after the sessions terminate. It has no
// imports from the runtime and cannot write into any running session.
import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
import assert from 'node:assert/strict';
import {inferScope} from '../iv05/control.mjs';
import {labels} from '../iv03/common.mjs';

const dir=process.argv[2], only=process.argv.includes('--export');
const sampleArms=['full','positiveRemoved','negativeRemoved','proofRemoved'];
const modes=only?sampleArms:['base','observe',...sampleArms,'restore','mute','rollback'];
const json=async path=>JSON.parse(await readFile(path));
const digest=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const save=async(name,obj)=>writeFile(join(dir,name),JSON.stringify(obj,null,1)+'\n');
const [old,...runs]=await Promise.all([json(new URL('../iv05/prsm.json',import.meta.url)),...modes.map(m=>json(join(dir,m+'.json')))]);
const out=Object.fromEntries(runs.map(r=>[r.out.mode,r.out]));
const report=[];
const exported={};
for(const [i,{out:r,time}] of runs.entries()){
  const {mode,actions,credits,costs,trace,summary,trajectory,rows,tested,training}=r;
  assert.equal(mode,modes[i]);
  const revised=['full','restore','mute'].includes(mode);
  const ref=old.report.find(s=>s.mode===(revised?'induce':'base'));
  for(const key of ['actions','credits','costs','trace','summary'])assert.deepEqual(r[key],ref[key]);
  assert.equal(trace,digest(trajectory));
  assert.equal(trajectory.length,actions);
  assert.equal(credits,6);
  const overhead=time.probes+time.monitoring+time.forecastMs;
  assert.ok(overhead<2000);
  const reportRow={mode,actions,returns:trajectory.length,series:actions,firstCredit:trajectory.findIndex(t=>t.credits>0)+1,
    credits,costs,trace,summary,time,overhead};
  report.push(reportRow);
  if(!only) {
    const j=trajectory.findIndex((t,k)=>t.command.join()!==out.base.trajectory[k].command.join());
    reportRow.difference=j<0?null:j+1;
    assert.equal(j,revised?23:-1);
    assert.deepEqual(trajectory,revised?out.full.trajectory:out.base.trajectory);
    if(revised) {
      assert.deepEqual(trajectory.slice(0,j),out.base.trajectory.slice(0,j));
      assert.equal(trajectory[j].before,out.base.trajectory[j].before);
    }
  }
  if(mode==='base'||mode==='rollback'){
    assert.equal(rows.length+tested.length+training.length,0);
    continue;
  }
  assert.equal(rows.length,actions);
  assert.equal(tested.length,actions);
  const audit={exact:[],kind:[],boundaries:[],missed:[]};
  for(const [j,t] of tested.entries()){
    const row=rows[j];
    assert.equal(t.forecast.bound,row.before);
    const alternatives=t.forecast.reply??t.forecast.tests.find(q=>q.control===t.choice.control)?.paths;
    assert.ok(Object.keys(alternatives).length>=2);
    assert.deepEqual(Object.keys(row.fields),labels);
    for(const key of labels.slice(0,3))assert.equal(row.fields[key].status,'orange');
    for(const key of labels.slice(3)) {
      assert.ok(['missing','orange'].includes(row.fields[key].status));
      assert.equal(row.fields[key].status==='missing',row.fields[key].text===null);
      if(mode==='mute')assert.equal(row.fields[key].status,'missing');
    }
    const a=t.branch?.first;
    const hit=a?Object.entries(a).every(([k,v])=>tested[j+1]?.choice[k]===v):row.status==='credit';
    if(!hit)audit.missed.push({at:j+1,expected:a??null,actual:tested[j+1]?.choice});
    else (a?a.control?audit.exact:audit.kind:audit.boundaries).push(j+1);
  }
  assert.equal(audit.boundaries.length,credits);
  assert.deepEqual([rows[1].comparison.verdict,rows[5].comparison.verdict],['redundant','progress']);
  assert.deepEqual([rows[16].status,rows[16].separation,rows[17].separation,rows[18].status,rows[19].separation],
    ['contradicted','confirmed','not-tested','confirmed','contradicted']);
  assert.equal(rows[17].link,null);
  const used=rows.filter(x=>x.link?.from===17);
  if(revised) {
    assert.equal(used.length,1);
    const {link,selected}=used[0];
    assert.equal(link.to,24);
    assert.equal(link.grade,'changed');
    assert.equal(link.budget,selected.budget);
    assert.equal(link.command,trajectory[23].command.join());
    assert.equal(link.without,out.proofRemoved.trajectory[23].command.join());
    assert.equal(link.evidence,rows[16].after);
    assert.equal(rows[23].before,out.proofRemoved.rows[23].before);
    assert.equal(rows[23].separation,'confirmed');
    assert.equal(rows[23].fields.usedAt.status,'missing');
  } else assert.equal(used.length,0);
  if(mode==='observe'){
    assert.equal(training.length,0);
    assert.ok(rows.every(r=>!r.applied));
    assert.equal(rows[16].revision,'proposed');
  }else{
    assert.equal(rows[16].retained,rows[16].after);
    assert.equal(rows[17].retained,rows[16].after);
    assert.equal(rows[19].retained,revised?rows[16].after:null);
    const raw=rows.filter(x=>x.training);
    assert.equal(raw.length,training.length);
    const opposition=raw.findIndex(x=>new Set(x.training.episodes.map(s=>s.effect)).size===2);
    assert.ok(opposition>=0);
    const t=training[opposition];
    const origin=raw[opposition].training.episodes;
    assert.deepEqual(origin,out.full.rows[19].training.episodes);
    assert.deepEqual(origin.map(x=>x.source),[rows[16].after,rows[19].after]);
    assert.deepEqual(t.sample.map(x=>x.effect),revised?[true,false]:
      mode==='positiveRemoved'?[false]:mode==='negativeRemoved'?[true]:[null,false]);
    assert.deepEqual(t.learned,inferScope(t.sample));
    assert.equal(t.restored,mode==='restore');
    const literal=t.learned?{key:t.learned.key,value:t.learned.value}:null;
    assert.deepEqual(literal,revised?{key:'empty',value:true}:null);
    if(sampleArms.includes(mode))exported[mode]=literal;
    reportRow.fitAtContrast={at:raw[opposition].n,...t};
  }
  Object.assign(reportRow,{audit,forecastHash:digest(tested),
    committed:rows.filter(r=>r.applied).map(r=>r.n),
    confirmedMeasurements:rows.filter(r=>r.status==='confirmed').map(r=>r.n),
    replies:rows.filter(r=>r.selected.property==='reply').map(r=>r.n),
    advisoryBefore:rows.filter(r=>r.pre.question).length,
    objectionsAfter:rows.filter(r=>r.post?.question).length,
    silent:rows.filter(r=>r.fields.question.status==='missing').length,
    fields:Object.fromEntries(labels.map(k=>[k,rows.filter(r=>r.fields[k].status==='orange').length])),
    links:rows.flatMap(r=>r.link?[r.link]:[])});
}
await save('prsm-rule.json',exported);
if(!only){
  assert.deepEqual(out.mute.rows.map(r=>r.retained),out.full.rows.map(r=>r.retained));
  const evidence=[2,6,17,18,19,20,24,25].map(n=>{
    const {fields,alsoBefore,pre,post,selected,separation,status,link,retained,revision}=out.full.rows[n-1];
    const {branch,choice}=out.full.tested[n-1];
    return {n,choice,branch,selected,separation,status,link,retained,revision,fields,alsoBefore,pre,post};
  });
  await save('prsm-results.json',{report,evidence,rawAtContrast:out.full.rows[19].training.episodes,
    priorRegulatorWithdrawal:old.withdrawal});
}
console.log(JSON.stringify(exported),report.map(r=>[r.mode,r.actions,r.audit?.missed.length]));
