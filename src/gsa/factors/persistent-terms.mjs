// For an interpretation that assumes persistence, the claim can be
// checked *before* the observation that suggested it. Retain only the
// intersection. Unknown readings leave all alternatives undecided.
// A different context or a mode change needs a new scope.
export class PersistentTerms{
  constructor(){this.reset()}
  reset(){this.common=undefined;this.seen=0}
  include(values){
    if(values==null)return;
    this.seen++;
    if(!this.common){this.common=new Set(values);return}
    const keep=values instanceof Set?values:new Set(values);
    for(const v of this.common)if(!keep.has(v))this.common.delete(v);
  }
  allows(value){return this.common?.has(value)??null}
}
