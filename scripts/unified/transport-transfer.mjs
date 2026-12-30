// Examiner only. Pair admissions on their actual openings, anonymous
// memory folds, budgets, actions, forecast records and native feedback.
import assert from 'node:assert/strict';
import {join,resolve} from 'node:path';
import {execFileSync} from 'node:child_process';
import {read,save,digest,sum,game,matchSet,check} from './harness.mjs';
import {inspect,pathFor,trainingPacket} from './panel.mjs';
import {replay} from './replay.mjs';
import {coordinates} from '../../src/gsa/factors/reference-frame.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {meshes} from '../../src/gsa/factors/mesh.mjs';
import {describeField} from '../../src/gsa/factors/visits.mjs';

export const frozen='4c58ab4f956d02a8a93cdcd616ce78f1def8b327';
export const games=['HANO','THER','ZIPP'];
export const policies={
  control:'factoredsharedparticipants',
  active:'factoredcontinuityproof',
  noReservation:'factoredcontinuityproofwithoutexclusive',
  noPriority:'factoredcontinuityproofwithoutrankproof',
  noContinuation:'factoredcontinuityproofwithoutresumewitness',
  neither:'factoredcontinuityproofwithoutexclusiveresumewitness',
  adverse:'factoredexclusiverank'
};
const views=['native','combined','mirror','palette'];
const arms=views.flatMap(view=>Object.entries(policies).flatMap(([id,name])=>
  view==='native'||['control','active'].includes(id)?[{view,id,policy:'counted-'+name}]:[]));
const archive='docs/unified/transport/transfer.json.gz';
export function run(folder,root){
  const git=(...args)=>execFileSync('git',args,{cwd:root,encoding:'utf8',windowsHide:true}).trim();
  assert.equal(git('rev-parse','HEAD'),frozen);
  assert.equal(git('status','--porcelain','--untracked-files=all'),'');
  for(const {view,policy} of arms){
    execFileSync(process.execPath,['scripts/unified/panel.mjs',folder,policy,view,games.join(','),'1'],
      {cwd:root,stdio:'inherit',windowsHide:true});
  }
  assert.equal(git('rev-parse','HEAD'),frozen);
}
const sorted=a=>[...a].sort((a,b)=>a-b);
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const beforeGame=p=>({code:p.code,levels:p.levels,seed:p.seed,opening:p.opening,
  memory:p.memory,budgets:p.budgets,source:p.source,fingerprint:p.fingerprint,node:p.node});
const compact=entry=>JSON.parse(JSON.stringify(entry));

function tickets(r,decisions){
  return decisions.map((d,i)=>{
    const q=d.modeling?.question,signal=d.modelReceipt;
    const a=q?.allocation,c=q?.course;
    const distribution=a&&{phase:a.phase,from:a.from,to:a.to,object:a.object,ledger:a.ledger,
      goal:a.proposal.desired,continuation:a.continuation,developed:q.expansion,
      charged:a.pricing?.paid,recipients:a.recipients?.spent,delivery:signal.delivery};
    const borrowed=c?.exclusive;
    const course=c&&{law:c.law,box:c.box,step:c.step,from:c.from,to:c.to,flow:c.flow,visit:c.visit,
      selected:signal?.itinerary?.find(t=>t.selected)};
    const first=i===0||r.steps[i-1].level!==r.steps[i].level;
    // The repeated route on a suffix is not a new planning session.
    const initial=first&&c?{expanded:c.expanded,nodes:c.margins?.nodes,exact:c.nodes,
      x:c.x,y:c.y,proof:borrowed,start:c.start,goal:c.goal}:undefined;
    return compact({id:d.ticket,decision:d.source,returnRef:d.after,relation:q?.relation,
      frame:q?.referenceFrame,prediction:d.prediction,outcome:d.outcome,distribution,course,initial});
  });
}

function totals(r){
  let at=0;
  return r.cost.map((actions,k)=>{
    const rows=r.tickets.slice(at,at+=actions),allocated=rows.map(t=>t.distribution).filter(Boolean);
    const first=rows[0]?.initial,proof=first?.proof;
    const continuation=allocated.filter(a=>a.continuation);
    const closed=rows.filter(t=>t.course?.selected?.confirmed||t.distribution?.delivery?.allocation?.confirmed||
      t.distribution?.delivery?.allocation?.credit);
    return compact({level:k+1,actions,credit:k<r.won,first:r.steps[at-actions]?.point,confirmed:closed.length,
      ...first?.nodes!=null&&{support:first.nodes,optimize:first.exact,
        matchings:proof?.rounds?.length??0,removed:sum(proof?.rounds??[],t=>t.removed),
        tested:proof?.priority?.separates},
      ...first?.expanded!=null&&{expanded:first.expanded,checks:proof?.checks??0,
        refused:proof?.refused??0,blocked:proof?.blocked??0,ranked:proof?.ranked??0},
      ...allocated.length>0&&{allocated:allocated.length,developed:sum(allocated,t=>t.developed??0),
        pricing:sum(allocated,t=>t.charged??0),recipients:sum(allocated,t=>t.recipients??0),
        reused:continuation.length,verified:sum(continuation,t=>t.continuation.projected),
        temporary:continuation.filter(t=>t.continuation.recovered.length).length}});
  });
}

export async function collect(folder,subset=arms){
  const episodes=[];
  for(const {view,policy,id} of subset){
    const {manifest,rows}=read(join(folder,view,policy,'panel.json.gz'));
    assert.equal(manifest.source,frozen);
    assert.equal(manifest.view,view);assert.equal(manifest.policy,policy);
    matchSet(rows,games);
    for(const code of games){
      const packet=read(pathFor(folder,policy,view,code));
      const r=inspect(packet,manifest),a=packet.receipt;
      assert.equal(r.code,code);
      assert.equal(r.source,frozen);
      assert.equal(r.receipt,rows.find(t=>t.code===code).receipt);
      assert.equal(a.memoryDigest,digest(await trainingPacket(policy,code)));
      assert(!a.factorModules.some(t=>/\/games\/|\/transport\/|\/scripts\//.test(t)));
      for(const name of ['gsa/exclusive-resources.ts','gsa/incidence-capacity.ts','gsa/verified-continuation.ts'])
        assert(a.factorModules.includes(name));
      const episode={id,code,view,policy,source:r.source,fingerprint:r.fingerprint,node:manifest.node,
        memory:a.memoryDigest,modules:a.modules,budgets:a.budgets,levels:r.levels,
        seed:r.seed,opening:r.opening,state:r.state,won:r.won,cost:r.cost,finished:r.finished,
        steps:r.steps,hash:r.hash,audit:r.audit,receipt:r.receipt,tickets:tickets(r,a.unified.decisions)};
      episodes.push({...episode,metrics:totals(episode)});
    }
  }
  return episodes;
}

function verifyCount(t){
  const a=t.distribution;
  return a.ledger.split('/').reduce((n,s,k)=>n+(s?s.split(',').filter(x=>a.goal[+x].includes(k)).length:0),0);
}
function example(episode,before,after,i){
  const {tickets,steps,code}=episode,t=tickets[i];
  const p=t.initial?.proof;
  if(code==='HANO'){
    const c=t.distribution?.continuation;
    if(!c?.recovered.length||t.distribution.phase!=='select')return;
    const debt=c.recovered[0];
    const lose=i+2*debt.step+1,recover=i+2*debt.after+1;
    if(!tickets[recover+1]?.distribution||steps[recover+1].level!==steps[i].level)return;
    const first=tickets[lose],second=tickets[recover];
    assert.equal(first.distribution.phase,'apply');
    assert.equal(second.distribution.phase,'apply');
    const counts=[first,tickets[lose+1],tickets[recover+1]].map(verifyCount);
    assert(counts[1]<counts[0]&&counts[2]>=counts[0]);
    const evidence=[first,second].map(t=>{
      const {delivery}=t.distribution;
      assert(delivery.allocation.confirmed&&delivery.packets.length);
      return delivery.packets;
    });
    return {level:steps[i].level,index:i+1,first:lose+1,recovered:recover+1,
      counts,forecast:c,evidence};
  }
  if(!p||!(p.priority||p.example?.at===t.initial.start&&p.blocked))return;
  const axes=t.frame&&coordinates(t.frame,before.frame[0].length,before.frame.length);
  const s=scan(axes?axes.raster(before.frame):before.frame);
  const point=p=>axes?axes.publicPoint(p):p;
  const g=meshes(s).find(u=>same(u.box,t.course.box)&&u.step===t.course.step);
  assert(g);
  if(p.priority){
    const q=p.priority;
    const clicked=g.cells.find(v=>same(point(v.p),[steps[i].point.x,steps[i].point.y]));
    assert.equal(clicked.i,q.site);
    const seen=g.cells.filter(cell=>{const [x,y]=point(cell.p);return before.frame[y][x]!==after.frame[y][x]}).map(t=>t.i);
    assert.deepEqual(sorted(seen),sorted(q.expect));
    assert(t.course.selected.confirmed&&t.course.selected.flow.compatible);
    const refused=Object.keys(q.rivals).filter(key=>!same(sorted(q.rivals[key]),sorted(seen)));
    assert.deepEqual(refused,q.separates);
    return {level:steps[i].level,index:i+1,point:steps[i].point,expected:q.expect,seen,
      rivals:q.rivals,refused,measurements:t.course.selected.flow};
  }
  const m=describeField(s,g,true);
  assert.equal(m.start,t.initial.start);assert.equal(m.goal,t.initial.goal);
  const q=p.example;
  const open=m.required.filter(j=>j!==m.start);
  assert(m.edges[q.from].some(t=>t.to===q.to));
  assert(!q.needs.includes(q.from)&&!q.needs.includes(m.goal));
  const domains=q.needs.map(j=>m.edges[j].map(e=>e.to).filter(k=>k!==q.to&&k!==j&&open.includes(k)));
  assert.deepEqual(sorted(new Set(domains.flat())),sorted(q.offers));
  assert(q.needs.length>q.offers.length);
  return {level:steps[i].level,index:i+1,condition:[q.from,q.to],needs:q.needs,offers:q.offers,
    domains,points:g.cells.map(v=>point(v.p)),first:steps[i].point,confirmed:t.course.selected.confirmed};
}

export async function checkEpisodes(episodes,subset=arms){
  assert.equal(episodes.length,subset.length*games.length);
  const find=(id,code,view='native')=>episodes.find(t=>t.id===id&&t.code===code&&t.view===view);
  const examples={},runs=[],comparisons=[];
  for(const {view,id,policy} of subset)for(const code of games){
    const r=find(id,code,view),base=find('control',code,view);
    assert.equal(r.policy,policy);assert.equal(r.source,frozen);
    assert.deepEqual(r.budgets,game.get(code).budgets);
    assert.deepEqual(beforeGame(r),beforeGame(base));
    assert.equal(r.steps.length,r.tickets.length);
    assert.deepEqual(r.metrics,totals(r));
    check(r);
    const proof=await replay(r,(a,b,i)=>{
      const t=r.tickets[i];
      assert.equal(t.id,'solo/'+(i+1));
      if(t.frame&&r.steps[i].point){
        const map=coordinates(t.frame,a.frame[0].length,a.frame.length);
        const {x,y}=t.frame.command.data,at=r.steps[i].point;
        assert.deepEqual(map.publicPoint([x,y]),[at.x,at.y]);
        assert.deepEqual(map.internalPoint([at.x,at.y]),[x,y]);
      }
      assert.equal(b.levelsCompleted>a.levelsCompleted,['credit','unexpected-credit'].includes(t.outcome));
      if(view==='native'&&id==='active'&&!examples[code]){
        const item=example(r,a,b,i);
        if(item)examples[code]=item;
      }
    });
    runs.push({id,...proof});
    const changed=[];
    for(let i=0;i<Math.max(base.steps.length,r.steps.length);i++){
      const command=t=>[t?.level,t?.action,t?.point?.x,t?.point?.y];
      if(!same(command(base.steps[i]),command(r.steps[i])))changed.push(i+1);
    }
    comparisons.push({view,code,id,won:r.won,cost:r.cost,score:r.won-base.won,
      actions:r.steps.length-base.steps.length,changed,same:r.hash===base.hash});
    if(id==='neither'){
      assert.equal(r.hash,base.hash);
      assert.equal(r.audit,base.audit);
    }
  }
  return {runs,comparisons,examples};
}

export async function qualify(episodes,subset=arms){
  const x=await checkEpisodes(episodes,subset);
  assert.equal(new Set(episodes.map(t=>t.fingerprint)).size,1);
  for(const code of games)assert(x.examples[code]);
  const hash=digest(episodes);
  return {hash,episodes,...x};
}

if(import.meta.main){
  const [mode='--check',folder,root]=process.argv.slice(2);
  if(mode==='--run'){
    assert(folder&&root);
    run(resolve(folder),root);
  }else{
    assert(['--check','--collect'].includes(mode));
    const source=mode==='--collect'?undefined:read(archive);
    const result=await qualify(source?.episodes??await collect(folder));
    if(source)assert.equal(digest(source),digest(result));
    else save(archive,result);
    console.log(result.hash);
    for(const t of result.comparisons){
      console.log(t.id,t.view,t.code,t.won,t.actions,t.changed.length);
    }
  }
}
