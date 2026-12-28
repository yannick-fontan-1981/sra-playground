import {SelfAudit} from './self-audit.mjs';

// Learn *whether a response is readable*, never its truth value.
// Compete on the same stream of observations, before incorporating
// the new datum. Missing actions have no entry in that stream.
// Compose square-wave clocks from a duration and an origin. Members
// compete from the first reading; none is fitted to a later suffix.
const clocks=Array.from({length:4},(_,i)=>Array.from({length:i+1},(_,origin)=>({duration:i+1,origin}))).flat();
const phase=(at,c)=>Math.floor((at+c.origin)/c.duration)%2;
const estimates=(s,at)=>[
  (1+s.hits)/(2+s.count),
  (1+s.recent)/(2+s.weight),
  s.last===undefined ? .5:s.last?2/3:1/3,
  s.last===undefined ? .5:s.last?1/3:2/3,
  ...clocks.slice(0,s.loss.length-4).map(c=>s.last===undefined ? .5:(s.last!==(phase(at,c)!==phase(s.at,c))?2/3:1/3))
];
export function readModel(record,at=record?.at+1){
  if(!record)return {method:'unknown',probability:.5};
  // Competing clocks. A missing reading might depend on the phase
  // of the inquiry, even while a different instrument is used. Among
  // equally accurate models try to falsify the optimistic forecast.
  const p=estimates(record,at);
  const compatible=p.map((_,j)=>j).filter(j=>record.loss[j]===Math.min(...record.loss));
  const i=compatible.reduce((best,j)=>p[j]>p[best]?j:best);
  return {method:['frequency','discounted','persistence','alternation'][i]??'phase',clock:clocks[i-4],probability:p[i],alternatives:compatible.map(j=>p[j])};
}
export function updateModel(previous,readable,at=previous?previous.at+1:0,extended=false){
  if(typeof readable!=='boolean'||!Number.isSafeInteger(at)||at<0||previous&&at<=previous.at)throw Error('expected a trial');
  const s=previous??{count:0,hits:0,recent:0,weight:0,loss:Array(4+(extended?clocks.length:1)).fill(0)};
  const loss=estimates(s,at).map((p,i)=>s.loss[i]+(p-Number(readable))**2);
  return {at,count:s.count+1,hits:s.hits+Number(readable),last:readable,
    weight:s.weight/2+1,recent:s.recent/2+Number(readable),loss};
}

const key=p=>JSON.stringify([p.recipient,p.feature]);
export const readCounts=()=>({observed:0,silent:0,changes:0,
  unknown:0,frequency:0,discounted:0,persistence:0,alternation:0,phase:0});

export class Readability extends SelfAudit{
  constructor(counts,audit,statistics=readCounts()){
    super(counts,audit);
    this.readability=statistics;
    this.extended=false;
  }
  estimate(history,branch){
    return readModel(history?.readings.get(key(branch)),history?.clock);
  }
  updateCoverage(p,alternate,id,measured,lost){
    const h=this.coverage.get(p.key)??{missed:0,clock:0,readings:new Map()};
    if(!measured||lost)h.missed++;
    if(!lost||alternate){
      const name=key(alternate??p);
      const prior=h.readings.get(name);
      const next=updateModel(prior,measured,h.clock,this.extended);
      this.readability.observed++;
      if(!measured)this.readability.silent++;
      if(prior&&readModel(prior,h.clock).method!==readModel(next).method)this.readability.changes++;
      h.readings.set(name,next);
    }
    h.clock++;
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
