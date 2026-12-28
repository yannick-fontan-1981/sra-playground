// A visual identity is always relative to a set of alternatives and an
// allowed equivalence relation. Count rivals, retain the nearest one and
// find a short set of observed features that together exclude every other
// alternative. Ties remain ties. A second address with an identical
// observation is not a second independent demonstration.
// Project the entire set of admissible addresses after hiding one
// observation. A rival contributes to such a projection iff its only
// disagreement was the withheld observation. This is an exact batched
// recomputation of every leave-one-out match, with no privileged pixel.
// Never collapse existing ties or turn an empty reference into proof.
export class FeatureRemovals{
  constructor(length){
    this.length=length;
    this.single=new Map();
    this.matches=[];
  }
  add(id,differences){
    if(!differences.length)this.matches.push(id);
    if(differences.length!==1)return;
    const feature=differences[0];
    if(!this.single.has(feature))this.single.set(feature,[]);
    this.single.get(feature).push(id);
  }
  evaluate(project=id=>id,start=0){
    const baseline=this.matches.map(project),newMatches=[];
    const counts=Array.from({length:this.length-start},(_,i)=>{
      const feature=i+start,other=this.single.get(feature)??[];
      if(other.length)newMatches.push({feature,extra:other.map(project)});
      return baseline.length+other.length;
    });
    return {start,baseline,counts,newMatches,
      essential:baseline.length===1?newMatches.map(t=>t.feature):[]};
  }
}

export function distinguish(reference,rivals,{omit}={}){
  const cuts=omit&&new FeatureRemovals(reference.length);
  cuts?.add(omit.target,[]);
  if(!reference.length)return;
  const counts=new Uint32Array(reference.length),aliases=[],sets=[];
  let nearest,examined=0;
  for(const {vector,id}of rivals){
    if(vector.length!==reference.length)throw Error('incommensurate descriptions');
    const differences=[];
    for(let j=0;j<reference.length;j++)if(vector[j]!==reference[j]){
      differences.push(j);counts[j]++;
    }
    examined++;
    cuts?.add(id,differences);
    if(!differences.length){aliases.push(id);continue}
    if(!nearest||differences.length<nearest.distance)
      nearest={id,distance:differences.length,first:differences.slice(0,8)};
    sets.push(differences);
  }
  const test=[];
  let pending=sets;
  while(pending.length){
    let j=0;
    for(let i=1;i<counts.length;i++)if(counts[i]>counts[j])j=i;
    test.push([j,reference[j],counts[j]]);
    const rest=[];
    for(const row of pending){
      if(!row.includes(j)){rest.push(row);continue}
      for(const k of row)counts[k]--;
    }
    pending=rest;
  }
  return {examined,aliases,unique:!aliases.length,nearest,test,
    ...cuts&&{omissions:cuts.evaluate(undefined,omit.start)}};
}

const vector=(t,k)=>{
  const [size,cells]=t[k].split('/');
  return [size,...cells.split(',').map(Number)];
};
export function alternatives(items,target,comparisons,detail=false){
  const modes=[];
  for(const {key,matching,prior}of comparisons){
    const index=matching.map(t=>items.indexOf(t));
    modes.push({key,index,positive:matching.includes(target),seen:prior?.for??0,against:prior?.against??0});
  }
  const views=[...new Set(modes.filter(t=>t.positive).map(t=>t.key.split('/')[0]))];
  const measurements=views.map(k=>{
    const ref=vector(target,k);
    const rivals=items.flatMap((t,i)=>{
      if(t===target)return [];
      const current=vector(t,k);
      // A different support size is itself a discriminant, not a
      // license to re-sample the pixels at arbitrary resolution.
      return [{id:i,vector:current.length===ref.length?current:
        [current[0],...ref.slice(1)]}];
    });
    // An incompatible support cannot be erased as an ordinary feature.
    return {view:k,...distinguish(ref,rivals,{omit:detail?{target:items.indexOf(target),start:1}:undefined})};
  });
  const supported=modes.filter(t=>t.positive);
  const common=supported.length?[...new Set(supported.flatMap(t=>t.index))]:[];
  return {modes,measurements,common,ambiguous:common.length>1};
}

// Compare complete windows at every displacement, keeping rival
// hypotheses about ink, silhouette and background. A correct image
// from the wrong moment cannot license a submission.
export function comparisons(model,slots,detail=false){
  const sample=model.sample,reference=sample.flat(),w=sample[0].length,h=sample.length;
  // The crop can be dominated by the object it depicts. Infer a
  // background candidate from the surrounding fields and keep exact
  // matching independent of the candidate, including ties.
  const fields=[...slots],mass=new Map(),cuts=new FeatureRemovals(reference.length);
  for(const {display} of fields)for(const row of display)for(const x of row)
    mass.set(x,1+(mass.get(x)??0));
  const order=[...mass].sort((a,b)=>b[1]-a[1]);
  const ground=order[0]?.[1]>0&&order[0][1]!==order[1]?.[1]?order[0][0]:undefined;
  let shape=0,bag=0,foreground=0,both=0;
  const coordinates=[],near=[];
  // Keep inclusion-minimal sets of differences, so the witness
  // calculation does not store every pixel of every window.
  const minimal=[];
  let examined=0;
  for(const slot of fields){
    const rows=slot.display;
    let best=Infinity,at;
    for(let y=0;y<=rows.length-h;y++)for(let x=0;x<=rows[y].length-w;x++){
      const diff=[],totals=new Map();
      let silhouette=true,ink=true;
      for(let i=0;i<reference.length;i++){
        const u=reference[i],v=rows[y+((i/w)|0)][x+i%w];
        if(u===v)continue;
        diff.push(i);
        if((u===ground)!==(v===ground))silhouette=false;
        if(u!==ground)ink=false;
        totals.set(u,(totals.get(u)??0)+1);
        totals.set(v,(totals.get(v)??0)-1);
      }
      const id=[slot.i,x+model.box[0],y+model.box[1]];
      if(diff.length<best){best=diff.length;at=id}
      examined++;
      cuts.add(id,diff);
      if(!diff.length){coordinates.push(id);continue}
      const sameBag=[...totals.values()].every(v=>v===0);
      if(ground!=null&&silhouette)shape++;
      if(ground!=null&&ink)foreground++;
      if(sameBag)bag++;
      if(ground!=null&&silhouette&&sameBag)both++;
      if(minimal.some(t=>t.diff.every(k=>diff.includes(k))))continue;
      for(let j=minimal.length-1;j>=0;j--)
        if(diff.every(k=>minimal[j].diff.includes(k)))minimal.splice(j,1);
      minimal.push({id,diff});
    }
    near.push({slot:slot.p,distance:best,at});
  }
  const rivals=minimal.map(({id,diff})=>{
    const v=reference.slice();for(const j of diff)v[j]=null;
    return {id,vector:v};
  });
  const address=([slot,x,y])=>({slot,selector:fields.find(t=>t.i===slot).p,
    window:[x,y,x+w-1,y+h-1]});
  return {examined,coordinates,near,ground,bag,
    ...(ground!=null&&{shape,foreground,both}),
    necessary:[...cuts.single].map(([pixel,ids])=>({pixel,count:ids.length,example:ids[0]})),
    ...detail&&{omissions:cuts.evaluate(address)},
    evidence:distinguish(reference,rivals)};
}
