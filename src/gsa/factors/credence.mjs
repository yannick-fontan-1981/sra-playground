import {projectSequence} from './laws.mjs';
import {checkTree,predict,encode} from './induction.mjs';

// Vocabulary invariant to game, position, unit and renaming of symbols.
// A clause describes an explanation, never the value it predicts.
export const predicates=[
  'spatial','repeated','numeric','constant','period','substitution','return',
  'translation','acceleration','reflection','lagged','multiple','long','disputed',
  'matched','seen','frequent','cycled','stable','distinct','recent','changes',
  'many','equivalent','several'
];
export function validateSequence(tree){return checkTree(tree,predicates)}
export function assessment(values,proof,all,context){
  const zs=values.filter(v=>v!=null),classes=new Set(zs),last=zs.at(-1);
  const count=zs.filter(v=>v===proof.wanted).length;
  const support=all.filter(x=>x.wanted===proof.wanted);
  const changes=zs.slice(1).filter((v,i)=>v!==zs[i]).length;
  const mask=encode({
    spatial:context.spatial,repeated:context.repeated,numeric:context.numeric,
    [proof.rule]:true,lagged:proof.lag>1,multiple:proof.checks>1,long:proof.checks>=3,
    disputed:support.length!==all.length,matched:support.length>1,
    seen:count>0,frequent:count>1,cycled:zs[0]===last,stable:zs.at(-2)===last,
    distinct:classes.size===zs.length,recent:last===proof.wanted,changes:changes===zs.length-1,
    many:classes.size>2,equivalent:classes.size===2,
    several:zs.length>=5
  },predicates);
  return mask;
}
export function forecasts(values,gap,context={},tree){
  // Remove the outcome even when the caller supplies a complete series.
  const known=values.slice();
  known[gap]=undefined;
  const proofs=projectSequence(known,gap,context);
  return proofs.map(p=>{
    const mask=assessment(known,p,proofs,context);
    const confidence=predict(tree,mask,undefined,predicates);
    return {...p,mask,confidence};
  });
}
