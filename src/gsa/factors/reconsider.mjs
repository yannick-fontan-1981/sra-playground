// A successful intervention changes the question. Re-examine a
// pending prerequisite from the verified state, retaining the objective.
// Search and accounting are supplied by the calling reasoning process.
export function reconsider({price,changes,uncertain,remaining,allowance,strict=false},rival){
  const reserve=uncertain&&!strict?changes:0;
  const horizon=Math.min(price+reserve,remaining);
  const proof={price,changes,reserve,horizon,allowance,replace:false};
  if(!changes||allowance<=0||horizon<1)return {proof:{...proof,reason:'skip'}};
  const {steps,expanded,cut}=rival(horizon,allowance);
  if(!Number.isSafeInteger(expanded)||expanded<0||expanded>allowance)throw Error('Invalid review cost');
  Object.assign(proof,{expanded,cut,alternative:steps?.length});
  if(cut||!steps?.length||steps.length>horizon){
    proof.reason=cut?'budget':'no-cheaper-means';
    return {proof};
  }
  return {proof:{...proof,replace:true,reason:steps.length>price?'reserve':'sufficient'},steps};
}
