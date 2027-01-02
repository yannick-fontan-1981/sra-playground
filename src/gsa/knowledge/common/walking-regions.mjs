// Mobility domains under a deliberately permissive view of all gates.
// A gap refutes walking in this frame only. Transfer can remain possible.
import {wet} from './surface-facts.mjs';

export function components(g,s,pay,omit=-1){
  if(!pay(g.count))return;
  const label=new Int32Array(g.count).fill(-1);
  let group=0;
  for(let i=0;i<g.count;i++){
    if(i===omit||label[i]!==-1||g.wall[i]||wet(g,s,i))continue;
    const pending=[i];
    label[i]=group;
    for(const p of pending){
      if(!pay(4))return;
      for(let d=1;d<=4;d++){
        const q=g.step[d][p];
        if(q<0||q===omit||label[q]!==-1||g.wall[q]||wet(g,s,q))continue;
        label[q]=group;
        pending.push(q);
      }
    }
    group++;
  }
  return label;
}
