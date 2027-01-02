// The menu is public. A mixed interface could also be just one instrument.
// This prior is tested separately from any information paid for in a plan.
export function screen(rule,menu){
  if(!['motor','mixed','proof','prudent','paid'].includes(rule))throw TypeError('Unknown rule');
  if(!Array.isArray(menu)||menu.length===0||!menu.every(Number.isSafeInteger))throw TypeError('No public controls');
  const point=menu.includes(6),direction=menu.some(x=>x>=1&&x<=4);
  return {point,direction,skip:point&&(rule==='motor'||direction&&['mixed','prudent'].includes(rule))};
}

// Invoked inside the sealed student, with no reply from the host. A
// refusal with a priced offer is not a spontaneous failure to propose.
export function retain(rule,e,branches){
  if(!['proof','paid'].includes(rule)||!Number.isSafeInteger(branches)||branches<0||branches>32)
    throw TypeError('Invalid choice');
  if(rule==='paid')return 'decline-control';
  if(branches===32)return 'last-right';
  if(e.solo===true)return 'sole-actor';
  if(e.contingent===false&&e.window?.present&&e.window.horizon>1)return 'continuation';
  return 'defer';
}
export function willing(reason){
  return ['last-right','sole-actor','continuation'].includes(reason);
}
