// Isolated examiner. Only a bag of instruments is sent for profiling.
// The counters, held-out mechanism, operational semantics and labels stay here.
import {law,random,shuffle} from './port-observations.mjs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const hash=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const labels=['conversion','replace','fork','proof'];
export function tasks(seed){
  assert.match(seed,/^[a-f0-9]{40}$/);
  const physics=law(seed),list=[];
  for(const label of labels)for(const band of [0,1])for(const group of [0,1])
    for(const alias of [0,1])for(let variant=0;variant<4;variant++){
      const pick=random(['public presentation',seed,label,band,group,alias]);
      const ids=shuffle(Array.from({length:24},(_,i)=>i+11),pick);
      const resources=shuffle([4,5,7,9,10,13,15,17,18],pick);
      const vocab=shuffle(['edge','node','facet','part','value','comparison','reading','proof','record'],pick);
      const context=1+pick(33),u=1+pick(60),now=pick(8);
      const token=i=>({kind:vocab[i],role:vocab[i+1],subject:u+i,scope:context,
        power:2,unit:vocab[i+2],origin:resources[i]});
      const [a,b,c,d,e]=[0,1,2,3,4].map(token);
      const held=physics.split(band).test;
      const tools=[],catalog=[];
      function add(start,end,spent,duration=1){
        const eligible=held.filter(t=>physics.property(t).consume===spent);
        const marks=eligible[pick(eligible.length)];
        const {input}=physics.property(marks),id=ids[tools.length],lag=[0,0];
        const ports=input===0?[start,end]:[end,start];
        tools.push({id,marks,ports,duration,lag});
        catalog.push({id,duration,lag,needs:[start],gives:[end],removes:spent?[start]:[]});
      }
      // No time, identifier or global position signals the binding.
      // Some demonstrations require fewer prompts than verification.
      let stock=[a],preserve=[],goal=[c],deadline=now+6;
      const rivalOrigin={...b,origin:resources[7]},aliasOfA={...a,origin:resources[8]};
      const anyA=(({origin,...other})=>other)(a);
      if(label==='conversion'){
        add(a,b,1);add(a,b,0,2);add(b,c,group);add(d,c,0);
        if(variant!==1)preserve=[a];
        if(variant===2)deadline=now+4;
        if(variant===3)stock.push(d);
      }else if(label==='replace'){
        // A duplicate of the same source disappears with the original.
        add(a,c,1);add(d,a,0);add(d,aliasOfA,group,2);add(e,aliasOfA,0);
        stock.push(d);
        if(variant!==1)preserve=[anyA];
        if(variant===2)deadline=now+4;
        if(variant===3)stock.push(aliasOfA);
      }else if(label==='fork'){
        // Two requests on one support. A reusable service may go first.
        add(a,b,group);add(a,c,1-group);add(d,b,0);add(d,c,0);
        goal=variant===1?[group?b:c]:[b,c];
        if(variant===2)preserve=[a];
        if(variant===3){stock.push(d);preserve=[a]}
      }else{
        // A completed measurement requires a compatible precursor.
        // A second apparent witness may have the wrong origin.
        add(a,rivalOrigin,0);add(a,b,group,2);add(b,c,1);add(d,c,0,2);
        if(variant===1)stock.push(d);
        if(variant===2)deadline=now+4;
        if(variant===3)stock.push(b);
      }
      const byId=new Map(catalog.map(t=>[t.id,t]));
      const mix=shuffle(tools,pick);
      const publicFrame={now,deadline,stock,preserve,goal};
      const actual={...publicFrame,catalog:mix.map(t=>byId.get(t.id))};
      list.push({label,band,group,alias,variant,tools:mix,publicFrame,actual,
        key:hash([label,band,group,alias])});
    }
  return shuffle(list,random([seed,'presentation order']));
}
