// Revise a condition of one inherited effect at a time. The learner sees
// only the publicly resolved questions. Columns are quotiented by their
// answers on the past AND the current alternatives before composition.
const ones=x=>{
  x=x-((x>>>1)&0x55555555);x=(x&0x33333333)+((x>>>2)&0x33333333);
  return (((x+(x>>>4))&0x0f0f0f0f)*0x01010101)>>>24;
};
const bits=n=>(1<<n)-1;
export const guardCounts=()=>Object.fromEntries(('compared columns original atomic joint programs distinct current '+
  'grounded enough conflicting adapted corrections alternatives uncertain agreed changed').split(' ').map(k=>[k,0]));
function predicates(rows,fields,past,m,compose){
  const group=new Map();
  for(const [field,names]of Object.entries(fields)){
    let known=0;
    rows.forEach((r,i)=>{if(r[field]!=null)known|=1<<i});
    if(!known)continue;
    for(let j=0;j<names.length;j++){
      let yes=0;
      rows.forEach((r,i)=>{if(r[field]&(1<<j))yes|=1<<i});
      m.columns++;
      const no=known^yes;
      // A condition never contrasted in this experience cannot
      // justify an exception, even if it differs on the queries.
      if(!(yes&past)||!(no&past))continue;
      for(const mask of [yes,no]){
        if(!group.has(mask))group.set(mask,{mask,terms:[{field,test:names[j],value:mask===yes}]});
      }
    }
  }
  const atoms=[...group.values()];m.atomic+=atoms.length;
  if(compose)for(let i=0;i<atoms.length;i++)for(let j=i+1;j<atoms.length;j++){
    const a=atoms[i],b=atoms[j],mask=a.mask&b.mask;
    if(ones(mask&past)<2||group.has(mask))continue;
    group.set(mask,{mask,terms:[a.terms[0],b.terms[0]]});m.joint++;
  }
  return [...group.values()];
}
export function applyGuard(rule,row,initial){
  if(!rule||!rule.terms.every(t=>row[t.field]!=null&&!!(row[t.field]&(1<<t.index))===t.value))return initial;
  if(rule.op==='reverse')return !initial;
  return rule.op==='enable';
}
// A single parent contains a ranking for each case. Positive and negative
// experiences each contribute half of the error, with a charge for each
// extra condition. Equal behaviours receive one vote regardless of syntax.
export function revise({history,queries,fields,read,parents,compose=true,counts:m=guardCounts()}){
  const records=history.filter(r=>typeof read(r)==='boolean');
  const n=records.length,length=n+queries.length;
  if(!queries.length||length>30)throw Error('A bounded decision window is required');
  const all=bits(length),past=bits(n),space=all^past;
  const rows=[...records,...queries];
  let yes=0;
  records.forEach((r,i)=>{if(read(r))yes|=1<<i});
  const no=past^yes,pos=ones(yes),neg=ones(no);
  const distinct=new Map();
  const good=pos>=2&&neg>=2;
  const options=good?predicates(rows,fields,past,m,compose):[];
  const inputs=Object.entries(parents).map(([name,evaluate])=>{
    const scores=rows.map(evaluate);
    let mask=0;
    scores.forEach((z,i)=>{if(z>.5)mask|=1<<i});
    return {name,mask,scores:scores.slice(n)};
  });
  if(!inputs.length)throw Error('Missing parent');
  m.compared++;m.enough+=Number(good);m.original+=inputs.length;
  const cost=mask=>ones(mask&no)*pos+ones((past^mask)&yes)*neg;
  let minimum=Infinity;
  const consider=(p,mask,fee,g,op)=>{
    m.programs++;
    const loss=cost(mask)+fee;
    if(loss>minimum)return;
    if(loss<minimum){minimum=loss;distinct.clear()}
    const existing=distinct.get(mask);
    // Prefer a shorter derivation for the same answer.
    if(existing&&existing.fee<=fee)return;
    distinct.set(mask,{parent:p.name,mask,fee,g,op});
  };
  const programs=new Set(),possibilities=new Set();
  const remember=mask=>{programs.add(mask);possibilities.add(mask&space)};
  for(const p of inputs){consider(p,p.mask,0);remember(p.mask)}
  const original=minimum;
  if(good&&original>0)for(const p of inputs)for(const g of options){
    const positive=p.mask&g.mask,negative=(all^p.mask)&g.mask;
    // Require two independent corrected readings, not a repeated visit.
    const gained=ones(positive&no),missed=ones(negative&yes);
    const charge=Math.max(pos,neg)*g.terms.length;
    if(gained>=2){const mask=p.mask^positive;remember(mask);consider(p,mask,charge,g,'suppress')}
    if(missed>=2){const mask=p.mask|negative;remember(mask);consider(p,mask,charge,g,'enable')}
    if(gained&&missed){const mask=p.mask^g.mask;remember(mask);consider(p,mask,charge,g,'reverse')}
  }
  m.distinct+=programs.size;m.current+=possibilities.size;
  m.grounded+=+!!options.length;
  const resolutions=new Map();
  for(const t of distinct.values()){
    const prediction=(t.mask&space)>>>n;
    const other=resolutions.get(prediction);
    if(other&&other.fee<=t.fee)continue;
    const terms=t.g?.terms.map(r=>({...r,index:fields[r.field].indexOf(r.test)}));
    const changes=ones(past&(t.mask^inputs.find(v=>v.name===t.parent).mask));
    resolutions.set(prediction,{parent:t.parent,prediction,changes,fee:t.fee,
      ...terms&&{rule:{op:t.op,terms}}});
  }
  const summaries=[...resolutions.values()];
  const adapted=original>minimum;
  m.alternatives+=summaries.length;m.conflicting+=+(summaries.length>1);
  m.adapted+=+adapted;m.corrections+=adapted?original-minimum:0;
  const forecast=queries.map((_,j)=>{
    const raw=[...new Set(inputs.map(q=>q.scores[j]))];
    const fixed=raw.reduce((a,b)=>a+b,0)/raw.length;
    const votes=summaries.map(t=>!!(t.prediction&(1<<j)));
    const split=votes.includes(true)&&votes.includes(false);
    // If evidence does not improve on a parent, or variants still
    // disagree, keep the prior ranking for decision purposes.
    m.uncertain+=+split;m.agreed+=+!split;
    const strength=adapted?Math.min(.45,(original-minimum)/(2*pos*neg)):0;
    const revised=split||!adapted?fixed:fixed+(votes[0]?1-fixed:-fixed)*strength;
    m.changed+=+(revised!==fixed);
    return {fixed,revised,split};
  });
  return {forecast,summaries,adapted,original,minimum,pos,neg,counts:m};
}
