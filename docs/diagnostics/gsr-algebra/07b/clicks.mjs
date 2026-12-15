import { readFileSync } from 'node:fs';
import { applyApplicability, learnApplicability } from '../../../../src/sic/algebra/applicability.ts';

const {limit}=JSON.parse(readFileSync(new URL('protocol.json',import.meta.url)));
export function clicks(development) {
  const lessons=[];
  let model;
  const score=()=>({right:0,wrong:0,abstain:0});
  const original=score(), selected=score();
  return {
    prepare(trace,revision,measures,predictions) {
      const source='PRSM/'+trace+'/'+revision;
      const facts=Object.fromEntries(Object.entries(measures).filter(([,v])=>typeof v==='boolean'));
      const values={};
      for(const [name,{fit,value}] of Object.entries(predictions)) {
        if(fit.status==='complete')facts[name+'Conflict']=fit.models.length===0;
        if(value.outcome!==undefined)values[name]=value.outcome;
      }
      const options=[{source,facts,values}];
      if(development.includes(trace)) {
        if(model)throw Error('Training after freeze');
        return outcome=>lessons.push({source,options,outcome});
      }
      model??=learnApplicability(lessons,limit);
      if(model.status!=='complete')throw Error(model.reason);
      const predicted=applyApplicability(model,options)?.value;
      return outcome=>{
        const label=v=>v===undefined?'abstain':v===outcome?'right':'wrong';
        original[label(values.local)]++;
        selected[label(predicted)]++;
      };
    },
    report(){console.log(JSON.stringify({code:'PRSM',lessons:lessons.length,model,original,selected}));},
  };
}
