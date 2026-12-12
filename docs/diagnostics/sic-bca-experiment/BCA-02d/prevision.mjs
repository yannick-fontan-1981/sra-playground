// Optional second reader. Its only inputs are snapshots of public predictions,
// observed changes and the next snapshot from veille. No configuration or
// remaining budget is supplied. The horizon is enumerated, never assumed.
const only=list=>list.length===1?list[0]:null;
const cost=path=>path===null?Infinity:path.length;
const report=path=>path===null?{possible:false}:{possible:true,cost:path.length,path};

// Conditional on a working read/return pair, direct reproduction, a stable
// sample, and an opening after all remaining subjects have been consulted.
// A null route means that this attempt cannot secure the requested proof.
export function horizons(p) {
  const {plan,phase,candidates}=p;
  const cue=only(plan.cues);
  const gate=only(candidates.filter(c=>!c.suspended&&(c.changed||c.openedBefore)));
  if(phase!=='board'||!gate||!cue||!plan.facts.some(f=>f.source===cue)||
    !plan.read||only(plan.missing)!==plan.read.source||!candidates.length) return null;
  const complete=['read_missing','return','open'];
  const worlds=[
    {access:'early',question:'same',opening:['open']},
    {access:'late',question:'same',opening:['try_locked',...complete]},
    {access:'late',question:'other',opening:['try_locked',...complete]},
    {access:'early',question:'other',opening:['open','exit',...complete]},
    {access:'early',question:'other',opening:null}
  ];
  function compare(list) {
    const worst=Math.max(...list.map(w=>cost(w.opening)));
    const best=Math.min(...list.map(w=>cost(w.opening)));
    const preferOpen=worst<cost(complete);
    return {minimumOpening:best,worstOpening:Number.isFinite(worst)?worst:null,
      minimumForCoverage:Math.min(worst,cost(complete)),
      minimax:preferOpen?gate.control:plan.read.control};
  }
  const both=worlds.filter(w=>w.question==='same'&&w.access==='early');
  return {
    routes:worlds.map(w=>({...w,opening:report(w.opening)})),
    complete:report(complete),
    all:compare(worlds),assumingStable:compare(worlds.filter(w=>w.question==='same')),
    assumingEarly:compare(worlds.filter(w=>w.access==='early')),
    assumingRecoverable:compare(worlds.filter(w=>w.opening!==null)),
    assumingBoth:compare(both),
    byDeadline:Array.from({length:1+Math.max(...worlds.filter(w=>w.opening).map(w=>cost(w.opening)))},(_,n)=>({
      budget:n,possible:Math.min(...worlds.map(w=>cost(w.opening)))<=n?gate.control:null,
      coversAll:cost(complete)<=n?plan.read.control:null
    }))
  };
}

// Reappearance of a board supports only the first link. Never promote an
// unobserved transition. A new instance must be used for each prefix.
export function recovery() {
  let record=null;
  return function follow(pre,send,out,next) {
    if(out.request==='changed' && !next.conditionalCopy) {
      record={source:next.plan.answer.target,opening:send.prior,stage:'missing',
        stableHeader:'refuted_here',witness:null};
    } else if(record) {
      const change=stage=>{ record.stage=stage; };
      const witness=next.plan.facts.find(f=>f.source===record.source);
      const link=send.forecast.prediction.link;
      if(record.stage==='missing' && send.kind==='exit') {
        change(out.effect==='board'?'board_seen':out.effect==='inert'?'no_exit_effect':'exit_unresolved');
      } else if(record.stage==='board_seen' && link?.source===record.source) {
        if(out.outcome.link==='supported' && witness && witness.returned===out.outcome.after) {
          record.witness=witness;
          change('sample_seen');
        } else change('reader_unconfirmed');
      } else if(record.stage==='sample_seen' && send.kind==='back') {
        change(out.effect==='board' && witness?'returned_with_sample':'return_unconfirmed');
      } else if(record.stage==='returned_with_sample' && send.kind==='open') {
        const a=next.plan.answer;
        change(out.effect==='bank' && a.target===record.source &&
          a.proof?.returned===record.witness.returned && a.focus?'match_recovered':'recheck_request');
      }
    }
    return structuredClone(record);
  };
}
