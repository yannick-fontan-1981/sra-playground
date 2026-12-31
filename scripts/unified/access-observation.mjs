// AC-Access/1 before any decision authority. Compare the commitments
// individually against the old readers and check the two observations
// independently of the producer's conclusion.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {digest,read,save,sum} from './harness.mjs';
import {play} from './continuous-play.mjs';
import {commonPlaces,settings,sealed} from './access-baseline.mjs';
import {createLearner} from '../../src/gsa/knowledge/atlas/learner.mjs';
import {PassageReceipts,compareAccess} from '../../src/gsa/factors/access-window-reader.mjs';
import {agrees} from '../../src/gsa/factors/public-learner.mjs';

function strip(offer){
  if(!offer?.proof?.access)return offer;
  const {access,...proof}=offer.proof;
  return {...offer,proof};
}
function minus(record,k){
  if(!record||!Object.hasOwn(record,k))return record;
  const copy={...record};delete copy[k];return copy;
}
export function unexposed(row){
  const decisions=row.decisions.map(d=>({...d,before:{...d.before,candidate:strip(d.before.candidate),
    q:minus(d.before.q,'access')},replyA:minus(d.replyA,'accessReview')}));
  return sealed({...row,decisions,terminal:row.terminal&&{...row.terminal,candidate:strip(row.terminal.candidate)}});
}
function readerLog(readers,options){
  const l=createLearner(options);readers.push(l);
  return {...l,consider(args){
    const p=l.consider(args);
    assert.deepEqual(l.access(),p?.proof.access);
    return p;
  },commit(args){
    const result=l.commit(args);
    assert.equal(l.access(),undefined);
    return result;
  }};
}
const count=(t,k)=>t[k]=(t[k]??0)+1;
const same=(x,y)=>x&&y&&x[0]===y[0]&&x[1]===y[1];
function prior(choice,actor){
  const e=choice?.before.q?.evidence??choice?.before.candidate?.proof?.evidence;
  return e?.frame.centers[e.prior.agents[actor]];
}
export function audit(decisions){
  const measured=new PassageReceipts();
  const c={provided:0,predicted:0,conflict:0,shared:0,third:0,offers:0,alternate:0,
    partial:0,verified:0,notVerified:0,inspected:0,truncated:0,changed:0};
  const states={},responses={},contrasts={},supports={},crossings=[],disputes=[];
  let seen=new Set();
  for(const [i,d] of decisions.entries()){
    const {before:{candidate,ordinary,q,selected},replyA:reply,credit}=d;
    const packet=candidate?.proof?.access;
    const review=reply?.accessReview;
    const at=measured.turn;
    const actual=(selected?candidate:ordinary).command;
    if(ordinary&&candidate&&!agrees(ordinary.command,candidate.command)){
      c.conflict++;
      if(packet)c.shared++;
      const diff=compareAccess({ordinary,candidate,menu:[...new Set([ordinary.command.d,candidate.command.d])]},packet,at);
      assert(!diff.prefer);
      if(diff.change)c.changed++;
      count(contrasts,diff.reason);
      disputes.push({i,at,reason:diff.reason,comparison:diff.rows,
        ordinary:ordinary.command,candidate:candidate.command,items:packet?.items});
    }
    measured.before(packet);
    const result=measured.after(review,credit);
    if(packet){
      assert.equal(packet.at,at);
      assert.equal(packet.version,1);
      assert(q.access&&review);
      assert.equal(q.access.at,at);
      assert.equal(review.at,at);
      assert.equal(digest(packet),digest(JSON.parse(JSON.stringify(packet))));
      assert(packet.cost.checks+q.access.cost.checks<=128);
      assert(packet.cost.branches+reply.cost.branches<=32);
      if(packet.cost.truncated)c.truncated++;
      if(!agrees(candidate.command,actual))c.third++;
      c.provided++;
      c.inspected+=packet.cost.checks+q.access.cost.checks;
      for(const [j,x]of packet.items.entries()){
        c.offers++;seen.add(x.id);
        count(states,x.state);
        assert(x.until>=x.entry&&x.entry>=x.from&&x.until>=at);
        const r=review.items[j],receipt=result.find(t=>t.id===x.id);
        assert.equal(r.id,x.id);
        count(responses,r.status);
        for(const s of x.supports)count(supports,s.kind);
        if(x.predictions.some(p=>p.coverage==='partial'))c.partial++;
        for(const p of x.predictions){
          assert(agrees(p.command,candidate.command));
          c.predicted++;
        }
        assert.equal(q.access.items[j].id,x.id);
        for(const p of q.access.items[j].predictions){
          assert(agrees(p.command,actual));
          if(!agrees(candidate.command,actual))c.alternate++;
        }
        if(r.status!=='crossed')continue;
        // Independent check with the public model positions sealed on
        // either side. No authorization or premise uses this look-ahead.
        const from=prior(d,x.actor),to=prior(decisions[i+1],x.actor);
        const matched=!!(receipt?.status==='crossed'&&!credit&&same(from,x.via)&&same(to,x.beyond));
        if(matched)c.verified++;else c.notVerified++;
        crossings.push({i,at,id:x.id,actor:x.actor,via:x.via,beyond:x.beyond,from,to,matched,
          status:receipt?.status,closure:r.open===false});
      }
    }else assert(!review&&!q?.access);
    if(credit){count(c,'boundaries');c.windows=(c.windows??0)+seen.size;seen.clear()}
  }
  c.windows=(c.windows??0)+seen.size;
  return {c,states,responses,contrasts,supports,crossings,disputes};
}
export function timing(diagnostics){
  const xs=diagnostics.map(d=>d.access??0).sort((a,b)=>a-b);
  return {samples:xs.length,ms:sum(xs),p95:xs[Math.ceil(xs.length*.95)-1]??0,
    peak:xs.at(-1)??0,maxBranches:Math.max(0,...diagnostics.map(r=>r.branches)),
    maxAccess:Math.max(0,...diagnostics.map(r=>r.accessBranches??0))};
}
export async function examine(previous){
  assert(commonPlaces.includes(previous.code));
  const {mode,code}=previous;
  const readers=[];
  const row=await play(code,{mode,factory:()=>readerLog(readers,{...settings,exportAccess:true})});
  const clean=unexposed(row);
  for(const key of Object.keys(clean))assert.deepEqual(clean[key],previous[key],code+' '+mode+' '+key);
  const log=readers.flatMap(x=>x.report().diagnostics);
  const time=timing(log);
  assert(time.maxBranches<=32);
  return {mode,code,won:row.won,hash:row.hash,cost:row.cost,replay:row.proof.count,
    before:digest(clean),after:digest(sealed(row)),cpuUs:row.cpuUs,time,...audit(row.decisions)};
}
export const combine=(records,key)=>records.map(t=>t[key]).reduce((p,q)=>{
  for(const [k,n]of Object.entries(q))p[k]=(p[k]??0)+n;
  return p;
},{});
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const ref=read('docs/unified/evidence/C2a-access.json.gz'),rows=[];
  for(const previous of ref.rows){
    const r=await examine(previous);rows.push(r);
    console.log(r.mode,r.code,r.won,r.replay,r.c.offers,r.c.verified,r.c.notVerified);
  }
  if(process.argv[2])save(process.argv[2],{version:1,base:digest(ref),rows});
  for(const mode of new Set(rows.map(r=>r.mode))){
    const group=rows.filter(r=>r.mode===mode);
    console.log(mode,combine(group,'c'),combine(group,'responses'));
  }
}
