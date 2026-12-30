// Revise the support of possible explanations after seeing one
// public effect. An unmeasurable prediction survives. No value from
// any unobserved alternative enters this computation.
const average=values=>values.length?values.reduce((a,b)=>a+b,0)/values.length:.5;
export function distinctBehaviors(rows){
  const classes=new Map();
  for(const r of rows)classes.set(r.map(v=>v==null?'?':v?'y':'n').join(''),r);
  return [...classes.values()];
}
export function reviseAlternatives(question,at,observation){
  if(!question||typeof observation!=='boolean')return;
  const i=question.group.findIndex(t=>t.at===at);
  if(i<0)return;
  const classes=distinctBehaviors(question.rows);
  const revised=classes.filter(t=>t[i]==null||t[i]===observation);
  if(!revised.length||classes.length===revised.length)return;
  const predictions=[];
  for(const [j,t]of question.group.entries()){
    if(i===j)continue;
    const value=z=>z[j]==null?.5:+z[j];
    const before=average(classes.map(value)),after=average(revised.map(value));
    const remaining=revised.filter(r=>r[j]!=null).length;
    predictions.push({at:t.at,index:t.index,path:t.claim.path,channel:t.channel,before,after,
      remaining,absent:revised.length-remaining,limited:(after+before)/2});
  }
  return {previous:classes.length,retained:revised.length,predictions};
}
