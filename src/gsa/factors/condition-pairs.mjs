// Treat a pair of measured quantities as two possible inputs of
// one dependency. The individual judgements also remain candidates.
// Every operator comes from the existing binary intervention library.
import {mechanisms,response} from './variation-programs.mjs';
import {applies} from './cohorts.mjs';
import {specialize} from './plan-contrast.mjs';

export function subjectValue(subject,frame,k){
  if(typeof subject==='string')return frame?.[subject];
  const {roles,tests,bits}=subject;
  const [a,b]=roles.map((role,i)=>{
    const v=frame?.[role];
    if(Number.isSafeInteger(v)&&v>=0&&v<=k)return +applies(tests[i],v,k);
  });
  if(a==null||b==null)return;
  return response(bits,a,b);
}
// For a difference in state, complementing the output at both times
// gives precisely the same answer. Retain one canonical representative.
const binary=Object.keys(mechanisms).filter(op=>op[0]==='0');
export function couple(base,subjects,{tests=['some'],delays=[0,1],limit=512}={}){
  if(base.truncated)return base;
  const children=base.children.slice();
  const roles=[...new Set(subjects)].sort();
  for(const a of tests)for(const b of tests)for(const delay of delays){
    for(let i=0;i<roles.length;i++)for(let j=i+1;j<roles.length;j++){
      for(const bits of binary){
        if(children.length>=limit)return {...base,children,truncated:true};
        const subject=Object.freeze({roles:[roles[i],roles[j]],tests:[a,b],bits});
        children.push(specialize(base.parent,{subject,op:'some',delay,event:'state'}));
      }
    }
  }
  return {...base,children};
}
