// Isolated stdin consumer. No target, game ID, ranks, answers or annotations.
import {createInterface} from 'node:readline';
import {observe} from './observateur.mjs';
let o,decision;
const emit=obj=>console.log(JSON.stringify(obj));
for await(const line of createInterface({input:process.stdin})) {
  const {start,xy,rows,end}=JSON.parse(line);
  if(start) {
    o=observe(start);
    decision=o.consider();
  } else if(xy) {
    const p=o.predict(xy);
    emit({before:decision.frame,decision:decision.decision?.control??null,forecast:p.link});
  } else if(rows) {
    const outcome=o.update(rows);
    emit({after:outcome.after,link:outcome.link,measurement:outcome.measurement});
    decision=o.consider();
  } else if(end) {
    emit({last:decision.frame,reply:decision.decision?.kind==='reply'?decision.decision.control:null,
      subject:decision.decision?.source??null,facts:decision.facts});
    o=null;
  } else throw Error('Unexpected event');
}
