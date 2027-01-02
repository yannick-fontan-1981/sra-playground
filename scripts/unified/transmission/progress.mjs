// Status by admitted level. Downstream rows cannot inherit a direct
// joint attribution merely because an earlier level opened the way.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,save,digest,sum} from '../harness.mjs';
import {registry} from '../discovery-roster.mjs';
import {verify,asset} from './audit.mjs';

export const inventory='docs/unified/evidence/U853b-levels.json.gz';
export function progress(batch,model='active',base='empty'){
  verify(batch);
  const initial=read('docs/unified/evidence/U850b-inventory.json.gz');
  const before=read(asset).items;
  const table=[];
  for(const {code}of registry){
    const v=initial.all.find(t=>t.code===code);
    const [old,k,trained]=[before.find(t=>t.origin.code===code).result,...[base,model].map(arm=>
      batch.items.find(t=>t.origin.code===code&&t.arm===arm).result)];
    const item=(t,i)=>{
      const n=t.cost[i-1];
      const status=i<=t.won?'credit':n>0?'attempt':n===0?'observed':'unseen';
      if(n==null)return {status};
      const start=t.cost.slice(0,i-1).reduce((s,v)=>s+v,0);
      const events=t.events.slice(start,start+n+(status==='credit'?0:1));
      const relevant=events.filter(e=>e.proof.acquisition?.need);
      const used=relevant.filter(e=>e.proof.command&&e.proof.requests.some(r=>
        r.rel==='registration'&&e.proof.project.scope.includes(r.id)));
      // A ranking can be evaluated without nominating a command. Keep its
      // counts out of the historic registration and terminal counters.
      const ranking=events.flatMap((e,j)=>e.proof.attempts.flatMap(t=>{
        if(t.opportunity?.proof){
          const a=t.opportunity,d=a.proof;
          return [{at:start+j+1,consulted:!d.direct,selected:d.selected,
            applied:a.count>0,preferred:null,mechanism:'opportunity',
            charged:a.count,queries:d.queries?.length??0,
            issued:!!e.proof.command,read:e.review?.reads.find(t=>t.relation==='mobility')?.status??null}];
        }
        if(t.support?.discovery){
          const a=t.support,all=[a.discovery,...(a.changes??[]).map(t=>t.discovery)];
          return [{at:start+j+1,consulted:all.some(d=>!d.direct),
            selected:[...new Set(all.flatMap(d=>d.selected))],
            applied:a.count>0,preferred:null,mechanism:'substitution',
            charged:a.count,queries:all.reduce((s,d)=>s+(d.queries?.length??0),0),
            issued:!!e.proof.command,read:e.review?.reads.find(t=>t.relation==='mobility')?.status??null}];
        }
        const evaluation=t.assessment??t.services?.resume?.assessment;
        if(evaluation?.discovery){
          const d=evaluation.discovery;
          // A test of a state is neither a successful passage nor proof
          // of a change of rank. Keep the latter unattributed here.
          return [{at:start+j+1,consulted:!d.direct,selected:d.selected,
            applied:evaluation.count>0,preferred:null,mechanism:'duration',
            charged:evaluation.count,queries:d.queries?.length??0,
            issued:!!e.proof.command,read:e.review?.reads.find(t=>t.relation==='mobility')?.status??null}];
        }
        const intervals=t.windows;
        if(intervals){
          const chains=intervals.opportunities.flatMap(q=>q.discovery?[q.discovery]:[]);
          const selected=[...new Set(chains.flatMap(q=>q.selected))];
          if(chains.length)return [{at:start+j+1,consulted:chains.some(q=>!q.direct),
            selected,applied:intervals.count>0,preferred:null,mechanism:'access',
            charged:intervals.count,queries:chains.length,
            issued:!!e.proof.command,read:e.review?.reads.find(t=>t.relation==='mobility')?.status??null}];
        }
        const p=t.progress;
        if(!p?.discovery)return [];
        return [{at:start+j+1,consulted:!p.discovery.direct,
          selected:p.discovery.selected,applied:p.applied&&p.scores>0,
          preferred:p.applied?p.hits:0,charged:p.scores,
          issued:!!e.proof.command,read:e.review?.reads.find(t=>t.relation==='mobility')?.status??null}];
      }));
      for(const [j,e]of events.entries()){
        const step={at:start+j+1,issued:!!e.proof.command,
          read:e.review?.reads.find(t=>t.relation==='mobility')?.status??null};
        const add=(mechanism,a,n,applied)=>{
          const d=a.proof;
          ranking.push({...step,mechanism,consulted:!d.direct,selected:d.selected,applied,
            preferred:null,charged:n,queries:d.queries?.length??0});
        };
        // The initial distinction can be carried in later observations.
        // Count a reconstruction only on the original opening.
        const latent=e.proof.acquisition?.distinction?.latent;
        if(!j)for(const entry of e.proof.acquisition?.distinction?.recoveries??[])
          add(entry.reason?'relevance':'revival',entry,entry.proof.work?.formed??0,entry.applied);
        if(!j&&latent)add(latent.overlay?'overlay':'occupancy',latent,latent.considered.length,latent.applied);
        for(const a of e.proof.attempts){
          const work=a.cooperation;
          if(work?.proof?.work?.tag==='reserve-and-release')
            add('release',work,work.proof.work.formed,work.applied);
          const p=a.admission??a.deferredActivation?.indirect;
          if(p)add('admission',p,p.evaluations,p.applied&&p.evaluations>0);
          const q=a.reliability??a.deferredActivation?.reliability;
          if(q?.procedure)add('survey',q.procedure,q.procedure.proof.work?.formed??0,q.procedure.applied);
          if(q?.proof)add('reliability',q,q.evaluations,q.applied&&
            (!!a.deferredActivation?.reliability||q.evaluations>0));
        }
      }
      return {status,n,need:relevant.length,used:used.length,
        ...ranking.length&&{ranking},
        first:used.length?start+events.indexOf(used[0])+1:null,
        credits:used.filter(e=>e.review?.credit).length,
        measured:sum(used,e=>e.review.reads.filter(r=>r.relation==='registration'&&r.actual).length),
        failure:status==='credit'?null:events.at(-1)?.proof.lack??t.stopped};
    };
    for(const h of v.stage){
      const i=h.level;
      const main=item(trained,i),paired=item(k,i);
      table.push({code,official:v.official,group:v.population,family:v.family,level:i,
        source:h.h.modes.map(t=>({relation:t.role,withdrawal:t.attribution??null})),
        historical:h.k,prior:item(old,i),reference:paired,trained:main,
        attribution:i<=k.won?i>trained.won?'lost':'preserved':i<=trained.won?
          i===k.won+1?'first-addition':'later-enabled':main.status==='unseen'?'unseen':'open',
        teaching:main.used?'explicit-use':main.ranking?.some(t=>t.preferred||['access','duration','substitution','opportunity','occupancy','admission','reliability','overlay','survey','revival','relevance','release'].includes(t.mechanism)&&t.applied)?'search-guidance':
          main.ranking?.length?'search-consultation':main.need?'unrealized':'none'});
    }
  }
  assert.equal(table.length,270);
  const count=f=>Object.fromEntries([...Map.groupBy(table,f)].map(([k,v])=>[k,v.length]));
  return {source:batch.index.source,model,base,attribution:count(t=>t.attribution),status:count(t=>t.trained.status),
    teaching:count(t=>t.teaching),table};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const x=progress(read('docs/unified/evidence/U853b-general.json.gz'));
  if(process.argv[2]==='--write')save(inventory,x);
  assert.equal(digest(x),digest(read(inventory)));
  console.log(x.attribution,x.status,x.teaching,digest(x));
}
