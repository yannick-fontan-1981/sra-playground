// Compile an inferred guard into the smallest transportable statement.
// An uncertain clause never becomes a guaranteed property. No control,
// geometry, intervention or example belongs to the resulting parent.
import {validMask,wellFormed} from './discernment.mjs';
import {constructGuards,compact,readings} from './scoped-congruence.mjs';
import {language,clues} from './intervention-properties.mjs';

export function checkParent(parent,book){
  const plain=(t,names)=>t&&Object.getPrototypeOf(t)===Object.prototype&&
    Object.keys(t).sort().join()===names;
  if(!plain(parent,'guard,rules')||!validMask(clues.length,parent.guard)||
    !Array.isArray(parent.rules)||parent.rules.length>2**clues.length)
    throw Error('Invalid parent');
  book.debit({edges:3+parent.rules.length*4});
  for(const [i,k]of parent.rules.entries()){
    const complete=plain(k,'mask,when')&&validMask(language.length,k.mask);
    const partial=plain(k,'bounds,when')&&wellFormed(k.bounds,book)&&
      k.bounds.bits===language.length;
    if(!(complete||partial)||!validMask(clues.length,k.when)||
      (k.when&parent.guard)!==k.when||
      (i>0&&k.when<=parent.rules[i-1].when))
      throw Error('Invalid condition');
  }
  return parent;
}
export function generalize(snapshot,book){
  const {guards}=constructGuards(snapshot,book);
  if(guards.length!==1||snapshot.rows.some(r=>r.base===null))
    return {guard:0,rules:[]};
  const [guard]=guards,rules=[];
  const seen=new Set();
  for(const {at}of snapshot.rows){
    const when=guard&at;
    if(seen.has(when))continue;
    seen.add(when);
    // Reuse a previously resolved partition. No additional search for
    // possible guards and no separate learning budget.
    const {views}=readings(snapshot,at,book,{fixed:guard});
    const mask=compact(views,book);
    if(mask!==null)rules.push({when,mask});
    else rules.push({when,bounds:views[0]});
  }
  rules.sort((a,b)=>a.when-b.when);
  return checkParent({guard,rules},book);
}
export function instantiate(parent,at,book){
  const rule=parent.rules.find(t=>t.when===(at&parent.guard));
  book.debit({edges:parent.rules.length+language.length+1});
  if(!rule)return;
  if(rule.bounds)return {relation:null,views:[rule.bounds],status:'conditional',guards:[parent.guard]};
  const base={bits:language.length,available:rule.mask,necessary:[]};
  for(let bit=1;bit<=rule.mask;bit*=2)if(bit&rule.mask)base.necessary.push(bit);
  return {relation:rule.mask,views:[base],status:'parent',guards:[parent.guard]};
}
