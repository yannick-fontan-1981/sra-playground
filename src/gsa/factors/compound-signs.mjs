// A connected patch can be a single new letter or a group written
// without gaps. Never learn the inferred components from their own
// prediction. Direct observations keep their original segmentation.
import {readPhrase,interpretPhrase} from './glyph-phrase.mjs';
import {glyph} from './glyph-effects.mjs';

const key=t=>JSON.stringify([t.form,t.roles]);
const group=list=>list.map(key).sort();
const same=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
function surface(t,inks){
  const {l,u,r,b}=t;
  const board=Array.from({length:b-u+1},()=>Array(r-l+1).fill(null));
  for(const [x,y,c]of t.points)board[y-u][x-l]=c;
  return {board,inks,ground:null};
}

export function split(t,book,g,alphabet){
  // A measured letter, including a conflicting one, takes precedence.
  // Do not invent a new interpretation of a direct counterexample.
  if(book.study.memory.has(book.study.key(t)))return;
  const forms=alphabet.filter(a=>a.patch.a<=t.r+1-t.l&&a.patch.b<=t.b+1-t.u);
  if(!forms.length)return;
  const analysis=readPhrase(surface(t,new Set(g.meters.keys())),forms);
  const result=interpretPhrase(analysis,marks=>{
    if(marks.length<2)return;
    const effects=book.combined(g,marks);
    if(effects)return {effects,retained:group(marks.filter(m=>book.law(m).kept))};
  });
  if(result.status!=='determined')return;
  // Multiple layouts can justify an identical forecast. Keep the
  // attribution separate and decline if the list of causes is disputed.
  const chosen=analysis.readings[0].marks,signature=group(chosen);
  if(analysis.readings.some(v=>!same(signature,group(v.marks))))return;
  return chosen.map(v=>({...v,l:v.l+t.l,r:v.r+t.l,u:v.u+t.u,b:v.b+t.u,
    points:v.points.map(([x,y,c])=>[x+t.l,y+t.u,c]),
    origin:{form:t.form,roles:t.roles,offset:[v.l,v.u],layouts:analysis.readings.length}}));
}

export class PhraseReading{
  constructor(){this.disputed=new Set()}
  present(g,book){
    const terms=[...book.study.examples.values()].filter(t=>book.law(t));
    if(!terms.length)return g;
    const alphabet=terms.map(glyph);
    const unpack=list=>list.flatMap(t=>{
      if(this.disputed.has(key(t)))return [t];
      return split(t,book,g,alphabet)??[t];
    });
    return {...g,stock:unpack(g.stock),choices:g.choices.map(line=>line.map(unpack))};
  }
  check(test,measured,stock){
    if(!test?.projection)return;
    const {used}=test.proof;
    const compound=new Set(used.flatMap(v=>v.origin?[key(v.origin)]:[]));
    if(!compound.size)return;
    const values=measured&&same(test.projection,measured);
    const retained=stock&&same(group(used.filter(v=>v.retained)),group(stock));
    // A mismatch invalidates a decomposition used in that forecast.
    // Never blame its separate letters or treat a missing reading as zero.
    if(!test.proof.writingUnit&&(values===false||retained===false))
      for(const k of compound)this.disputed.add(k);
    return {compounds:compound.size,values,retained};
  }
}
