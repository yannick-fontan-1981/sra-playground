import {SelfAudit} from './self-audit.mjs';

// Learn *whether a response is readable*, never its truth value.
// Compete on the same stream of observations, before incorporating
// the new datum. Missing actions have no entry in that stream.
const estimates=s=>[
  (1+s.hits)/(2+s.count),
  (1+s.recent)/(2+s.weight),
  s.last===undefined ? .5:s.last?2/3:1/3,
  s.last===undefined ? .5:s.last?1/3:2/3
];
export function readModel(record){
  if(!record)return {method:'unknown',probability:.5};
  const i=record.loss.indexOf(Math.min(...record.loss));
  return {method:['frequency','discounted','persistence','alternation'][i],probability:estimates(record)[i]};
}
export function updateModel(previous,readable){
  if(typeof readable!=='boolean')throw Error('expected a trial');
  const s=previous??{count:0,hits:0,recent:0,weight:0,loss:[0,0,0,0]};
  const loss=estimates(s).map((p,i)=>s.loss[i]+(p-Number(readable))**2);
  return {count:s.count+1,hits:s.hits+Number(readable),last:readable,
    weight:s.weight/2+1,recent:s.recent/2+Number(readable),loss};
}

const key=p=>JSON.stringify([p.recipient,p.feature]);
export const readCounts=()=>({observed:0,silent:0,changes:0,
  unknown:0,frequency:0,discounted:0,persistence:0,alternation:0});

export class Readability extends SelfAudit{
  constructor(counts,audit,statistics=readCounts()){
    super(counts,audit);
    this.readability=statistics;
  }
  estimate(history,branch){
    return readModel(history?.readings.get(key(branch)));
  }
  updateCoverage(p,alternate,id,measured,lost){
    const h=this.coverage.get(p.key)??{missed:0,readings:new Map()};
    if(!measured||lost)h.missed++;
    if(!lost||alternate){
      const name=key(alternate??p);
      const prior=h.readings.get(name);
      const next=updateModel(prior,measured);
      this.readability.observed++;
      if(!measured)this.readability.silent++;
      if(prior&&readModel(prior).method!==readModel(next).method)this.readability.changes++;
      h.readings.set(name,next);
    }
    this.coverage.set(p.key,h);
  }
  observe(...args){
    const result=super.observe(...args);
    const review=result?.audit?.review;
    if(review?.estimate&&review.selected===result.audit.executed)
      this.readability[review.estimate.method]++;
    return result;
  }
}
