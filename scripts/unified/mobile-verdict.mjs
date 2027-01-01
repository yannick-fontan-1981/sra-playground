// Examiner only. Distinguish a proposed resource, a measured change in
// bearer, and a subsequent use actually observed during the same duty.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {read,save,digest} from './harness.mjs';
import {frozenBatch} from './open-batches.mjs';
import {verifyStudy} from './scope-verdict.mjs';
import {asset as previous} from './contingency-verdict.mjs';
import {names,policies} from './mobile-trials.mjs';

export const source='ed786bd9bebca74aabef0b4f46c0eb323abf594a';
export const asset='docs/unified/evidence/U761b-native.json.gz';
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const forecast=p=>p.forecasts.find(f=>f.change==='relative-position');
const readPosition=r=>r?.reads.find(t=>t.relation==='mobility');
function support(s,site){
  const units=[];
  for(let i=0;i<s.agents.length;i++){
    if(s.agents[i]===site)units.push({role:'agent',layer:i});
    if(s.boxes[i].includes(site))units.push({role:'cargo',layer:i});
  }
  return units.sort((a,b)=>a.role===b.role?a.layer-b.layer:a.role==='agent'?-1:1);
}
function checkUse(events,i,t){
  const turn=events[i+t.in-1];
  if(!turn||turn.proof.scope!==events[i].proof.scope)return;
  const f=forecast(turn.proof),r=readPosition(turn.review);
  if(!f||!r?.actual)return;
  if(f.from.turn!==t.layer)return;
  if(t.cargo){
    if(f.from.boxes[t.layer].includes(t.to)||!r.actual.boxes[t.layer].includes(t.to))return;
  }else if(r.actual.agents[t.layer]!==t.to)return;
  if(!same(t.available,support(f.from,t.site)))return;
  if(t.kind==='surface')assert.equal(t.site,t.to);
  return {at:i+t.in,latent:!!r.latent.length};
}
export function reviewMobile(row){
  const {events}=row;
  const used=[],substitutions=[],revised=[],restored=[],created=[],counters=[];
  let n=0,observed=0,latent=0,confirmed=0,correct=0,gaps=0,terminal=0,rests=0,branches=0,conflicts=0;
  let input=0,asking=0;
  for(const [i,e]of events.entries()){
    const {proof:p,review:r}=e;
    const q=p.project,a=p.attempts.find(t=>t.searches),f=forecast(p),m=readPosition(r);
    const at=i+1;
    if(p.inputs.includes('mobility'))input++;
    if(p.requests.some(t=>t.rel==='mobility'))asking++;
    if(a?.deniedHolder)counters.push({at,...a.deniedHolder});
    if(q?.constraint!=='simultaneous-occupancy'||!r)continue;
    n++;branches=Math.max(branches,r.cost.branches);
    assert(f&&m&&a);
    assert.equal(q.legs.length,q.steps.length);
    assert.deepEqual(q.steps[0],p.command);
    assert.equal(f.ways[0].effect,'expected');
    assert.deepEqual(f.ways.find(t=>t.effect==='stationary').state,f.from);
    assert(q.scope.every(k=>p.requests.some(t=>t.id===k&&t.rel==='mobility')));
    assert(q.basis.every(t=>t.remaining.every(i=>t.sites.includes(i))));
    if(r.reads.some(t=>t!==m&&t.status==='contradicted'))conflicts++;
    if(new Set(p.candidates.map(t=>digest(t.first))).size>1)gaps++;
    if(q.revalidated){
      rests++;
      assert(events[i-1].review.continued);
      assert.deepEqual(events[i-1].proof.project.legs.slice(1),q.legs);
    }else created.push({at,scope:p.scope,command:p.command,
      controls:q.steps.length,requests:p.requests.filter(t=>t.rel==='mobility').map(t=>t.end),
      expanded:a.expanded,transitions:a.transitions,searches:a.searches.map(t=>t.kind),
      conditions:a.needed??[],choices:a.bindings,forced:a.forced??[]});
    if(r.credit){
      assert(m.terminal&&m.status==='unmeasured'&&!m.actual);
      terminal++;
    }else if(m.actual){
      observed++;
      assert(Array.isArray(m.latent));
      latent+=Number(!!m.latent.length);
      const expected=same(f.ways[0].state,m.actual);
      if(expected)confirmed++;
      if(f.ways.some(t=>same(t.state,m.actual)))correct++;
      assert.equal(expected,m.status==='confirmed');
      if(m.revision==='disputed-underlay'){
        assert(!expected&&same(f.from,m.actual));
        const u=f.ways.find(t=>t.effect==='stationary').under;
        assert.equal(u.site,m.site);assert.equal(u.other,m.to);
        assert(u.neighbors.includes(m.to));
        assert.equal(m.from,f.from.turn);
        revised.push({at,site:m.site,beneficiary:m.from,bearer:m.to,stated:u.appearedAs,
          target:p.command,planned:q.steps.length});
      }
    }
    if(a.repair?.compatible){
      const d=a.repair,disputed=readPosition(events[i-1].review);
      assert.equal(disputed.revision,'disputed-underlay');
      assert.equal(disputed.site,d.site);
      assert(same(disputed.actual,f.from));
      const old=events[i-1].proof.project.legs;
      assert.equal(old.filter(t=>t>0).length,d.discarded+d.retained);
      assert.equal(d.retained,q.legs.slice(d.prepared).filter(t=>t>0).length);
      assert(q.legs.length<=p.remaining);
      restored.push({at,...d,turns:q.legs.length,expanded:a.expanded,transitions:a.transitions});
    }
    for(const t of q.witnesses.filter(t=>t.in===1)){
      assert.deepEqual(support(f.from,t.site),t.available);
      const seen=checkUse(events,i,t);
      used.push({at,...t,observed:!!seen&&!seen.latent,terminal:!!r.credit});
    }
    if(!q.revalidated)for(const t of q.substitutions){
      const next=events[i+t.in-1];
      if(!next||next.proof.scope!==p.scope)continue;
      const b=forecast(next.proof),v=readPosition(next.review);
      const change=!!b&&!!v?.actual&&!v.latent.length&&same(support(b.from,t.site),t.from)&&
        same(support(v.actual,t.site),t.to);
      const there=t.firstUse&&q.witnesses.find(u=>u.in===t.firstUse&&u.site===t.site);
      const stamp=there&&checkUse(events,i,there);
      const later=!!stamp&&!stamp.latent&&change&&events.slice(i+t.in-1,stamp.at-1).every(b=>{
        const event=readPosition(b.review);
        return event?.actual&&!event.latent.length&&same(support(event.actual,t.site),t.to);
      });
      substitutions.push({at,scope:p.scope,changed:i+t.in,change,...t,later,passed:later?stamp.at:null});
    }
  }
  return {input,asking,n,observed,latent,confirmed,correct,multiple:gaps,terminal,rests,branches,conflicts,
    created,used,substitutions,revised,restored,counters};
}
export function results(batch){
  const report=verifyStudy(batch,{source,names,policies,previous,control:'without',factors:null});
  assert.deepEqual(batch.linkage['gsa/knowledge/atlas/pledges.mjs'].parts,[[109,176]]);
  assert(!Object.keys(batch.linkage).some(v=>/layered-plans|rival-support|role-ensemble|coexistence/.test(v)));
  const rows={},interaction=[];
  for(const {arm,result:r}of batch.items){
    const m=reviewMobile(r);
    if(m.input||m.asking)(rows[arm]??={})[r.code]=m;
    if(arm!=='model')continue;
    const arms=['neither','finalonly','repaironly','model'];
    const vals=arms.map(name=>batch.items.find(t=>t.origin.code===r.code&&t.arm===name).result);
    if(new Set(vals.map(t=>t.hash)).size===1)continue;
    const levels=vals.map(t=>t.won),[w,p,c,u]=levels;
    interaction.push({code:r.code,levels,steps:vals.map(t=>t.steps.length),interaction:u-p-c+w,
      joint:Math.max(0,u-Math.max(w,p,c))});
  }
  return {...report,rows,interaction};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [out=asset,root]=process.argv.slice(2);
  if(root)assert(!existsSync(out));
  const batch=root?{...frozenBatch(root,names),linkage:read(root+'/linked.json.gz')}:read(out);
  const report=results(batch);
  if(root)save(out,{...batch,report});
  assert.equal(digest(read(out).report),digest(report));
  for(const a of names){
    const r=report.data[a].all,c=r.coupling;
    console.log(a,r.complete,r.won,r.steps,c.tests,c.returned,c.plans,c.conjectures,c.more,c.less,r.maxBranches,r.cuts);
  }
  console.log(report.total,JSON.stringify(report.joint));
  console.log('checks',report.audit.filter(t=>!t.direct||!t.stable));
}
