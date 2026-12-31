// AC/v1. Each effect denotes a typed value, local to one reading and transition.
// Only the adapter can supply leaves. No episode instances belong here.
export const vocabulary = Object.freeze({
  reading:'Inventory', command:'PublicCommand', scene:'Scene', menu:'ActionIds',
  observe:'Permission', predict:'Permission', disjoint:'Boolean', measured:'Boolean',
  contact:'ActiveControl', bindings:'RelationSet', outcomes:'ConditionalVectors',
  check:'PendingMeasurement'
});

// Closed operator signatures. Optional guards may restrict, never enlarge, access.
const signatures = {
  locate:['world','contact',['reading','command','scene','menu']],
  match:['reasoning','bindings',['reading','contact']],
  project:['reasoning','outcomes',['bindings','contact']],
  monitor:['mobilization','check',['outcomes']]
};
export const forms = [
  {id:'control.use',version:1,family:'world',question:'Which active control contains the fixed point?',
    roles:['reading','command','scene','menu'],guards:['observe'],effect:'contact',operator:'locate',
    scope:'transition',verify:'one control disappears'},
  {id:'roles.recover',version:1,family:'reasoning',question:'Which bindings explain the samples?',
    roles:['reading','contact'],guards:['disjoint'],effect:'bindings',operator:'match',
    scope:'transition',verify:'retain supported edges under a single binding'},
  {id:'roles.project',version:1,family:'reasoning',question:'Which vectors can follow this command?',
    roles:['bindings','contact'],guards:['predict'],effect:'outcomes',operator:'project',
    scope:'transition',verify:'check all coordinates together'},
  {id:'observe.peer',version:1,family:'mobilization',question:'Can the fixed gesture test a reading?',
    roles:['outcomes'],guards:['observe','predict'],effect:'check',operator:'monitor',
    scope:'transition',verify:'compare only on a measurable return'}
];

for(const r of forms){
  Object.freeze(r.guards);Object.freeze(r.roles);Object.freeze(r);
}
Object.freeze(forms);

// The same four lookups also serve grounded questions with episode-local roles.
export function indexForms(validated){
  const indexes={effect:new Map(),condition:new Map(),question:new Map(),family:new Map()};
  const add=(map,key,item)=>map.set(key,[...(map.get(key)??[]),item]);
  for(const r of validated){
    for(const k of ['effect','question','family'])add(indexes[k],r[k],r);
    for(const k of [...r.roles,...r.guards])add(indexes.condition,k,r);
  }
  return (axis,key)=>Object.hasOwn(indexes,axis)?[...(indexes[axis].get(key)??[])]:[];
}

export function compile(source=forms){
  const ids=new Set();
  const validated=structuredClone(source);
  for(const r of validated){
    const sig=Object.hasOwn(signatures,r.operator)&&signatures[r.operator];
    if(!r||Object.keys(r).sort().join()!=='effect,family,guards,id,operator,question,roles,scope,verify,version'||
      !sig||r.version!==1||r.scope!=='transition'||ids.has(r.id)||
      ![r.id,r.question,r.verify,r.operator].every(x=>typeof x==='string'&&x.trim())||
      r.family!==sig[0]||r.effect!==sig[1]||JSON.stringify(r.roles)!==JSON.stringify(sig[2])||
      !Array.isArray(r.guards)||new Set(r.guards).size!==r.guards.length||
      !r.guards.every(k=>typeof k==='string'&&['Boolean','Permission'].includes(vocabulary[k]))||
      !forms.find(x=>x.operator===r.operator).guards.every(k=>r.guards.includes(k)))
      throw Error('Invalid AC/v1 declaration');
    ids.add(r.id);
    Object.freeze(r.roles);Object.freeze(r.guards);Object.freeze(r);
  }
  const find=indexForms(validated);
  function query(goal,facts,operators){
    const memo=new Map(),proof=[];
    function solve(key){
      if(memo.has(key))return memo.get(key);
      if(!Object.hasOwn(vocabulary,key))throw Error('Unknown effect');
      if(!Object.values(signatures).some(s=>s[1]===key))
        return facts[key]==null?{status:'missing',reason:key}:{status:'found',value:facts[key]};
      let answer={status:'missing',reason:'no producer: '+key};
      for(const r of find('effect',key)){
        const guard=r.guards.find(k=>facts[k]!==true);
        if(guard)answer={status:facts[guard]===false?'incompatible':'missing',reason:guard};
        else {
          const args=[];
          for(const role of r.roles){
            answer=solve(role);
            if(answer.status!=='found')break;
            args.push(answer.value);
          }
          if(args.length===r.roles.length)answer=operators[r.operator](...args);
        }
        proof.push({id:r.id,status:answer.status,reason:answer.reason});
        if(['found','budget'].includes(answer.status))break;
      }
      memo.set(key,answer);
      return answer;
    }
    return {...solve(goal),proof};
  }
  return {find,query,size:ids.size};
}
