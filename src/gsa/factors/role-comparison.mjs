// Keep distinct measures separate. A preference predicts which
// command is more useful. A terminal hint predicts a different event.
// If this distinction makes no difference, no extra vote is created.
export function rankHints(fixed,expected,terminal){
  const x=expected.map(q=>q.value),local=expected.map(q=>q.intent);
  const lex=(first,second)=>first.map((v,i)=>
    Math.max(...first)===v?second[i]:-Infinity);
  const combined=fixed.map((p,i)=>p+2*Math.min(p,1-p)*local[i]);
  const changed=terminal.opportunity&&terminal.changed;
  return {
    fixed,
    local,
    strongest:x,
    breakTies:lex(fixed,x),
    localTies:lex(fixed,local),
    adaptive:combined,
    finish:terminal.scores,
    finishThenLocal:lex(terminal.scores,local),
    guided:changed?terminal.scores:combined,
    dynamicFirst:lex(local,fixed)
  };
}

// Only intervene on a tie of initial forecasts. An inferred interest in
// a just completed intervention is considered after the initial estimate
// of ending and before any novelty-driven exploration of the next one.
export function resolveTie(before,next,cost,stalled=false){
  if(!before||!next||before.fixed!==next.fixed||!Number.isFinite(before.fixed))return;
  if(before.terminal!==next.terminal)return;
  const a=before.order,b=next.order;
  if(!a||!b||a.group!==b.group||a.x===b.x||a.count<3)return;
  if(!Number.isFinite(cost)||cost<0)return;
  const score=b.intent-a.intent-cost;
  if(score>(stalled ? .07 : .18)&&b.q.probability>.5)return score;
}
