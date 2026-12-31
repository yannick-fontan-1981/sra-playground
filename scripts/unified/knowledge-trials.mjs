import {pathToFileURL} from 'node:url';
import {read,save} from './harness.mjs';
import {cohort} from './coupling-comparison.mjs';
import {compare,validate} from './knowledge-courses.mjs';
import {LawTrials,reconsiderLaw} from '../../src/gsa/factors/contrast-history.mjs';

export const conditions=['observe','earlier','credible','optimistic'];
export function prepare(base,mode){
  const history=new LawTrials(),measurements=[],epochs=[];
  let epoch=0;
  return {
    observe(reader){
      return {
        consider(input){
          const t=reader.consider(input);
          if(history.member!==base.model)epoch++;
          history.begin(base.model);
          return t;
        },
        commit(input){
          const proof=reader.commit(input);
          epochs.push(epoch);
          history.expect(base.model,base.pending?.forecast);
          return proof;
        },
        receive(input){
          const answer=reader.receive(input);
          measurements.push(history.receive(base.model,input.credit));
          if(history.roles.some((r,i)=>r.rules!==base.model?.candidates[i]))epoch++;
          return answer;
        },
        boundary(event){history.reset();return reader.boundary(event)}
      };
    },
    consult:input=>reconsiderLaw(input,base,history,mode),
    // Examiner only. A future measurement cannot justify a prior decision.
    receipts(at,decisions){
      const {actor,law}=decisions[at-1].before.comparison;
      if(law==null)return;
      for(let i=at-1;i<decisions.length;i++){
        if(decisions[i].credit||epochs[i]!==epochs[at-1])break;
        const r=measurements[i];
        if(r?.actor===actor)return {at:i+1,supported:r.matched.includes(law)};
      }
    }
  };
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [dest,root,...rest]=process.argv.slice(2);
  const archive=root==='merge'&&read('docs/unified/evidence/U632a-courses.json.gz');
  const output=archive?validate(rest.map(read),{...archive,records:archive.identities},conditions):
    await compare(root,rest.length?rest:cohort,{conditions,prepare});
  if(output.total){
    output.checked-=output.identities.reduce((a,q)=>a+q.steps,0);
    delete output.identities;
    output.scope='Ten disclosed departures, four arbitration policies. U632a identities rechecked from archive only.';
    console.log(output.total,output.checked);
  }
  save(dest,output);
}
