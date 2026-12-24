// Local analogies between discoveries, with coordinates relative to the
// entrance. The predicted value is a search preference, never a new edge.
// A return through the same point is evidence against this preference.
const mark=(rooms,z,p)=>rooms[z].cells.get(p);
const fact=(v)=>v?.split('/')[1];
export class Crossings {
  constructor(rooms){
    this.rooms=rooms;
    this.arrivals=new Map();
    this.samples=[];
    this.last=undefined;
  }
  bind(z,p){
    const entry=this.arrivals.get(z);
    const label=mark(this.rooms,z,p);
    if(!label||!entry?.label)return;
    return {entry:entry.label,exit:label,delta:p-entry.position,source:entry.source};
  }
  observe(from,p,to,source,landing=p){
    if(from===to)return;
    const previous=this.last;
    if(previous&&previous.to===from){
      previous.back=previous.from===to&&previous.landing===p&&previous.p===landing;
      previous.finish=source;
    }
    const context=this.bind(from,p);
    this.last=undefined;
    if(!this.arrivals.has(from))this.arrivals.set(from,null);
    const arrival=mark(this.rooms,to,landing);
    // A later entrance to the same view can release a previously
    // disconnected component. Keep the first origin on return.
    const earlier=this.arrivals.get(to);
    if(!this.arrivals.has(to)||earlier&&earlier.from===from&&earlier.position!==landing){
      this.arrivals.set(to,{position:landing,label:arrival,source,from});
      if(context){
        const record={from,to,p,source,context,landing};
        this.samples.push(record);
        this.last=record;
      }
    }
  }
  anticipate(from,p){
    const context=this.bind(from,p);
    if(!context)return;
    const examples=this.samples.filter(t=>t.from!==from&&t.context.entry===context.entry&&
      t.context.exit===context.exit&&t.context.delta===context.delta);
    if(!examples.length)return;
    const supported=examples.filter(t=>!t.back).length;
    const contradicted=examples.length-supported;
    // One neutral pseudo-observation. Even a repeated regularity cannot
    // erase the entire cost of an exploration that has not happened.
    return {context,supported,contradicted,weight:(supported-contradicted)/(examples.length+1),
      evidence:examples.map(t=>[t.context.source,t.source,t.finish??null])};
  }
}

// A colour/shape class may retain its activation direction while its
// destination changes. Preserve the locality of negative evidence.
export function projectApproach(role,facing,complement){
  const shape=fact(role);
  const origins=[];
  for(const source of [facing,complement]){
    const directions=new Set();
    for(const [k,ds]of source){
      if(fact(k)!==shape||k===role)continue;
      for(const d of ds)directions.add(d);
      origins.push(k);
    }
    if(directions.size>1)return;
    if(directions.size===1)return {direction:[...directions][0],origins};
  }
}
