// Match roles through independently observed argument sets. These are
// categorical constraints on the same bijections used by numeric glyphs
// and prefix commands. No support is inferred from a future response.
import {solutions} from './glyph-addresses.mjs';
import {by} from './scene.mjs';
import {homology} from './setting-panels.mjs';

const id=JSON.stringify;
export function matchRoles(rows,records,compatible){
  if(!rows.length||rows.length!==records.length||rows.length>8)return;
  for(const group of [rows,records]){
    const names=group.map(t=>t.shape);
    if(names.some(k=>typeof k!=='string'||!k.length)||new Set(names).size!==group.length)return;
  }
  const labels=rows.map((_,i)=>i),targets=records.map((_,i)=>i);
  const facts=targets.map(target=>{
    const possible=labels.filter(i=>compatible(rows[i],records[target]));
    return {constraint:{target,possible}};
  });
  const answer=solutions(labels,targets,facts);
  if(!answer?.decided||answer.truncated||answer.answers.length!==1)return;
  const links=answer.answers[0].links.map(([i,j])=>[rows[i].shape,records[j].shape]);
  return {links,facts:facts.map(t=>t.constraint),examined:answer.examined};
}

// When the same silhouette occurs in two slots it cannot serve as a
// unique address. Keep the slot in the key, relative to each repeated
// panel. Only argument constraints may resolve its meaning.
const token=(t,scoped)=>scoped?id([t.i,t.j,t.glyph.shape]):t.glyph.shape;

export function translate(q,reading){
  const dictionary=new Map(reading.links);
  const cards=q.cards.map(c=>({...c,tiles:c.tiles.map(t=>{
    const surface=dictionary.get(token(t,reading.scoped));
    return surface?{...t,refersTo:surface}:t;
  })}));
  const signs=homology(cards,q.objects);
  return {...q,cards,signs,reading};
}

export function* unpaired(q,contexts=false){
  // A rank of aligned pictograms can itself be discovered before
  // any of them is associated with the inscription outside the menu.
  const buttons=q.cards.flatMap(c=>c.tiles).filter(t=>!t.solid&&
    Math.min(t.glyph.patch.a,t.glyph.patch.b)>1);
  for(const axis of ['i','j'])for(const group of by(buttons,t=>t[axis]).values()){
    const rows=[...by(group,t=>id([t.i,t.j,t.glyph.shape])).values()].map(xs=>({
      i:xs[0].i,j:xs[0].j,shape:xs[0].glyph.shape,buttons:xs
    }));
    const other=axis==='i'?'j':'i';
    if(rows.length<2||new Set(rows.map(t=>t[other])).size!==rows.length)continue;
    const repeats=new Set(rows.map(t=>t.shape)).size!==rows.length;
    if(repeats&&!contexts)continue;
    yield repeats?rows.map(t=>({...t,shape:token(t.buttons[0],true),scoped:true})):rows;
  }
}

// Labels observed at a different address contradict the old reading.
// This guard also prevents the reuse of a dictionary from another menu
// with the same number of cards but different identities.
export function applies(q,prior){
  const {reading,identity,axis,symbols}=prior;
  if(!reading||id(identity)!==id([q.w,q.h,q.step,q.cards.map(t=>t.ink)]))return false;
  const dictionary=new Map(reading.links);
  return q.cards.every(c=>c.tiles.every(t=>{
    if(t[axis.a]!==axis.line)return true;
    const meaning=dictionary.get(token(t,reading.scoped));
    return meaning!=null&&symbols.some(k=>k.row===t[axis.b]&&k.shape===meaning);
  }));
}
