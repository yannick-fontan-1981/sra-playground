// Forensic witness, no authority to change a decision. One prior
// observation at a time. Do not look up game identity, future success,
// the next state or measured suffix cost to compute these diagnostics.
import {quote,receipt} from './cognitive-receipts.mjs';

const count=(a,f)=>a.filter(f).length;
const sum=(a,f)=>a.reduce((n,v)=>n+f(v),0);
const rare=(a,f)=>a.find(f)?.at??null;
export function activity(r){
  const table=[];
  let last,previous;
  for(const [i,e] of r.events.entries()){
    const image=r.steps[i-1]?.after??r.opening;
    const behind=last?.unchanged&&last?.denied&&!last.informative;
    const before=!!(behind&&last.nextImage===image);
    const q=quote({proof:e.proof,before:e.before},image,last);
    const line={at:i+1,before,offered:q.command!=null,denied:q.denied,
      equivalent:q.repeatedClaim,again:q.repeat==='same',scant:q.scarce,
      previousChanged:previous?.outcome==='visible',
      decisions:e.proof.plans,eligible:e.proof.eligible,fields:q.inputs.length,
      horizon:q.horizon,verified:q.verified,priorUseful:q.priorUseful,
      duties:q.duties,readings:q.readings,
      branches:q.branches,spend:e.proof.cost.spent,limits:q.left,reason:q.reason};
    table.push(line);
    if(!q.command)break;
    const next=receipt(q,e,r.steps[i].after);
    // A revision label can describe permission to try or a failed
    // measurement. Only a strictly smaller observed domain is counted
    // here as numerical narrowing. A signal is not necessarily progress.
    const changes=(e.review.reads??[]).map(t=>t.revision).filter(Boolean);
    const retry=changes.includes('retry-once-after-silence');
    Object.assign(line,{outcome:next.progress,missing:next.missing,revision:next.revised,
      changes,narrowed:next.narrowed,retry,
      contradiction:next.denied,continued:next.continued,observed:next.readings,
      inert:next.unchanged&&!next.informative&&!next.credit&&next.denied});
    last=next.credit?null:next;previous=line;
  }
  return table;
}
export function counts(table){
  const chosen=table.filter(x=>x.offered);
  const alerts=chosen.filter(x=>x.before);
  const equal=chosen.filter(x=>x.denied);
  return {choices:chosen.length,abstentions:table.length-chosen.length,
    multiple:count(chosen,x=>x.decisions>1),admitted:count(table,x=>x.eligible>0),
    verified:count(chosen,x=>x.verified),questions:count(chosen,x=>x.readings>0),
    commitments:count(chosen,x=>x.duties>0),
    missing:count(chosen,x=>x.missing),contradicted:count(chosen,x=>x.contradiction),
    revisionTags:count(chosen,x=>x.revision),narrowed:count(chosen,x=>x.narrowed),
    quietNarrowing:count(chosen,x=>x.outcome==='revision'&&x.narrowed),
    retryPermission:count(chosen,x=>x.retry),quietChange:count(chosen,x=>x.outcome==='revision'),
    scarce:count(chosen,x=>x.scant.length),alert:alerts.length,
    responseChanged:count(alerts,x=>!x.denied),repeat:count(chosen,x=>x.again),
    claim:count(chosen,x=>x.equivalent),denied:equal.length,
    unresolved:count(equal,x=>x.inert),reopened:count(equal,x=>x.outcome!=='unresolved'),
    budget:{walks:sum(equal,x=>x.spend.walks),expansions:sum(equal,x=>x.spend.search),
      edges:sum(equal,x=>x.spend.edges)}};
}

// Necessary work IF this same route is rechecked on the same indexed
// surface and each nonterminal motion is actually measured by inspection.
// A changed surface, different project or early terminal is out of scope.
// This bound excludes not-yet-known before/after overheads.
export function necessary(seen,horizon){
  if(!Number.isSafeInteger(horizon)||horizon<1||seen<1||!Number.isSafeInteger(seen))return null;
  const actions=horizon-1;
  const readings=actions*(seen+1);
  const rechecks=actions*horizon/2;
  return {readings,rechecks,minimum:readings+rechecks};
}
export function watchSurface(){
  let seen=0,prior;
  return {
    before(edges){
      if(!prior)return null;
      const horizon=prior.horizon-1;
      const bound=necessary(seen,horizon);
      if(!bound)return null;
      const minimum=bound.minimum+horizon;
      return {minimum,edges,short:minimum>edges,
        extrapolated:prior.rechecked?prior.spent*horizon:null};
    },
    proposed(q){
      const f=q.forecasts?.find(x=>x.change==='pooled-contact');
      if(!f||!q.project?.legs?.length||q.project?.constraint!=='joint-access')return null;
      const occupants=['agents','crates','threats','mirrors','bridges'];
      for(const name of occupants)for(const i of f.from[name]??[])
        if(Number.isSafeInteger(i))seen=Math.max(seen,i+1);
      const horizon=q.project.steps.length;
      const lower=necessary(seen,horizon);
      if(!lower)return null;
      return {horizon,rechecked:!!q.project.revalidated,seen,...lower,left:q.cost.left.edges,
        short:q.cost.left.edges<lower.minimum};
    },
    received(after,spent,continuing){
      prior=after&&continuing?{...after,spent}:null;
    }
  };
}
export function checkSegment(events){
  const a=watchSurface();
  const rows=[];
  for(const [i,e]of events.entries()){
    const begin=a.before(e.before.edges);
    const estimate=a.proposed(e.proof);
    const row={at:i+1,begin,estimate,stop:e.proof.lack??null};
    // All observations of the current response come later.
    if(e.review){
      row.paid=e.review.cost.spent.edges;
      row.confirmed=e.review.reads.some(x=>x.status==='confirmed');
      row.credit=!!e.review.credit;
      row.measured=e.review.cost.spent.edges-e.proof.cost.spent.edges;
      a.received(estimate,row.paid,!row.credit&&row.confirmed);
    }
    rows.push(row);
  }
  return {rows,
    extrapolated:rare(rows,t=>t.begin?.extrapolated!=null&&t.begin.extrapolated>t.begin.edges),
    warning:rare(rows,t=>t.estimate?.short),before:rare(rows,t=>t.begin?.short),
    stopped:rare(rows,t=>t.stop)};
}
