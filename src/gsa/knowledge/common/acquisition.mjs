// This opt-in variant shares recognition, needs, final comparison, emission
// and receipts with K. It cannot nominate a control outside that cycle.
import {validTiming} from './release-windows.mjs';
import {makeMemory} from './memory-index.mjs';
import {recognizeMeans} from './stand-in.mjs';
import {acquireTerms,settle,recover} from './claim-budget.mjs';
import {measuredSettlement} from './settlements.mjs';
import {assembleInquiry} from './inquiry.mjs';

export function createInquiry({packet,acquired={},timing='global',restoration=timing,...settings}={}){
  validTiming(timing);
  validTiming(restoration);
  if(settings.resources?.memory)throw Error('No source trace in a learned inquiry');
  const options={...acquired,direct:!!settings.direct};
  const index=makeMemory(packet,options);
  const log={measurements:[]};
  const experiment={
    recognize:recognizeMeans,
    observation:measuredSettlement(log,timing!=='global'||restoration!=='global'),
    project:(rs,ctx)=>acquireTerms(rs,ctx,index,options,log,timing),
    resolve:settle,reclaim:(rs,ctx)=>recover(rs,ctx,restoration)
  };
  const actor=assembleInquiry(settings,undefined,experiment);
  function boundary(change){
    actor.boundary(change);
    delete log.next;
    if(!change){delete log.shape;log.measurements=[]}
  }
  // One-way, for acquisition at the authorized episode boundary only.
  function experience(){
    return structuredClone({shape:log.shape??[],measurements:log.measurements});
  }
  return Object.freeze({...actor,boundary,experience});
}
