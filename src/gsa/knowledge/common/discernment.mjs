// A conjunction of observable equalities is one possible explanation
// of equality of two returns. Work with its version space, not a menu
// of partitions. All masks here describe properties, never operations.
const limit=24;
const maxClauses=24;
export const validMask=(bits,m)=>Number.isSafeInteger(m)&&m>=0&&m<2**bits;
const contains=(a,b)=>(a&b)===b;
const width=n=>Number.isSafeInteger(n)&&n>0&&n<=limit;
const charge=(book,edges,tests=0)=>book?.debit({edges,tests});
export function freeRelation(bits){
  if(!width(bits))throw Error('Invalid language size');
  return {bits,available:2**bits-1,necessary:[]};
}
export function wellFormed(base,book){
  if(!base||Object.getPrototypeOf(base)!==Object.prototype||
     Object.keys(base).sort().join()!=='available,bits,necessary')return false;
  const {bits,available,necessary}=base;
  if(!width(bits)||!validMask(bits,available)||!Array.isArray(necessary)||
     necessary.length>maxClauses)return false;
  charge(book,3+necessary.length*(necessary.length+3));
  return necessary.every((x,i)=>Number.isSafeInteger(x)&&x>0&&x<=available&&
    contains(available,x)&&(!i||x>necessary[i-1])&&
    necessary.every((y,k)=>k>=i||!contains(x,y)));
}

// Agreement rules out every property on which the two situations
// differ. Disagreement requires at least one remaining separator.
// Keep only the minimal unsatisfied disjunctions. Never truncate a
// disjunction on overflow: that could turn ignorance into a proof.
function insert(rows,clause,book){
  charge(book,rows.length*2+3);
  if(clause===0)return 'incompatible';
  if(rows.some(item=>contains(clause,item)))return;
  for(let i=rows.length-1;i>=0;i--)if(contains(rows[i],clause))rows.splice(i,1);
  rows.push(clause);
}
function normalized(bits,available,clauses,book){
  const necessary=[];
  for(const clause of clauses){
    const reason=insert(necessary,clause&available,book);
    if(reason)return {reason};
  }
  if(necessary.length>maxClauses)return {reason:'overload'};
  charge(book,necessary.length*(1+Math.ceil(Math.log2(necessary.length+1))));
  necessary.sort((a,b)=>a-b);
  return {base:{bits,available,necessary}};
}
export function learnComparison(base,difference,same,book){
  const {bits,available,necessary}=base;
  if(!validMask(bits,difference)||typeof same!=='boolean')throw Error('Invalid observation');
  charge(book,necessary.length+3,1);
  if(same)return normalized(bits,available&~difference,necessary,book);
  return normalized(bits,available,necessary.concat(difference),book);
}
export function combineComparisons(a,b,book){
  if(a.bits!==b.bits)throw Error('Incompatible languages');
  charge(book,a.necessary.length+b.necessary.length+3);
  return normalized(a.bits,a.available&b.available,a.necessary.concat(b.necessary),book);
}

// If even the largest valid conjunction predicts equality all do.
// Conversely, the largest conjunction predicting equality omits
// exactly the available differences; it may miss a whole disjunction.
export function classifyEffect(base,difference,book){
  if(!validMask(base.bits,difference))throw Error('Invalid difference');
  charge(book,base.necessary.length+4,1);
  const distinction=base.available&difference;
  if(!distinction)return true;
  if(base.necessary.some(clause=>contains(distinction,clause)))return false;
  return null;
}
export function competing(base,difference,book){
  const same=classifyEffect(base,difference,book);
  return {same,equal:same===false?null:base.available&~difference,
    distinct:same===true?null:base.available};
}
export function definitive(base,book){
  charge(book,base.necessary.length*2+1);
  const fixed=base.necessary.reduce((s,k)=>k&(k-1)?s:(s|k),0);
  return fixed===base.available?fixed:null;
}
