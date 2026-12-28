// Plan a finite diagnosis with no preferred hypothesis or answer.
// Each choice has a cost and an observable signature predicted by
// every alternative. Different worlds with the same answers on the
// complete catalogue remain tied. Unknown answers do not split a class.
import {encoded} from './collections.mjs';
export function decisionTree(size,tests,{limit=20000}={}){
  if(!Number.isSafeInteger(size)||size<1||!Number.isSafeInteger(limit)||limit<1||
     tests.some(t=>t.answers.length!==size||!Number.isSafeInteger(t.cost)||t.cost<1))
    throw Error('Invalid family');
  const solved=new Map();
  let queries=0,cut=false;
  function value(ids){
    const key=encoded(ids);
    if(solved.has(key))return solved.get(key);
    if(++queries>limit){cut=true;return}
    let best;
    for(const [i,test] of tests.entries()){
      if(ids.some(k=>test.answers[k]==null))continue;
      const groups=new Map();
      for(const k of ids){
        const name=test.answers[k];
        if(!groups.has(name))groups.set(name,[]);
        groups.get(name).push(k);
      }
      if(groups.size<2)continue;
      const branches=[];
      for(const [answer,sub] of groups){
        const then=value(sub);
        if(!then)return;
        branches.push({answer,then});
      }
      const worst=test.cost+Math.max(...branches.map(t=>t.then.worst));
      const total=test.cost*ids.length+branches.reduce((n,t)=>n+t.then.total,0);
      if(!best||worst<best.worst||worst===best.worst&&total<best.total)
        best={ids,i,branches,worst,total};
    }
    best??={ids,worst:0,total:0};
    solved.set(key,best);
    return best;
  }
  const tree=value(Array.from({length:size},(_,k)=>k));
  return {cut,queries,...tree&&{tree}};
}
