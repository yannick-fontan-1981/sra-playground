// Estimate the period of a sequence without requiring an isolated
// member. Distinct longer spans can both be multiples of an unseen unit.
// The estimate only licenses a cut. All interiors, links and the actual
// focus must still be checked in the observation.
export function proposedUnits(frames,meter,{singleUnit=false}={}){
  const offers=new Map(),sizes=new Map();
  for(const f of frames){
    const k=f.a+','+f.b;
    sizes.set(k,(sizes.get(k)??0)+1);
  }
  for(const axis of [0,1]){
    const spans=new Map();
    for(const f of frames){
      const length=axis?f.b:f.a,across=axis?f.a:f.b;
      if(!spans.has(across))spans.set(across,new Set());
      spans.get(across).add(length);
    }
    for(const [across,points]of spans){
      const lengths=[...points].sort((a,b)=>a-b);
      function suggest(step,support){
        if(step<=2)return;
        const size=axis?[across,step]:[step,across],seen=sizes.get(size.join(','))??0;
        if(seen>=2||singleUnit&&seen!==1)return;
        const id=axis+'@'+size.join(',');
        if(!offers.has(id))offers.set(id,{axis,size,support,isolated:seen,
          basis:singleUnit?'isolated':'common-divisor'});
      }
      if(!meter.assess(0,lengths.length+points.size))return;
      for(const [i,a]of lengths.entries()){
        if(singleUnit){suggest(a,[a]);continue}
        for(let j=0;j<i;j++){
          const b=lengths[j];
          let u=a,v=b;
          while(v){
            if(!meter.assess(0,1))return;
            [u,v]=[v,u%v];
          }
          if(u<b)suggest(u,[b,a]);
        }
      }
    }
  }
  return [...offers.values()];
}