// Plans for producing several effects with a reusable service. A feature
// is a true/false premise. An operation may restore features, consume
// them, or discharge one unit of the outstanding obligation. Compiling
// a small reverse graph leaves ALL shortest next operations available.
// No coordinates, action identities, owners or priority are supplied.
export function repetition(features,operations,units,ledger){
  if(!Number.isSafeInteger(units)||units<1||units>8||features.length>6||
    !operations.length||operations.length>12)return;
  const bits=new Map(features.map((id,i)=>[id,1<<i]));
  if(bits.size!==features.length)throw Error('non-unique premise');
  const encode=list=>list.reduce((value,name)=>{
    if(!bits.has(name))throw Error('unbound feature');
    return value|bits.get(name);
  },0);
  const ops=operations.map(({need=[],gain=[],lose=[],delivers})=>({
    need:encode(need),gain:encode(gain),lose:encode(lose),units:delivers?1:0
  }));
  const size=1<<features.length,total=size*(units+1);
  if(!ledger.open())return;
  const before=Array.from({length:total},()=>[]);
  const distances=new Int16Array(total).fill(-1);
  const choices=Array.from({length:total},()=>[]);
  const queue=[];
  for(let i=0;i<size;i++){distances[i]=0;queue.push(i)}
  for(let debt=1;debt<=units;debt++)for(let mask=0;mask<size;mask++){
    if(!ledger.expand()||!ledger.pay(ops.length))return;
    const source=debt*size+mask;
    for(const [id,op]of ops.entries()){
      if((mask&op.need)!==op.need)continue;
      const to=(debt-op.units)*size+((mask&~op.lose)|op.gain);
      if(to!==source)before[to].push([source,id]);
    }
  }
  let links=0;
  for(const to of queue){
    if(!ledger.pay(before[to].length))return;
    links+=before[to].length;
    const depth=distances[to]+1;
    for(const [from,id]of before[to]){
      if(distances[from]===-1){distances[from]=depth;queue.push(from)}
      if(distances[from]===depth)choices[from].push(id);
    }
  }
  const addresses=choices.map((entry,i)=>Object.freeze({depth:distances[i],
    available:Object.freeze(entry.map(j=>operations[j].name))}));
  return {size:total,links,query(debt,present){
    if(!Number.isSafeInteger(debt)||debt<0||debt>units)return;
    return addresses[size*debt+encode(present)];
  }};
}