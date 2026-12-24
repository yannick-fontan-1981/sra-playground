// A cyclic order is a hypothesis about a public control. It is accepted
// only after a closed walk, with one supported successor for each symbol.
// The palette selects the local alphabet, not an absolute meaning.
const successor='cyclic-successor';
const key=(c,sign)=>JSON.stringify([c,sign]);
export class SignMemory {
  constructor(k,scope){
    this.k=k;
    this.scope=scope;
    this.index=new Map();
    for(const id of k.find(successor,scope))this.include(id);
  }
  include(id){
    const {subject}=this.k.meaning(id);
    const k=key(subject.alphabet,subject.sign);
    if(!this.index.has(k))this.index.set(k,new Set());
    this.index.get(k).add(id);
  }
  step(c,sign){
    const list=[];
    for(const id of this.index.get(key(c,sign))??[]){
      const {yes,no}=this.k.status(id);
      if(yes>no)list.push({id,sign:this.k.meaning(id).object});
    }
    if(list.length===1)return list[0];
  }
  record(c,before,after,forward,source,ref){
    if(before.length!==after.length)return [];
    const events=[];
    for(let i=0;i<before.length;i++){
      const sign=forward?before[i]:after[i],other=forward?after[i]:before[i];
      if(sign===other)continue;
      const k=this.k;
      const id=k.expect({scope:this.scope,relation:successor,subject:{alphabet:c,sign},
        object:other,when:{movement:'one increment'},alternative:'context dependent'});
      this.include(id);
      const witness={kind:'sign-edit',source,ref,forward};
      // Two simultaneous observations of the same edge share a witness.
      for(const v of this.index.get(key(c,sign))){
        const agrees=v===id;
        const proof=k.justify(v,agrees,witness);
        events.push({proof,id:v,agrees});
      }
    }
    return events;
  }
  read(items){
    const cycles=new Map(),prior=new Set();
    for(const [i,{c,tokens}]of items.entries()){
      if(!cycles.has(c)){
        const order=[],seen=new Set();
        let sym=tokens[0];
        while(!seen.has(sym)){
          seen.add(sym);
          order.push(sym);
          const edge=this.step(c,sym);
          if(!edge)return {unknown:i,cycles,prior:[...prior]};
          prior.add(edge.id);
          sym=edge.sign;
        }
        if(sym!==tokens[0]||order.length<2)return;
        cycles.set(c,order);
      }
      if(!tokens.every(t=>cycles.get(c).includes(t)))return;
    }
    return {cycles,prior:[...prior]};
  }
}
