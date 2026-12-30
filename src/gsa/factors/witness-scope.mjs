// Predict when a previous precedence might apply, independently of the
// drawing order. Only a witness verified by the unchanged reader can
// teach the next prediction. A contradiction must remain in the record.
import {anticipate,boundaries} from './scoped-forecast.mjs';

export const fields='asked predicted right wrong unobserved learned refined conditional recalled unforeseen aliases suspended alternatives';
export const scopeCounts=()=>Object.fromEntries(fields.split(' ').map(t=>[t,0]));
const encode=(a,b)=>JSON.stringify([a,b]);
export function extent(portion,all,numbers){
  if(!Number.isInteger(portion)||portion<=0||!Number.isInteger(all)||portion>all||
    !numbers.includes(portion)||numbers.some(t=>!Number.isInteger(t)||t<=0||t>all))throw Error('Invalid shares');
  return {shares:portion,remaining:all-portion,fraction:portion/all,total:all,
    contestants:numbers.length,majority:Math.sign(2*portion-all),exclusive:portion===all,
    largest:numbers.every(t=>t<=portion),smallest:numbers.every(t=>t>=portion)};
}
export function scopes(plan){
  if(plan.mode!=='infer')throw Error('A fixed order is not an observation');
  const size=new Map(plan.roles.map(t=>[t,0]));
  const contacts=new Map(plan.roles.map(t=>[t,new Map()]));
  for(const {claims}of plan.queries)for(const {role:x}of claims){
    size.set(x,size.get(x)+1);
    const counts=contacts.get(x);
    for(const {role:y}of claims)if(x!==y)counts.set(y,1+(counts.get(y)??0));
  }
  const result=[];
  for(const [a,counts]of contacts)for(const [b,n]of counts){
    if(JSON.stringify(a)>JSON.stringify(b))continue;
    const total=Math.min(size.get(a),size.get(b));
    // Ties pool the neighbourhoods. The joint contact is counted once.
    const equal=size.get(a)===size.get(b);
    const participants=equal?[a,b]:[size.get(a)===total?a:b];
    const others=participants.flatMap(role=>[...contacts.get(role)]
      .flatMap(([key,number])=>key===a||key===b?[]:[number]));
    result.push({a,b,key:encode(a,b),features:extent(n,total,[n,...others])});
  }
  return result;
}
const matching=(past,input)=>Object.keys(input).every(k=>input[k]===past[k]);
const seen=(past,features)=>past.find(t=>matching(t.features,features));
const changes=past=>past.some(t=>t.answer!==past[0].answer);

export class ScopeMemory{
  constructor(stats=scopeCounts(),policy='learn'){
    if(!['learn','require','recall','empty'].includes(policy))throw Error('Unknown scope policy');
    this.history=new Map();this.stats=stats;this.policy=policy;
  }
  forecast(plan){
    return scopes(plan).map(f=>{
      const features=this.policy==='empty'?{}:f.features;
      const history=this.history.get(f.key)??[];
      const exact=seen(history,features),disputed=changes(history);
      const prediction=anticipate(history,features);
      const choice=this.policy==='recall'?exact?.answer:prediction.answer;
      return {...f,features,disputed,exact:!!exact,rules:prediction.rules.length,
        ...(choice!==undefined&&{expected:choice})};
    });
  }
  observe(pending,verified){
    if(verified.status!=='compatible')throw Error('Precedence must be measured');
    const s=this.stats,answers=new Set(verified.next.edges.map(([a,b])=>encode(a,b)));
    const staged=new Map();
    let ok=true;
    for(const f of pending){
      s.asked++;
      const answer=answers.has(f.key),other=answers.has(encode(f.b,f.a));
      if(answer&&other)throw Error('Contradictory precedence');
      if(f.expected!==undefined)s.predicted++;
      if(!answer&&!other){s.unobserved++;continue}
      if(f.expected!==undefined){
        s[answer===f.expected?'right':'wrong']++;
        if(f.disputed)s.conditional++;
        if(f.exact)s.recalled++;
        else if(f.disputed)s.unforeseen++;
      }
      const previous=this.history.get(f.key)??[];
      const history=previous.concat({features:f.features,answer});
      if(f.disputed&&this.policy!=='learn'&&f.expected===undefined)ok=false;
      if(!f.exact||answer!==f.expected){
        if(changes(history)){
          const next=boundaries(history);
          if(next.status!=='conditional'){
            if(next.status==='alias')s.aliases++;
            ok=false;
          }else{
            if(!f.disputed)s.learned++;
            else s.refined++;
            s.alternatives+=next.rules.length;
          }
        }
        staged.set(f.key,history);
      }
    }
    if(!ok){s.suspended++;return false}
    for(const [k,v]of staged)this.history.set(k,v);
    return true;
  }
}
