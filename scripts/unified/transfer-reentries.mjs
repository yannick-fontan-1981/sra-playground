import {Activations} from '../../src/gsa/factors/contact-phases.mjs';
import assert from 'node:assert/strict';

export function auditReentries(){
  const names=['entry','release','occupied','maintained','passage','contact','edge','constant','inert'];
  const examples=[
    [{before:false,after:false},['constant']],
    [{before:true,after:false},['constant','release','edge']],
    [{before:false,after:true},['constant','entry','occupied','edge','contact']],
    [{before:true,after:true},['constant','occupied','maintained']],
    [{before:false,after:false,through:true},['constant','passage','contact']]
  ];
  const counts={cases:0,ambiguous:0,identified:0,withdrawals:0,revisions:0};
  for(const name of names)for(let mask=0;mask<(1<<examples.length);mask++){
    const book=new Activations();
    const expected=new Set(names);
    for(const [i,[q,active]] of examples.entries()){
      const observed=mask&(1<<i);
      const effect=active.includes(name);
      const evidence=book.observe({...q,effect:observed?effect:undefined,ref:i});
      if(!observed){assert.equal(evidence,undefined);counts.withdrawals++;continue}
      for(const law of expected)if(active.includes(law)!==effect)expected.delete(law);
    }
    assert.deepEqual(book.hypotheses(),[...expected]);
    if(expected.size>1){
      counts.ambiguous++;
      assert(examples.some(([q])=>book.ask(q).separation>0));
    }else counts.identified++;
    if(mask){
      const i=examples.findIndex((t,k)=>mask&(1<<k));
      const [q,active]=examples[i];
      assert(book.observe({...q,effect:!active.includes(name),ref:'opposite'}).contradiction);
      counts.revisions++;
    }
    counts.cases++;
  }
  return counts;
}
