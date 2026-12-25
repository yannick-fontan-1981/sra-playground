// The offline evaluator knows which expert issued a forecast. The
// simulator and the anonymous learner only see measurable consequences.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {join} from 'node:path';
import {read,save,evidence,digest,sum} from './harness.mjs';
import {decode,recordAt,mentors} from './distill-records.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {measurements} from '../../src/gsa/factors/changes.mjs';
import {family} from '../../src/gsa/factors/interaction.mjs';

export function teachers(m){
  if(!m.evidence.endsWith('.json.gz'))return [];
  const source=read(evidence+m.evidence);
  const row=source.details.find(t=>t.trajectory.code===m.code&&t.trajectory.hash===m.hash&&
    t.trajectory.view==='native'&&t.trajectory.policy===m.policy);
  assert(row&&row.replay.hash===m.hash);
  assert.equal(digest(row.trajectory.steps),m.hash);
  assert.equal(row.trajectory.receipt,m.receipt);
  assert.equal(row.witnesses.length,m.steps.filter(t=>typeof t.action==='number').length);
  return row.witnesses;
}
const size=x=>Array.isArray(x)||typeof x==='string'?x.length:undefined;
// No game vocabulary, value, polarity assignment to a colour or fixed
// coordinate is needed. Compare like fields *before* observing the return.
export function claims(predicted,previous){
  const facts={};
  if(typeof predicted==='boolean')facts.true=predicted;
  if(size(predicted)!=null)facts.empty=!size(predicted);
  if(Number.isFinite(predicted))facts.zero=predicted===0;
  if(previous!=null&&predicted!=null){
    facts.changed=JSON.stringify(predicted)!==JSON.stringify(previous);
    if(Number.isFinite(previous)&&Number.isFinite(predicted)){
      facts.up=predicted>previous;
      facts.down=predicted<previous;
    }
    if(size(previous)!=null&&size(predicted)!=null){
      facts.longer=size(predicted)>size(previous);
      facts.shorter=size(predicted)<size(previous);
    }
    if(Array.isArray(previous)&&Array.isArray(predicted)&&predicted.length===previous.length&&previous.length>1){
      const changed=predicted.filter((v,i)=>JSON.stringify(v)!==JSON.stringify(previous[i])).length;
      facts.allChange=changed===predicted.length;
      facts.partial=changed>0&&changed<predicted.length;
    }
  }
  return facts;
}
export const transitions=(dir,m)=>join(dir,'forecasts',m.code+'.json.gz');
export function compile(dir,m){
  const {events}=recordAt(dir,m);
  const archive=teachers(m),tickets=new Map(archive.map(x=>[x.ticket,x]));
  const visits=[],load=e=>scan(decode(e.frame,e.w));
  let s=load(events[0]),earlier=new Map();
  for(const [i,e] of events.entries()){
    const next=events[i+1]&&load(events[i+1]),level=m.steps[i].level;
    const answers=[],entry=tickets.get('solo/'+(i+1)),prior=earlier;
    earlier=new Map();
    if(entry){
      const j=entry.issued.findIndex(x=>x.own);
      assert.equal(entry.level,level);
      if(j>=0){
        const request=entry.issued[j],reply=entry.reviews[j];
        assert(request.program===reply.program&&reply.participated);
        for(const [k,q] of request.questions.entries()){
          const result=reply.results[k];
          assert(result.claim===q.claim&&result.relation===q.relation);
          assert(result.matched==null||result.proof);
          const signals=claims(q.expected,prior.get(q.relation));
          answers.push({relation:q.relation,laws:q.laws,coherences:q.coherences,signals,matched:result.matched});
          if(result.actual!=null&&!e.credit)earlier.set(q.relation,result.actual);
        }
      }
    }else if(archive.length)assert.equal(typeof e.d,'string');
    const visible=family(e.d)&&next&&!e.credit?measurements(s,next,{d:e.d,p:e.xy}):undefined;
    visits.push({level,turn:i,credit:e.credit,intervention:e.d,visible,answers});
    s=next;
  }
  const result={mentor:m.hash,record:digest(archive),visits};
  save(transitions(dir,m),result);
  return result;
}
export function observed(dir,m){
  const x=read(transitions(dir,m));
  assert.equal(x.mentor,m.hash);
  assert.equal(x.visits.length,m.steps.length);
  return x;
}

export function confusion(samples,sign=1){
  let tn=0,fp=0,fn=0,tp=0;
  for(const {x,y} of samples){
    const predicted=sign>0?x:!x;
    if(y){if(predicted)tp++;else fn++}
    else if(predicted)fp++;
    else tn++;
  }
  const n=tp+tn+fp+fn;
  const span=Math.min(tp+fn,tn+fp,tp+fp,tn+fn);
  const balanced=tp+fn&&tn+fp?(tp/(tp+fn)+tn/(tn+fp))/2:null;
  const correlation=span?(tp*tn-fp*fn)/Math.sqrt((tp+fn)*(tn+fp)*(tp+fp)*(tn+fn)):0;
  return {tp,tn,fp,fn,n,span,balanced,correlation};
}
function examples(visits,relation,lens,effect,matchOnly=false){
  const samples=[];
  for(const v of visits){
    const y=v.visible?.[effect];
    if(typeof y!=='boolean')continue;
    const ticket=v.answers.find(q=>q.relation===relation);
    const x=ticket?.signals[lens];
    if(typeof x!=='boolean'||matchOnly&&ticket.matched!==true)continue;
    samples.push({x,y,level:v.level,turn:v.turn,intervention:v.intervention});
  }
  return samples;
}
// Different input channels may have entirely different consequences.
// Compare forecasts for opposite returns to the *same* command on the
// same level. Coordinates are never used for grouping pointing trials.
export function within(events,sign){
  const blocks=Object.values(Object.groupBy(events,t=>t.level+'/'+t.intervention));
  let comparable=0,hits=0,mass=0,clashes=0,n=0;
  for(const b of blocks){
    const {tp,tn,fp,fn}=confusion(b,sign);
    const pairs=(tp+fn)*(tn+fp);
    if(!pairs)continue;
    const concordance=(tp*tn+.5*(tp*fp+tn*fn))/pairs;
    const weight=Math.min(tp+fn,tn+fp);
    comparable+=pairs;hits+=weight*concordance;mass+=weight;
    clashes+=fp*fn;n++;
  }
  return {blocks:n,comparable,mass,clashes,auc:mass?hits/mass:null};
}
const unique=a=>[...new Set(a)];
// Select one correspondence per question using the first levels only.
// Constant labels cannot certify a connection. Even an apparently strong
// fit is withheld without both outcomes on disjoint subsequent levels.
export function align(visits,levels){
  const cutoff=Math.ceil(levels*.55);
  const train=visits.filter(t=>t.level<=cutoff),test=visits.filter(t=>t.level>cutoff);
  const questions=visits.flatMap(t=>t.answers);
  const relations=unique(questions.map(t=>t.relation));
  const observables=unique(train.flatMap(t=>Object.keys(t.visible??{})));
  return relations.map(relation=>{
    const signals=questions.filter(t=>t.relation===relation);
    const q={relation,total:signals.length,yes:signals.filter(t=>t.matched===true).length,
      no:signals.filter(t=>t.matched===false).length,laws:unique(signals.flatMap(t=>t.laws)),cutoff};
    const keys=unique(train.flatMap(v=>v.answers.filter(t=>t.relation===relation).flatMap(t=>Object.keys(t.signals))));
    let best;
    for(const lens of keys)for(const effect of observables){
      const a=examples(train,relation,lens,effect,true);
      const table=confusion(a);
      if(table.span<4||Math.abs(table.correlation)<.5)continue;
      const sign=Math.sign(table.correlation),fit=confusion(a,sign);
      const rank=fit.correlation*Math.sqrt(fit.span/(fit.span+4));
      if(!best||rank>best.rank)best={lens,effect,sign,rank,fit};
    }
    if(!best)return {...q,status:'unbound'};
    const {lens,effect,sign}=best;
    const b=examples(test,relation,lens,effect);
    const check=confusion(b,sign);
    // Deliberately misalign the intervention by one event within level.
    const shuffled=Object.values(Object.groupBy(b,t=>t.level))
      .flatMap(list=>list.map((t,k)=>({...t,x:list[(k+1)%list.length].x})));
    const delay=confusion(shuffled,sign);
    const conditioned=within(b,sign);
    const phase=Object.values(Object.groupBy(b,t=>t.level))
      .flatMap(list=>list.length>=4?list.map((t,k)=>({...t,x:list[(k+2)%list.length].x})):[]);
    const alternating=confusion(phase,sign);
    const status=check.span<3?'unresolved':
      check.correlation<.5||check.balanced<.75?'disputed':
      check.correlation-delay.correlation<.15?'ambiguous':'corroborated';
    const control=status!=='corroborated'?'withheld':
      conditioned.mass<3?'underspecified':
      conditioned.auc<.75?'confounded':
      alternating.span>=3&&alternating.correlation>=check.correlation-.10?'periodic':'retained';
    return {...q,...best,check,delay,conditioned,alternating,status,control};
  });
}
const tally=(a,f)=>Object.fromEntries(Object.entries(Object.groupBy(a,f)).map(([k,x])=>[k,x.length]));
export function describe(m,visits){
  const claims=align(visits,m.levels);
  const dossier=read('docs/unified/distillation/cases/'+m.code+'.json');
  const reviews=dossier.reviews.map((r,i)=>{
    const rows=visits.filter(v=>r.levels.includes(v.level)).flatMap(t=>t.answers)
      .filter(t=>t.laws.includes(r.law));
    const related=claims.filter(t=>rows.some(u=>u.relation===t.relation));
    return {index:i+1,law:r.law,teacher:r.status,scope:r.levels,coherences:r.coherences,
      questions:rows.length,confirmed:rows.filter(q=>q.matched===true).length,
      refuted:rows.filter(q=>q.matched===false).length,links:related.map(t=>t.relation),
      candidate:unique(related.filter(t=>t.status==='corroborated').map(t=>t.effect)),
      eligible:unique(related.filter(t=>t.control==='retained').map(t=>t.effect))};
  });
  return {code:m.code,record:m.hash,claims,reviews};
}
export const file=evidence+'U63-grounding.json.gz';
export function report(dir){
  const reports=mentors.map(m=>describe(m,observed(dir,m).visits));
  const claims=reports.flatMap(r=>r.claims),reviews=reports.flatMap(r=>r.reviews);
  const counts={games:reports.length,forecasts:reports.filter(r=>r.claims.length).length,
    issued:sum(claims,r=>r.total),confirmed:sum(claims,r=>r.yes),refuted:sum(claims,r=>r.no),
    streams:claims.length,conditions:tally(claims,t=>t.status),
    control:tally(claims.filter(t=>t.status==='corroborated'),t=>t.control),
    links:tally(claims.filter(t=>t.control==='retained'),t=>t.effect),
    reviews:reviews.length,asked:reviews.filter(t=>t.questions).length,related:reviews.filter(t=>t.candidate.length).length,
    eligible:reviews.filter(t=>t.eligible.length).length};
  return {mentors:digest(mentors),counts,reports};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [dir,offset='fit',total='1']=process.argv.slice(2);
  if(offset==='fit'){
    const data=report(dir);
    console.log(data.counts);
    save(file,data);
  }else for(const [i,m] of mentors.entries()){
    if(i%Number(total)!==Number(offset))continue;
    const row=compile(dir,m);
    console.log(m.code,row.visits.length);
  }
}
