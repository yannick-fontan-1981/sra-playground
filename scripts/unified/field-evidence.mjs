import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,digest,evidence,sum} from './harness.mjs';
import {verifyBatches} from './transfer-score.mjs';
import {visual} from './graduate-depth.mjs';
import {statistics} from './graduate-field-motion.mjs';

export const removed=['settle','retention','seamspace','driftclock','crossing','releaseforce'];
const full='counted-factoredfield';
const absent=full+'without';
const empty='counted-factoredneutralallatfield';
const pairs=removed.flatMap((a,i)=>removed.slice(i+1).map(b=>[a,b]));
const count=(a,f)=>a.filter(f).length;
function arms(data,order,reference){
  assert.deepEqual(data.arms.map(t=>t.manifest.policy),order);
  const codes=reference.rows.map(t=>t.code);
  const bank=new Map();
  for(const a of data.arms){
    for(const name of ['source','fingerprint','node'])assert.equal(a.manifest[name],reference.manifest[name]);
    const valid=verifyBatches(a,[codes]);
    for(const [i,r]of a.rows.entries()){
      assert.equal(r.code,codes[i]);assert.equal(r.opening,reference.rows[i].opening);
      assert.equal(r.levels,reference.rows[i].levels);
    }
    bank.set(a.manifest.policy,valid);
  }
  return bank;
}
export function checkProjections(r,h){
  assert.equal(r.hash,h.source);assert.equal(r.code,h.code);
  assert.equal(h.proof,digest({levels:h.levels,rows:h.rows}));
  assert.equal(r.steps.length,h.rows.length);
  assert.equal(r.levels,h.levels.length);assert(r.finished);
  for(const [i,t]of h.rows.entries()){
    const s=r.steps[i];
    assert.equal(t.i,i);assert.equal(t.level,s.level);
    assert.equal(t.before,i?r.steps[i-1].after:r.opening);
    assert.equal(t.main.signature,s.after);assert.equal(t.main.action,s.action);
    assert.equal(t.main.film,s.film);
    assert.deepEqual(t.response,r.intents[i].response);
    assert.deepEqual({...t.proof,terminal:t.main.expected==='credit'},r.intents[i].inference);
    const actions=[t.main,...t.branches].sort((a,b)=>a.action-b.action);
    assert.equal(actions.length,new Set(actions.map(q=>q.action)).size);
    assert.equal(t.commitment,digest(actions.map(({action,expected,rivals})=>({action,expected,rivals}))));
    for(const q of actions){
      assert.equal(q.rivals.length,t.laws.length);
      assert.equal(q.credit,q.actual==='credit');
      assert.equal(q.restarted,q.actual===h.levels[s.level-1].opening);
      assert.equal(q.verdict,['unknown','risk'].includes(q.expected)?q.expected:q.actual==='unreadable'?
        'unreadable':q.actual===q.expected?'match':'error');
    }
  }
  assert.deepEqual(h.stats,statistics(h.rows,h.stats.costs));
  const tests=x=>count(h.rows,t=>t.proof.tests[x]);
  return {won:r.won,steps:r.steps.length,cost:r.cost,distinctions:tests('C13'),partial:tests('C27'),
    lostContacts:count(h.rows,t=>t.response.preservation?.remaining<t.response.preservation?.prior),
    eliminated:sum(h.rows,t=>t.response.removed),...h.stats};
}
export function jointEffect(all,first,second,neither){
  const values=[neither,first,second,all];
  return {values,interaction:all-first-second+neither};
}
export async function fieldEvidence(cross=false){
  const records=read(evidence+'U173b-withdrawals.json.gz'),study=read(evidence+'U173c-trials.json.gz');
  const control=records.arms[0];
  const runs=arms(records,[full,empty,...['field',...removed,'fieldrecall'].map(m=>absent+m)],control);
  const double=cross?arms(read(evidence+'U173d-paired.json.gz'),pairs.map(t=>absent+t.join('')),control):null;
  const transformations=await visual(['U173g']);
  assert.equal(study.proof,digest(study.records));
  const codes=control.rows.map(t=>t.code);
  assert.deepEqual(study.records.map(t=>t.code),codes);
  assert.deepEqual([...transformations.keys()],codes);
  const result={};
  for(const [i,run]of control.rows.entries()){
    const {code}=run;
    const proof=checkProjections(run,study.records[i]);
    const charts=transformations.get(code);
    assert.equal(charts.source,control.manifest.source);
    const coverage=charts.coverage;
    const withdrawal=Object.fromEntries([...runs].map(([name,bank])=>{
      const r=bank.get(code);
      return [name===full?'all':name===empty?'empty':name.slice(absent.length),[r.won,r.steps.length]];
    }));
    const interactions={};
    if(cross)for(const [a,b]of pairs){
      const n=double.get(absent+a+b).get(code).won;
      const {values,interaction}=jointEffect(run.won,withdrawal[b][0],withdrawal[a][0],n);
      interactions[a+'.'+b]={values,interaction,complete:jointEffect(...[values[3],values[1],values[2],values[0]]
        .map(k=>+(k===run.levels))).interaction};
    }
    result[code]={...proof,withdrawal,interactions,views:coverage.length,
      successful:count(coverage,t=>t.won===t.levels),transformed:sum(coverage,t=>t.won),gestures:sum(coverage,t=>t.steps)};
  }
  return {source:control.manifest.source,result};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
  console.log(JSON.stringify(await fieldEvidence(process.argv.includes('--pairs'))));
