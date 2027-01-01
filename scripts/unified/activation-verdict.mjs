import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {read,save,digest} from './harness.mjs';
import {frozenBatch} from './open-batches.mjs';
import {asset as previous} from './service-order-verdict.mjs';
import {reportCost} from './reconstruct.mjs';
import {outcomes} from './surface-attribution.mjs';
import {policies,names} from './activation-projects.mjs';

export const source='1ad70d9d73f222831fcc0eae5b6ce3c9283d86cd';
export const asset='docs/unified/evidence/U806b-native.json.gz';

// An experiment can have the predicted contact and an unexpected
// consequence. Reconstruct both independently of the eventual credit.
function present(state,plates){
  const all=new Set(['agents','crates','covered','mirrors','threats'].flatMap(k=>state[k]??[]));
  return plates.length>0&&plates.every(p=>all.has(p));
}
export function checkStep(p,r,spent){
  const q=p.project,steps=q.steps.length;
  assert.equal(q.constraint,'test-activation');
  assert(steps>0&&steps===q.legs.length);
  assert.equal(q.exercise.length,q.info.filter(t=>t.test==='combined-effect').length);
  for(const {gates,plates,missing}of q.exercise){
    const need=p.requests.find(t=>t.end==='response-to-conjunction/'+gates.join('-'));
    assert(need&&q.scope.includes(need.id));
    assert.equal(need.test,'observe-combined-effect');
    assert.deepEqual(need.information.requires,plates);
    assert.deepEqual(need.information.affected,gates);
    assert.deepEqual(need.missing,missing);
    assert(missing.length&&missing.every(i=>plates.includes(i)));
    assert(present(q.ending,plates));
    assert(q.info.some(t=>t.test==='combined-effect'&&t.in===steps&&digest(t.sites)===digest(gates)));
  }
  if(steps!==1)return;
  assert(spent.probes>0&&spent.investigations>0);
  const measure=r.reads.find(t=>t.relation==='mobility');
  return {present:measure?.actual?q.exercise.every(t=>present(measure.actual,t.plates)):null,
    outcome:r.outcome,revision:measure?.revision,credit:r.credit};
}
export function inspectOpportunity(a,settings,remaining){
  const x=a.activation;
  if(a.investigation?.reopened)assert(settings.reconsider);
  for(const t of a.influence??[]){
    assert(settings.activateCuts&&settings.marginal);
    for(const p of t.positions)
      assert.equal(p.required,p.before!=null&&(p.after==null||p.after>p.before));
    assert.equal(t.use,!!settings.uncut||(settings.localGate?t.close:t.positions.some(p=>p.required)));
  }
  if(!x)return;
  assert(settings.activateCuts);
  assert(x.sites.length&&x.plates.length);
  assert(x.expanded<=a.expanded&&x.transitions<=a.transitions);
  if(x.allowed&&!x.complete)assert(!settings.noMilestone&&x.length&&x.length<remaining);
  if(x.allowed)assert(x.length);
  if(x.complete)assert(x.allowed);
  if(x.firstSeen!=null)assert(x.firstSeen>0);
  if(a.influence){
    assert(!settings.omitMarginal);
    assert.deepEqual([...new Set(a.influence.filter(t=>t.use).flatMap(t=>t.gates))],x.sites);
  }
}
export function follow(r,settings){
  const rows=[];
  for(const [i,e]of r.events.entries()){
    const {proof:p,review:u}=e,q=p.project;
    const a=p.attempts.find(t=>t.activation||t.influence||t.investigation?.reopened);
    const m=u?.reads.find(t=>t.relation==='mobility');
    if(!a&&!q?.exercise&&!m?.revision)continue;
    const {spent}=reportCost(e);
    if(a)inspectOpportunity(a,settings,p.remaining);
    const final=q?.exercise?checkStep(p,u,spent):undefined;
    if(q?.exercise&&q.revalidated&&q.steps.length>1&&!a&&!m?.revision)continue;
    rows.push({at:i+1,scope:p.scope,turn:p.at+1,remaining:p.remaining,
      reopened:a?.investigation?.reopened,influence:a?.influence,
      search:a?.activation,chosen:q?.constraint,length:q?.steps.length,
      resumed:q?.revalidated,command:p.command,exercise:q?.exercise,final,
      outcome:u?.outcome,revision:m?.revision,spent});
  }
  return rows;
}
export function results(batch){
  const report=outcomes(batch,{source,names,policies,previous,control:'prior'},
    {factors:['prior','contact','activation','model']});
  const trials={},usage={};
  for(const {arm,result:r}of batch.items){
    const rows=follow(r,policies[arm].surface);
    if(rows.length)(trials[arm]??={})[r.code]=rows;
    const u=usage[arm]??={offers:0,used:0,search:0,full:0,partial:0,started:0,
      final:0,contact:0,revisions:0,changed:0};
    for(const t of rows){
      if(t.reopened?.offered){
        u.offers++;
        if(t.chosen==='unexplained-contact')u.used++;
      }
      if(t.search){
        u.search++;
        if(t.search.allowed)u[t.search.complete?'full':'partial']++;
      }
      if(t.exercise&&!t.resumed)u.started++;
      if(t.final){
        u.final++;
        if(t.final.present)u.contact++;
        if(t.revision)u.revisions++;
      }
      if(t.revision)u.changed++;
    }
  }
  return JSON.parse(JSON.stringify({...report,trials,usage}));
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [out=asset,root]=process.argv.slice(2);
  if(root)assert(!existsSync(out));
  const batch=root?{...frozenBatch(root,names),linkage:read(root+'/linked.json.gz')}:read(out);
  const report=results(batch);
  if(root)save(out,{...batch,report});
  assert.equal(digest(read(out).report),digest(report));
  for(const [arm,{all:q}]of Object.entries(report.data))
    console.log(arm,q.complete,q.won,q.steps,q.maxBranches,q.spent.edges,Object.keys(report.differences[arm]));
  console.log(report.total,JSON.stringify(report.usage));
}