// Two estimates of utility relative to other directions. Scores are
// expressed in bits. They carry no certificate of reaching a goal.
import {checkTree,predict} from './induction.mjs';
import {motionFields,tournament} from './motion-order.mjs';
import {predicates,menuTerms} from './branch-opportunities.mjs';
import {language,compile} from './priority-votes.mjs';

export const fields=[...motionFields,predicates.map(k=>'route.'+k)];
const words=language(fields);
export const weight=1/8;
export function estimates({tree,votes}){
  checkTree(tree,predicates);
  const ballot=compile(votes,words);
  return ({terms,options},explain=false)=>{
    const proofs=options.map(()=>[]);
    const relative=tournament(menuTerms(terms,options),ballot).map(n=>n*weight/options.length);
    const likelihood=options.map((t,j)=>{
      const p=predict(tree,t.mask,explain?proofs[j]:undefined,predicates);
      return Math.log2(Math.max(p,.001)/Math.max(1-p,.001));
    });
    const common=likelihood.map((n,j)=>(n+relative[j])/2);
    return {votes:relative,tree:likelihood,common,...explain&&{proofs}};
  };
}
