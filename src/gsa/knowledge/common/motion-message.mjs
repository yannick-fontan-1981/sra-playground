// Same-universe motion evidence. There is no command, position, route,
// destination, ranking or absolute time in the channel to the recipient.
// Offsets are in the moving actor's frame (one unit of its displacement).
const tonal=n=>Number.isSafeInteger(n)&&n>=0&&n<256;
const radius=n=>n===null||Number.isSafeInteger(n)&&n>=1&&n<=64;
const reject=()=>{throw Error('Invalid participant correspondence')};
function shape(t,keys){
  if(!t||Object.getPrototypeOf(t)!==Object.prototype||
    Object.keys(t).sort().join(' ')!==keys)reject();
}
const array=(t,n)=>Array.isArray(t)&&t.length<=n&&Object.keys(t).length===t.length&&
  Object.keys(t).every((k,i)=>k===String(i));

export function acceptMotion(t){
  shape(t,'effects population');
  const {population,effects}=t;
  if(!array(population,8)||!array(effects,population.length)||
    !population.every((p,i)=>tonal(p)&&(!i||p>population[i-1])))reject();
  let previous=-1;
  const values=effects.map(row=>{
    shape(row,'area chain final initial range sign');
    const {area,chain,final,initial,range,sign}=row;
    if(!population.includes(sign)||sign<=previous||![-1,1].includes(initial)||
      !(final===0||final===initial+1)||!radius(area)||!radius(range)||
      ![true,false,null].includes(chain))reject();
    const exchange=initial===1&&final===0;
    if(exchange&&(area!==null||chain!==null)||!exchange&&range!==null||
      area!==null&&(initial!==1||chain!==null))reject();
    previous=sign;
    return Object.freeze({sign,initial,final,range,area,chain});
  });
  if(!values.length&&population.length)reject();
  return Object.freeze({population:Object.freeze(population.slice()),effects:Object.freeze(values)});
}
const empty=()=>acceptMotion({population:[],effects:[]});

// Only publish a correspondence that has already met all the local
// applicability tests. A stale claim, partial perception or an update
// following an unobserved command cannot create a transferable law.
export function availableMotion(current,applied,minimum=1){
  if(!current?.report||current.m.version!==0||!applied?.length)return empty();
  const {tones}=current.m.g;
  if(!tones.length||tones.length>8||new Set(tones).size!==tones.length||!tones.every(tonal))return empty();
  const effects=[];
  for(const t of applied){
    if(!t.applied||t.support<minimum||!Number.isSafeInteger(t.support))continue;
    const local=current.report.laws[t.actor];
    if(local?.length!==1)continue;
    const rule=local[0];
    if(!rule.axial||rule.from?.[1]!==0||rule.to?.[1]!==0)continue;
    if(!current.precedents?.some(r=>r.actor===t.actor&&r.sign===tones[t.actor]&&r.source===t.source&&
        r.id===t.law&&r.support===t.support))continue;
    const sorted=JSON.stringify(rule,Object.keys(rule).sort());
    if(sorted!==t.law)continue;
    const {range=null,area=null,chain=null}=rule;
    effects.push({sign:tones[t.actor],initial:rule.from[0],final:rule.to[0],range,area,chain});
  }
  if(!effects.length)return empty();
  return acceptMotion({population:tones.toSorted((a,b)=>a-b),effects:effects.sort((a,b)=>a.sign-b.sign)});
}

// No historical plan is consulted. Bind to the local interpretation
// only when it has identified the same population without ambiguity.
export function bindMotion(message,signs,established){
  const {effects,population}=acceptMotion(message);
  if(!effects.length||signs.length!==population.length||
    signs.toSorted((a,b)=>a-b).some((p,i)=>p!==population[i]))return [];
  return effects.flatMap(({sign,initial,final,range,area,chain})=>
    established.has(sign)?[]:[{sign,rule:{from:[initial,0],to:[final,0],
      translation:final===initial+1,permute:final!==initial+1,axial:true,
      ...area!==null&&{area},...range!==null&&{range},...chain!==null&&{chain}}}]);
}