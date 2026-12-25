// A physical capacity, a stripe of pixels and an evaluation budget are
// different quantities. Filter durations by the visible stripe after a
// *charged* event. An edit, undo or final animation need not be one.
export function remaining(units,duration,spent,quantize=Math.ceil,cap=units){
  return Math.min(cap,Math.max(0,quantize(units*(duration-spent)/duration)));
}
export const durations=(units,multiple=2)=>Array.from({length:units*multiple},(_,i)=>i+1);
export const spans=(ns,units,spent,quantize,cap)=>
  [...new Set(ns.map(n=>remaining(units,n,spent,quantize,cap)))];
export const compatible=(ns,units,spent,seen,quantize,cap)=>
  ns.filter(n=>n>=spent&&remaining(units,n,spent,quantize,cap)===seen);
export const horizon=(ns,spent,fallback)=>ns.length?Math.max(...ns)-spent:fallback;
