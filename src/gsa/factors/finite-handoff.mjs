// No implicit conversion of an identifier into a price or a coordinate.
// A role and a compatible measurement convention are necessary but
// insufficient. Require a witness for the actual current value as well.
import {sameEncoding as same} from './collections.mjs';
import {derive} from './finite-relations.mjs';
export function convention(formula){
  let input='set',output='set';
  if(['balance','projection','phase'].includes(formula))input=output='quantity';
  if(['occupancy','exchange','update','visible'].includes(formula))input=output='tuple';
  if(['partition','path','cover','count'].includes(formula)){
    input={partition:'tuple',path:'tuple',count:'bag',cover:'bag'}[formula];
    output=formula==='partition'?'partition':'quantity';
  }
  return {input,output};
}
export function applyRule({contract,sample},receipt,now=0){
  const {from,to,formula}=contract;
  const {input,output}=convention(formula);
  if(!receipt||receipt.port!==from||receipt.format!==input||
    receipt.since>now||receipt.until<now||!same(sample.values,receipt.values))return;
  const values=derive(formula,receipt.values,sample.law);
  if(values!=null)return {port:to,format:output,values,since:now+1,until:now+1};
}
export function connect(a,b){
  const from=convention(a.contract.formula),to=convention(b.contract.formula);
  if(a.contract.to!==b.contract.from)return 'role';
  if(from.output!==to.input)return 'format';
  return 'candidate';
}
export function start(rule,now=0){
  const {contract,sample}=rule;
  return {port:contract.from,format:convention(contract.formula).input,values:sample.values,since:now,until:now};
}
export function license(contract,left,right){
  // A test of exchangeability requires crossing both sets of effects
  // with both potential carriers. Absence of evidence is not a refusal.
  const {formula}=contract;
  const matrix=[left,right].map(t=>[left,right].map(s=>derive(formula,t.values,s.law)));
  if(matrix.flat().some(v=>v==null))return {matrix};
  return {matrix,byCarrier:!same(matrix[0],matrix[1]),
    byLaw:matrix.some(([x,y])=>!same(x,y)),
    interchangeable:matrix[0].every((v,j)=>same(v,matrix[1][j]))};
}
