// Resolve geometric ties in the frame of a public interaction. The
// relation orders the search, without remapping an action, changing a
// forecast score, or imposing a preference between reasoning methods.
import { relayAxes } from '../sic/observed-relay-plan.ts';

export function relativeOrder(s,active) {
  if(s.actors.length!==2||!s.actors.includes(active))return;
  const q=s.actors.find(p=>p!==active);
  const dx=q%64-active%64,dy=(q>>6)-(active>>6);
  if(!dx||!dy)return;
  const contacts=s.loads.filter(p=>relayAxes.includes(p-active));
  let first,other,by;
  if(contacts.length===1){
    first=contacts[0]-active;
    other=Math.abs(first)===64?Math.sign(dx):64*Math.sign(dy);
    by='contact';
  }else{
    if(Math.abs(dx)===Math.abs(dy))return;
    [first,other]=Math.abs(dy)>Math.abs(dx)?
      [64*Math.sign(dy),Math.sign(dx)]:[Math.sign(dx),64*Math.sign(dy)];
    by='separation';
  }
  return {by,axes:[first,-first,-other,other]};
}

export function orderControls(m,lens) {
  if(!lens)return;
  for(const directions of m.controls)
    directions.sort((a,b)=>lens.axes.indexOf(a.axis)-lens.axes.indexOf(b.axis));
}
