// C examiner only. More participants, a different original holder,
// changed local numbering, order and size of the stock and a sequence
// with a second transfer. The investigator never receives these tasks.
import assert from 'node:assert/strict';
import {expected,tasks} from './service-workshop.mjs';
import {rules} from './prior-receipts.mjs';
import {group} from './service-trials.mjs';

export function extensions(a,b){
  const terms=rules('maintain'),counting=rules('allocate')[a];
  const people=5+(a%2);
  const original=people-1;
  const source=[original,2],substitute=[1,0],middle=[2,0];
  const visible=q=>Array.from({length:people},(_,i)=>Number(q.includes(i)));
  const chain=[source,substitute,substitute,source];
  const returnBy=[[2,1],[0,original]];
  const specs=[
    ['handoff',chain,returnBy],
    ['one-way',chain,[[2,1]]],
    ['reverse',chain,[[1,2],[original,0]]],
    ['common',[source,middle,substitute,middle,source],[]],
    ['break',[source,[],substitute,source],returnBy],
    ['deficit',[source,[0],[1],source],returnBy]
  ];
  const origins=[1,0,2];
  return specs.map(([label,states,authority])=>{
    const sample={offers:[[1],[0],[0]],need:[2,1],budget:3,
      pairs:[[0,1,0],[0,2,0],[1,2,0]],hold:{original,people,
        frames:states.map(visible),authority,affected:[0]}};
    const privileged=expected(sample,origins,counting,terms[b]);
    assert.notEqual(privileged.state,'unknown');
    return {a,b,label,sample,privileged,origins,newDomain:true};
  });
}
export function requests(){
  const data=group(tasks());
  for(const rows of data){
    const v=rows.find(t=>t.label==='wider'&&t.truth.state==='unknown');
    if(v)rows.push(...extensions(v.a,v.b));
  }
  return data;
}
