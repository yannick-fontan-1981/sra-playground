// Layer hypotheses use only the measured field and visible tile samples.
// A projected appearance can be a preview rather than a second body.
// Geometric alignment alone is insufficient: the putative background must
// be recognizable, and the source and its partner must have matching masks.
const xy=p=>[p%64,p>>6].join();
const cell=k=>{const [x,y]=k.split(',').map(Number);return x+64*y;};
const at=(f,p)=>f.scene.tiles.get(xy(p));
const uniformIn=(m,f)=>new Set([...m.water].map(p=>at(f,p)).filter(t=>t?.uniform).map(t=>t.pixels[0]));

export function echoLayers(m,s,f) {
  const water=uniformIn(m,f);
  const occlusions=[];
  const movable=p=>s.actors.includes(p)||s.loads.includes(p)||s.subjects?.includes(p);
  for(const [index,mirror] of s.reflectors.entries()) {
    const arms=m.arms[index], matches=[];
    for(const [from,to] of [arms,arms.slice().reverse()]) {
      for(let span=1;span<=Math.ceil(64/f.shape.pitch);span++){
        const p=mirror+from*span,q=mirror+to*span;
        const t=at(f,q);
        if(!t||s.reflectors.includes(p)||s.reflectors.includes(q))break;
        if(!movable(p)) {
          if((!m.floor.has(p)&&!m.water.has(p))||(!m.floor.has(q)&&!m.water.has(q)))break;
          continue;
        }
        if(t.uniform||t.gate||t.mirror||t.plate||s.actors.includes(q)||m.goals.includes(q))break;
        const body=s.actors.includes(p)?'actor':'object';
        const a=t.pixels, center=a.length>>1;
        const mask=body==='actor'?f.shape.mask:a.map((_,i)=>i).filter(i=>i!==center);
        const marks=new Set(mask.map(i=>a[i])), base=new Set(a.filter((_,i)=>!mask.includes(i)));
        if(marks.size!==1||base.size!==1)break;
        const ground=[...base][0];
        const surface=ground===f.shape.floor?'floor':f.scene.plates.includes(xy(q))?'control':
          water.has(ground)?'gap':undefined;
        if(!surface||ground===f.shape.backing||marks.has(ground))break;
        matches.push({from:p,at:q,span,mirror,body,surface});
        break;
      }
    }
    // Reciprocal assignments would let one ambiguous picture prove itself.
    for(const a of matches)if(!matches.some(b=>b.from===a.at&&b.at===a.from))
      occlusions.push(a);
  }
  return occlusions.filter(t=>occlusions.filter(v=>v.at===t.at).length===1);
}

export function disclose(m,s,f) {
  const patches=echoLayers(m,s,f);
  for (const {at:p,surface} of patches){
    if(surface==='gap'){m.floor.delete(p);m.water.add(p);}
    else {m.floor.add(p);m.water.delete(p);}
    s.loads=s.loads.filter(x=>x!==p);
  }
  return patches;
}

// A stationary contact can conceal the corners of a moving reflector.
// Require an axial match where the hypothesis has opaque pixels. A
// different orientation, multiple compatible sites, or a changed centre
// must not be certified by a mere object-count constraint.
export function axialIdentity(pattern,pixels,floor) {
  if(!pattern||pattern.length!==pixels.length)return false;
  const n=Math.sqrt(pattern.length),mid=n>>1;
  if(!Number.isInteger(n)||n%2===0)return false;
  const selected=pattern.map((_,i)=>i).filter(i=>
    pattern[i]!==floor&&(i%n===mid||Math.floor(i/n)===mid));
  return selected.length>=2&&selected.every(i=>pattern[i]===pixels[i]);
}
export function hiddenReflector(field,prior,expected,visible,pattern) {
  if(!pattern||visible.length+1!==expected.length||!visible.every(x=>expected.includes(x)))return;
  const possible=prior.scene.plates.map(cell).filter(p=>!visible.includes(p)&&
    axialIdentity(pattern,at(field,p)?.pixels??[],field.shape.floor));
  if(possible.length!==1||!expected.includes(possible[0]))return;
  return possible[0];
}

// An isolated token may itself participate in an indirect interaction.
// This is a tentative extra body with a conservative contact exclusion.
// The simulated landing and the object's reappearance have to be checked.
export function unclassified(m,f) {
  const unknown=[];
  for(const [k,t] of f.scene.tiles) {
    const p=cell(k),a=t.pixels;
    if(t.uniform||m.water.has(p)||m.floor.has(p)||m.goals.includes(p)||
      a.includes(f.shape.floor)||a.includes(f.shape.backing))continue;
    const n=a.filter(v=>v===a[a.length>>1]).length;
    if(n>1&&n+1<a.length&&new Set(a).size===2)unknown.push(p);
  }
  return unknown;
}

// An asymmetric appearance can be the superposition of two objects.
// Infer local signatures by symmetry of an observed reflector. Only allow
// differences on the transparent side, and require a unique orientation.
export function concealedReflectors(m,s,f) {
  const forms=[];
  for(const [i,p] of s.reflectors.entries()){
    const sample=at(f,p)?.pixels;
    if(!sample)continue;
    const n=Math.sqrt(sample.length);
    if(!Number.isInteger(n)||n%2===0)continue;
    for(const sx of [1,-1])for(const sy of [1,-1]){
      const arms=m.arms[i].map(d=>d*(Math.abs(d)===1?sx:sy));
      const pixels=sample.map((_,j)=>{
        const x=j%n,y=Math.floor(j/n);
        return sample[(sx>0?x:n-x-1)+(sy>0?y:n-y-1)*n];
      });
      forms.push({pixels,arms});
    }
  }
  const inferred=[];
  for(const [k,t] of f.scene.tiles) {
    const p=cell(k);
    if(t.uniform||m.water.has(p)||m.floor.has(p)||t.object||t.plate||t.gate)continue;
    const matches=forms.filter(({pixels:pattern})=>{
      const mask=pattern.map((_,j)=>j).filter(j=>pattern[j]!==f.shape.floor);
      if(mask.length<3||!mask.every(j=>t.pixels[j]===pattern[j]))return false;
      const extra=t.pixels.filter((v,j)=>v!==pattern[j]);
      return extra.length>0&&extra.length<=pattern.length/3&&
        extra.some(v=>f.scene.plates.some(k=>f.scene.tiles.get(k)?.plateAccent===v));
    });
    if(!matches.length||new Set(matches.map(v=>v.arms.slice().sort().join())).size!==1)continue;
    inferred.push({p,...matches[0],observed:t.pixels});
  }
  return inferred;
}
