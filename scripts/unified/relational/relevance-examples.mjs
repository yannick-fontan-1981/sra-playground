// C only. Two physically identical service histories differ in one
// directed transfer. In the third, every step shares at least one active owner.
import {expected} from './service-workshop.mjs';
import {rules} from './prior-receipts.mjs';

export function finalRequests(task){
  return ['forward','backward','independent'].map(key=>{
    const owners=key==='independent'?[[1,6],[1,2],[0,2],[2,5]]:[[1,6],[0,2],[0,2],[3,5]];
    const frames=owners.map(a=>Array.from({length:7},(_,i)=>Number(a.includes(i))));
    const hold={people:7,original:1,frames,authority:[[6,2],key==='backward'?[3,2]:[2,3]],
      affected:[1]};
    const sample={offers:[[0],[1],[0]],need:[2,1],budget:3,
      pairs:[[0,2,0],[1,2,0],[0,1,0]],hold};
    const truth=expected(sample,[0,1,2],rules('allocate')[task.current.a],
      rules('maintain')[task.current.b]);
    return {key,sample,limits:{people:6,links:true},truth};
  });
}
