// Separate information, commitments and material state. A physically
// neutral cycle can have a strictly positive epistemic effect.
import {sameEncoding as same,distinct,encoded} from './collections.mjs';

export function account(universe,samples){
  const intersect=(a,b)=>a.filter(t=>b.includes(t));
  const domain=distinct(universe);
  const apply=rows=>rows.reduce((state,t)=>intersect(state,t.allow),domain);
  const final=apply(samples);
  let kept=domain;
  const tests=samples.map((t,i)=>{
    const later=intersect(kept,t.allow);
    const without=apply(samples.toSpliced(i,1));
    const test={remove:i,then:kept.length-later.length,now:without.length-final.length};
    kept=later;
    return test;
  });
  const cycles=[];
  const seen=new Map();
  for(const [i,row]of samples.entries()){
    if(row.scene==null)continue;
    const key=encoded(row.scene),j=seen.get(key);
    if(j!=null){
      const prior=apply(samples.slice(0,j+1)),current=apply(samples.slice(0,i+1));
      cycles.push({from:j,to:i,excluded:prior.length-current.length,
        spent:samples.slice(j+1,i+1).reduce((n,t)=>n+(t.price??1),0)});
    }
    seen.set(key,i);
  }
  return {final,contradiction:!final.length,tests,cycles};
}

// Induce a partial order from registered movements of a single layer.
// Exchanging pixels with a stationary object, in both directions, is
// stronger evidence than a contact or a recolouring of the active object.
// A context with inconsistent depth must not supply any negative evidence.
export class Depth{
  edges=new Map();
  sources=[];
  hidden(ink){
    if(this.conflict)return new Set();
    const lower=new Set(this.edges.get(ink));
    for(const x of lower)for(const y of this.edges.get(x)??[])lower.add(y);
    return lower;
  }
  learn(before,after,ink,others){
    if(this.conflict||before.length!==after.length)return;
    const covered=new Map(),uncovered=new Map();
    const count=(table,a)=>table.set(a,1+(table.get(a)??0));
    for(const [y,row]of before.entries()){
      if(row.length!==after[y].length)return;
      for(const [x,a]of row.entries()){
        const b=after[y][x];
        if(a===b)continue;
        if(a!==ink&&b!==ink)return;
        if(b===ink)count(covered,a);else count(uncovered,b);
      }
    }
    if(!this.edges.has(ink))this.edges.set(ink,new Set());
    const added=[];
    for(const x of distinct(others)){
      if(!covered.has(x)||!uncovered.has(x))continue;
      if(this.hidden(x).has(ink)){
        this.conflict={a:ink,b:x};return {conflict:this.conflict};
      }
      const evidence={above:ink,below:x,covered:covered.get(x),uncovered:uncovered.get(x)};
      this.sources.push(evidence);
      this.edges.get(ink).add(x);added.push(evidence);
    }
    return added;
  }
  normalize(view){
    const beneath=this.hidden(view.ink);
    if(!beneath.size)return view;
    return {...view,board:view.board.map(row=>row.map(c=>beneath.has(c)?view.ground:c))};
  }
}

// A negative response to a whole tuple rules out that tuple only.
// Substitution predicts one edit and its inverse for every address.
// A shorter direct program is a physical control, not an alternative
// autonomous strategy unless the operands are independently known.
export function declarations(entries){
  const ready=entries.map(t=>t.domain.length===1);
  const answers=entries.map(t=>t.domain[0]);
  const controls=entries.map((t,j)=>{
    const rivals=distinct(t.options).filter(a=>!t.domain.includes(a));
    const outcomes=rivals.map(value=>({
      value,corrected:answers.with(j,value).with(j,answers[j]),disputed:answers.with(j,value)
    }));
    const absent=answers.slice();absent[j]=null;
    return {j,outcomes,absent,initial:t.initial.length,remaining:t.domain.length,
      measured:t.samples,retained:t.domain.length<t.visible.length};
  });
  return {ready:ready.every(Boolean),answers:ready.every(Boolean)?answers:undefined,controls};
}
export function afterVerdict(domains,rejected,{limit=2048}={}){
  if(!domains.length||domains.some(t=>!t.length))return;
  if(domains.reduce((n,t)=>n*t.length,1)>limit)return {incomplete:'limit'};
  const all=domains.reduce((words,domain)=>words.flatMap(w=>domain.map(a=>w.concat([a]))),[[]]);
  const kept=all.filter(w=>!rejected.some(r=>same(r,w)));
  const allowed=domains.map((a,i)=>a.filter(t=>kept.some(w=>w[i]===t)));
  return {combinations:all.length,survivors:kept.length,allowed,contradiction:!kept.length};
}

export class SurveyLog{
  constructor(){
    this.rows=new Map();this.depth=new Depth();this.steps=0;
  }
  measure(g,visible,valid){
    const k=g.ink;
    const names=g.choices.map(x=>x.glyph.shape);
    let item=this.rows.get(k);
    if(!item){
      item={k,names,samples:[],controls:g.choices.map(v=>v.p)};
      this.rows.set(k,item);
    }
    const {samples}=item;
    if(item.names.length!==names.length||!names.every(t=>item.names.includes(t)))return;
    const label=items=>item.names.flatMap((s,i)=>items.has(s)?[i]:[]);
    const last=samples.at(-1);
    const scene=g.board;
    if(!same(last?.scene,scene)||!same(last?.allow,label(visible)))
      samples.push({allow:label(visible),scene,at:this.steps});
    const options=item.names.map((_,i)=>i);
    const knowledge=account(options,samples);
    item.entry={key:k,domain:label(valid),options,initial:samples[0].allow,
      samples:samples.length,visible:samples.at(-1).allow};
    return {knowledge,opening:item.entry.initial,observed:item.entry.visible,retained:item.entry.domain,
      hidden:[...this.depth.hidden(k)],conflict:this.depth.conflict};
  }
  closing(g){
    const list=[...this.rows.values()];
    if(list.length!==g.tabs.length||list.some(t=>!t.entry))return;
    const report=declarations(list.map(t=>t.entry));
    if(!report.ready)return;
    const set=list.map(t=>[...new Set(t.entry.domain.concat(t.entry.options.find(k=>!t.entry.domain.includes(k))??[]))]);
    const probe=set.map(a=>a.at(-1));
    return {keys:list.map(t=>t.k),...report,probes:this.steps,withoutEvidence:list.map(t=>t.entry.initial.length),
      contested:probe,afterRejection:afterVerdict(set,[probe])};
  }
}

// If an external action commits another candidate, distinguish an edit
// that can be repaired in place from a verdict that erased all entries.
// Exclusions concern tuples, never the last input taken in isolation.
export function repairRegister(contract,alternative,{restored=false,limit}={}){
  if(!contract?.ready||!Array.isArray(alternative)||alternative.length!==contract.answers.length)return;
  const assignments=alternative.filter(a=>a!=null).length;
  const complete=alternative.every(a=>a!=null);
  const rejected=complete&&restored?[alternative]:[];
  const domains=contract.answers.map(a=>[a]);
  const belief=afterVerdict(domains,rejected,{limit});
  const neighbors=domains.map(([a],i)=>distinct([a,...alternative[i]!=null?[alternative[i]]:[]]));
  const independent=afterVerdict(neighbors,rejected,{limit});
  if(belief.contradiction||belief.incomplete)
    return {assignments,complete,restored,belief,independent,conflict:true};
  const revise=contract.answers.flatMap((a,i)=>restored||alternative[i]!==a?[i]:[]);
  return {assignments,complete,restored,belief,independent,revise,needed:revise.length};
}

// Revalidate every stored name against the current catalog before
// restoring a fact. Never transfer a selected tab or a checked box.
export function reopen(log,keys){
  if(!log||!keys.size||log.depth.conflict)return;
  const pending=new Map();
  for(const [ink,v]of keys){
    const t=log.rows.get(ink);
    if(!t?.entry||t.entry.domain.length!==v.possible.size||
       !t.entry.domain.every(j=>v.possible.has(t.names[j])))return;
    pending.set(ink,{answered:false,possible:new Set(v.possible),recalled:true});
  }
  return pending;
}

// Replay the same declaration with different exposure histories. Knowing
// the right answer and being required to reveal it are distinct claims.
export function exposureCost(samples,answer,{commit=1,probe=1}={}){
 const rows=samples.filter(t=>same(t.answer,answer)&&typeof t.credit==='boolean');
 const direct=rows.filter(t=>!t.revealed),seen=rows.filter(t=>t.revealed);
 const positive=x=>x.some(t=>t.credit),negative=x=>x.some(t=>!t.credit);
 const necessary=positive(direct)?false:positive(seen)&&negative(direct)?true:undefined;
 const useful=rows.some(t=>t.before>t.after);
 return {necessary,useful,material:commit+(necessary?probe:0),
   justified:commit+(necessary||useful?probe:0),conflict:[direct,seen].some(a=>positive(a)&&negative(a))};
}

// A lost collective verdict is one negative tuple. Generate the first
// and second neighbours lazily, keeping the proposed evidence separate
// from a genuine completed comparison.
export function contrastAssignments(domains,answers,observations=[],limit=128){
 if(domains.length!==answers.length||domains.some((a,i)=>!a.includes(answers[i])))return;
 const evidence=observations.filter(t=>t.answers?.length===domains.length&&
   t.answers.every((a,i)=>domains[i].includes(a))&&typeof t.credit==='boolean');
 const rejected=evidence.filter(t=>!t.credit).map(t=>t.answers);
 const surviving=afterVerdict(domains,rejected);
 const singles=[],pairs=[],contrasts=[];
 const tested=a=>evidence.filter(t=>same(t.answers,a));
 const initial=tested(answers);
 const measured=a=>{
   const rows=tested(a);
   return rows.length&&rows.every(t=>t.credit===rows[0].credit)?rows[0].credit:undefined;
 };
 let count=0,cut=false;
 const propose=(altered,indices)=>{
   if(++count>limit){cut=true;return}
   const credit=measured(altered),prior=measured(answers);
   const record={indices,answers:altered,credit};
   (indices.length===1?singles:pairs).push(record);
   if(credit==null||prior==null||credit===prior)return;
   if(indices.length===1)contrasts.push({indices,credit});
   else if(indices.every(i=>measured(answers.with(i,altered[i]))===prior))contrasts.push({indices,credit});
 };
 for(const [i,domain] of domains.entries())for(const x of domain){
   if(x!==answers[i])propose(answers.with(i,x),[i]);
   if(cut)return {singles,pairs,contrasts,cut,surviving};
 }
 outer:for(const t of singles){
   const i=t.indices[0];
   for(let j=i+1;j<domains.length;j++)for(const x of domains[j]){
     if(x!==answers[j])propose(t.answers.with(j,x),[i,j]);
     if(cut)break outer;
   }
 }
 return {singles,pairs,contrasts,cut,surviving,observed:initial.length};
}
export function rebind(row,current){
 if(!row?.entry||!current?.length||new Set(current).size!==current.length)return;
 const ids=row.names.map(s=>current.indexOf(s));
 if(ids.length!==current.length||new Set(ids).size!==current.length||ids.includes(-1))return;
 const translate=a=>a.map(i=>ids[i]);
 return {domain:translate(row.entry.domain),initial:translate(row.entry.initial),restored:ids.every((v,j)=>v===j)};
}
