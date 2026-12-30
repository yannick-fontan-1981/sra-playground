// Questions are committed before the next frame is scanned. Every
// numerical comparison concerns the same tag group and eligible return.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {digest,save,read} from './harness.mjs';
import {subset} from './condition-admissions.mjs';
import {readSample,separate} from './role-availability.mjs';
import {bodyStream} from './bearer-comparison.mjs';
import {ContactHistory} from '../../src/gsa/factors/contact-history.mjs';
import {MotionAccounts,motionBounds} from '../../src/gsa/factors/motion-accounts.mjs';

export function observeMotion(ex){
  const rows=[];
  let prior,tracker,history;
  bodyStream(ex,({m,marks,d,i,serial})=>{
    if(prior?.serial!==serial){tracker=new MotionAccounts();history=new ContactHistory()}
    if(prior?.at!==i)history.interrupt();
    const trial=history.question(m,marks,d)?.trial;
    const questions=tracker.anticipate(m,trial);
    const before={serial,at:i+1,questions,attempted:!!trial};
    const signed=digest(before);
    prior=before;
    return q=>{
      const reading=history.receive(q);
      const result=reading&&tracker.receive(m,q,trial,questions);
      assert.equal(digest(before),signed);
      rows.push({before,signed,...result&&{result}});
    };
  });
  return rows;
}
export function accountTotals(records){
  const stats={episodes:0,tests:0,read:0,stepped:0,possible:0,issued:0,measured:0,unreadable:0,unmade:0,
    limited:0,born:0,disputes:0,separated:0,narrow:0,resets:0,paired:0,hits:0,stationary:0,drift:0,
    parallel:0,contingent:0,chain:0,changing:0,predicted:0,moved:0,corrections:0,damage:0,
    transfer:0,independent:0,other:0};
  const t=stats;
  for(const {episodes}of records)for(const episode of episodes){
    if(episode.length)t.episodes++;
    for(const {before,result,signed}of episode){
      assert.equal(digest(before),signed);
      const {questions}=before;
      t.tests++;if(before.attempted)t.possible++;
      t.issued+=questions.length;
      assert(questions.length<=motionBounds.groups);
      if(!result){t.unmade+=questions.length;continue}
      t.read++;if(result.step)t.stepped++;
      t.born+=result.born.length;t.limited+=result.limited;
      t.unreadable+=result.stale;
      if(!result.step){t.unmade+=questions.length;continue}
      assert.equal(questions.length,result.measurements.length+result.stale);
      for(const m of result.measurements){
        const {predictions:p,active,votes}=questions.find(z=>z.id===m.id);
        t.measured++;
        assert.deepEqual(m.compatible,Object.keys(p).filter(k=>p[k]===m.actual));
        assert.deepEqual(m.retained,active.filter(k=>p[k]===m.actual));
        if(new Set(Object.values(p)).size<2)continue;
        t.disputes++;
        if(m.contradiction)t.resets++;
        if(m.retained.length&&m.retained.length<active.length)t.narrow++;
        if(new Set(active.map(k=>p[k])).size>1){
          t.separated++;
          assert.equal(votes,undefined);
          continue;
        }
        assert.equal(votes,p[active[0]]);
        t.paired++;
        if(active.every(k=>k==='contingent'||k==='chain'))t.transfer++;
        else if(active.length===1&&active[0]==='drift')t.independent++;
        else t.other++;
        const hit=votes===m.actual;
        if(hit)t.hits++;
        for(const k of m.compatible)t[k]++;
        if(m.actual!==p.stationary)t.changing++;
        if(votes!==p.stationary){
          t.predicted++;
          if(hit)t.moved++;
        }
        if(hit&&p.contingent!==votes)t.corrections++;
        if(!hit&&p.contingent===m.actual)t.damage++;
      }
    }
  }
  assert.equal(t.paired+t.separated,t.disputes);
  assert.equal(t.corrections-t.damage,t.hits-t.contingent);
  assert.equal(t.unmade+t.unreadable+t.measured,t.issued);
  return t;
}
// Preserve the pre-action selection of jointly consistent forecasts.
// Match a single running winner on exactly those occasions, then let
// it answer every case in order to account for the cost of abstaining.
export function compareAccounts(records){
  const t={eligible:0,leader:0,forced:0,solo:0,both:0,corrected:0,lost:0,same:0,
    neutral:0,relocation:0,contact:0,moving:0,joint:0,still:0,changing:0,opposed:0,
    drift:0,parallel:0,local:0,away:0};
  for(const {episodes}of records)for(const episode of episodes){
    let history=new Map(),serial;
    for(const {before,result}of episode){
      if(before.serial!==serial){history=new Map();serial=before.serial}
      if(!result?.step)continue;
      for(const {id,active,predictions:p,votes}of before.questions){
        const row=history.get(id)??Object.fromEntries(Object.keys(p).map(k=>[k,0]));
        const champion=Object.keys(row).reduce((a,b)=>row[b]>row[a]?b:a);
        const best=p[champion];
        const reading=result.measurements.find(t=>t.id===id);
        if(!reading||new Set(Object.values(p)).size===1)continue;
        const actual=reading.actual;
        t.eligible++;
        if(best===actual)t.leader++;
        if(p.contingent===actual)t.forced++;
        if(votes!=null){
          t.both++;
          const hit=votes===actual;
          if(hit)t.joint++;
          if(best===actual)t.solo++;
          if(best===votes)t.same++;
          else t[hit?'corrected':best===actual?'lost':'neutral']++;
          if(active.every(k=>k==='contingent'||k==='chain')){
            t.contact++;
            if(p.stationary!==votes)t.moving++;
            if(p.stationary!==votes&&hit)t.relocation++;
          }
          if(hit&&p.stationary===votes)t.still++;
          if(hit&&p.stationary!==votes)t.changing++;
          if(votes!==p.contingent&&hit)t.opposed++;
          if(votes!==p.contingent&&hit&&active.length===1){
            if(active.includes('parallel'))t.parallel++;
            if(active.includes('drift'))t.drift++;
          }
          if(votes!==p.contingent&&hit)t[active.includes('chain')||active.includes('contingent')?'local':'away']++;
        }
        for(const k of reading.compatible)row[k]++;
        history.set(id,row);
      }
    }
  }
  assert.equal(t.joint-t.solo,t.corrected-t.lost);
  assert.equal(t.both,t.same+t.corrected+t.lost+t.neutral);
  assert.equal(t.joint,t.still+t.changing);
  return t;
}

export function obtain(folder){
  const source=read('docs/unified/evidence/U616a-observed.json.gz');
  const records=[];
  for(const code of subset('development')){
    const sample=readSample(folder,code);
    const prior=source.rows.find(r=>r.code===code);
    assert.equal(sample.digest,prior.source);
    const episodes=separate(sample.examples).map(observeMotion);
    for(const [i,e]of episodes.entries()){
      assert.equal(e.length,prior.episodes[i].length);
      for(const [j,t]of e.entries()){
        const b=prior.episodes[i][j];
        assert.equal(t.before.at,b.at);
        assert.equal(!!b.facts,!!t.result);
      }
    }
    records.push({code,source:sample.digest,episodes});
  }
  return {scope:'Previously completed development admissions. Conditional displacement of secondary marks. No control attribution.',
    records,totals:accountTotals(records)};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [folder,target]=process.argv.slice(2);
  const result=obtain(folder);
  if(target)save(target,result);
  for(const r of result.records){
    const t=accountTotals([r]);
    if(t.born)console.log(r.code,t.born,t.disputes,t.paired,t.hits,t.stationary,t.drift,t.contingent,t.moved,t.transfer,t.independent);
  }
  console.log(JSON.stringify(result.totals));
}
