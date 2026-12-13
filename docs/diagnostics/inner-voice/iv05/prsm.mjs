// One process per condition. Redirect only the IV-03 runner's observer
// import. Neither a solver module nor an earlier witness is rewritten.
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {labels} from '../iv03/common.mjs';

const modes=['base','observe','global','broad','active','withdraw','restore','mute','induce','omitEpisode'];
const [cmd,name,folder]=process.argv.slice(2);
const dir=cmd==='--one'?folder:name;
const file=mode=>join(dir,'prsm-'+mode+'.json');
const load=async path=>JSON.parse(await readFile(path,'utf8'));
const save=async (path,x)=>writeFile(path,JSON.stringify(x)+'\n');

if(cmd==='--one') {
  assert.ok(modes.includes(name));
  await mkdir(dir,{recursive:true});
  const native=new URL('../iv03/prsm-native.mjs',import.meta.url);
  const adapter=new URL('./prsm-adapter.mjs',import.meta.url);
  const hooks=registerHooks({
    resolve(spec,context,next) {
      if(context.parentURL===native.href && spec==='./prsm.mjs')
        return {url:adapter.href,shortCircuit:true};
      return next(spec,context);
    }
  });
  const mode=['base','observe','mute'].includes(name)?name:'initial';
  process.argv.splice(2,Infinity,mode,file(name),name);
  try {await import(native.href);} finally {hooks.deregister();}
  const run=await load(file(name));
  const {out,time}=run;
  assert.equal(out.mode,mode);
  out.mode=name;
  assert.ok(time.monitoring<2000);
  assert.equal(out.credits,6);
  if(name!=='base') {
    assert.ok(out.rows.every(x=>x.selected?.cost===1));
    if(name==='observe')assert.ok(out.rows.every(r=>!r.applied));
  }
  await save(file(name),run);
} else if(cmd==='--join') {
  const {response,contract}=await import('./prsm-adapter.mjs');
  const {revise}=await import('./control.mjs');
  const [{result:old},...runs]=await Promise.all([load(new URL('../iv03/prsm.json',import.meta.url)),
    ...modes.map(mode=>load(file(mode)))]);
  const [base,obs,global,broad,active,withdraw,restore,mute,induce,omit]=runs.map(x=>x.out);
  const report=runs.map(({out,time},i)=>{
    const {mode,credits,actions,costs,trace,summary,rows,trajectory}=out;
    assert.equal(mode,modes[i]);
    const revised=['active','restore','mute','induce'].includes(mode);
    const reference=old.report[revised?2:0];
    assert.equal(credits,6);
    for(const key of ['actions','costs','trace','summary'])assert.deepEqual(out[key],reference[key]);
    assert.deepEqual(trajectory,revised?active.trajectory:base.trajectory);
    const first=trajectory.findIndex((t,j)=>String(t.command)!==String(base.trajectory[j].command));
    assert.equal(first,revised?23:-1);
    if(first!==-1) {
      assert.deepEqual(trajectory.slice(0,first),base.trajectory.slice(0,first));
      assert.equal(trajectory[first].before,base.trajectory[first].before);
    }
    const remaps=rows.filter(r=>r.applied).map(r=>r.n);
    assert.deepEqual(remaps,revised?[17,18,20,24]:['broad','omitEpisode'].includes(mode)?[17,18]:[]);
    const links=rows.flatMap(r=>r.link?[r.link]:[]);
    if(mode!=='base') {
      assert.deepEqual([rows[1].comparison.verdict,rows[5].comparison.verdict],['redundant','progress']);
      for(const r of rows) {
        assert.deepEqual(Object.keys(r.fields),labels);
        assert.ok(labels.slice(0,3).every(k=>r.fields[k].status==='orange'));
        assert.ok(labels.slice(3).every(k=>['orange','missing'].includes(r.fields[k].status)));
        if(mode==='mute')assert.ok(labels.slice(3).every(k=>r.fields[k].status==='missing'));
        if(r.regulation)assert.deepEqual(revise(r.regulation.input),r.regulation.review);
      }
      if(revised) {
        assert.deepEqual([rows[23].link.from,rows[23].link.grade],[17,'changed']);
        assert.equal(rows[23].link.evidence,rows[16].after);
        assert.equal(rows[23].before,obs.rows[23].before);
        assert.equal(rows[23].selected.budget,rows[23].link.budget);
        assert.equal(rows[23].link.command,trajectory[23].command.join(','));
        assert.equal(rows[23].link.without,base.trajectory[23].command.join(','));
        assert.equal(rows[17].regulation.review.verdicts.split,'untested');
        assert.equal(rows[17].link,null);
        assert.equal(rows[19].regulation.review.verdicts.split,'contradicted');
        assert.equal(rows[19].regulation.review.verdicts.initial,'untested');
        assert.equal(rows[19].retained,rows[16].after);
      } else assert.ok(!links.some(l=>l.from===17));
    }
    const coverage=Object.fromEntries(labels.map(k=>[k,rows.filter(r=>r.fields[k].status==='orange').length]));
    const dialogue=!rows.length||mode==='mute'?null:{
      // Pre-action questions explain choices already being made by SIC.
      advisoryBefore:rows.filter(r=>r.pre.question).length,
      after:rows.filter(r=>r.post?.question).length,
      silent:rows.filter(r=>!r.pre.question&&!r.post?.question).length,
      suggestedOnly:rows.filter(r=>r.proposal&&!r.applied).map(r=>r.n)
    };
    return {mode,credits,actions,costs,trace,summary,different:first<0?null:first+1,remaps,links,dialogue,
      coverage:rows.length?coverage:null,time};
  });
  assert.equal(obs.rows[16].revision,'proposed');
  assert.equal(obs.rows[16].fields.usedAt.status,'missing');
  assert.equal(global.rows[16].regulation.action,'abstain');
  assert.equal(broad.rows[19].regulation.action,'retire');
  assert.equal(broad.rows[19].retained,null);
  assert.equal(active.rows[16].revision,'applied');
  assert.equal(active.rows[16].fields.usedAt.status,'orange');
  assert.equal(active.rows[23].fields.usedAt.status,'missing');
  assert.equal(withdraw.rows[16].withdrawal.action,'abstain');
  assert.deepEqual(restore.rows[16].withdrawal.restoredFrom,[active.rows[16].before,active.rows[16].after]);
  assert.deepEqual(mute.rows.map(r=>r.retained),active.rows.map(r=>r.retained));
  assert.equal(induce.rows[19].training.learned.key,'empty');
  assert.equal(induce.rows[19].training.learned.value,true);
  assert.equal(omit.rows[19].training.learned,null);
  assert.equal(omit.rows[16].retained,induce.rows[16].retained);
  assert.deepEqual(omit.trajectory.slice(0,23),induce.trajectory.slice(0,23));
  assert.equal(omit.rows[19].retained,null);
  const mixed=active.rows[16].regulation.input;
  for(const out of [obs,global,broad,restore,mute])assert.deepEqual(out.rows[16].regulation.input,mixed);
  const ablations={};
  for(const k of Object.keys(mixed.premises)) {
    const copy=structuredClone(mixed);
    delete copy.premises[k];
    const review=revise(copy);
    if(['bound','scoped','identity'].includes(k))
      assert.ok(Object.values(review.verdicts).every(v=>v==='suspended'));
    if(k==='measurementEvidence')assert.deepEqual([...review.selective].sort(),['initial','split']);
    if(k==='linkEvidence')assert.equal(review.verdicts.reading,'contradicted');
    ablations[k]={review,action:response(copy,'selective',false,true)};
    copy.premises[k]=mixed.premises[k];
    assert.deepEqual(revise(copy),revise(mixed));
  }
  // Constructed contrast to the genuine A20. Toggle only whether the narrow
  // scope was under test. A contradiction now retires the preference too.
  const changed=contract({...active.rows[19].regulation.evidence,empty:true});
  assert.equal(response(changed,'selective',true,false),'retire');
  const witness=n=>active.rows[n-1];
  const extract=r=>({n:r.n,before:r.before,after:r.after,selected:r.selected,
    regulation:r.regulation,applied:r.applied,retained:r.retained,link:r.link,
    fields:r.fields,revision:r.revision,alsoBefore:r.alsoBefore});
  const result={report,ablations,training:{complete:induce.rows[19].training,cut:omit.rows[19].training},constructedRetirement:{input:changed,review:revise(changed)},
    reference:[17,24].map(n=>extract(obs.rows[n-1])),active:[2,6,17,18,20,24].map(witness).map(extract),
    broad:extract(broad.rows[19]),withdrawal:withdraw.rows[16].withdrawal,restoration:restore.rows[16].withdrawal};
  await save(join(dir,'prsm.json'),result);
  console.log('PRSM IV-05',report.map(r=>[r.mode,r.actions,r.different,r.time.monitoring]));
} else throw Error('--one MODE DIR | --join DIR');
