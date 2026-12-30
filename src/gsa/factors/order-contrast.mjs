// A pair is scored in both orders. Only differences between the two
// questions can contribute. A training universe has at most one unit of
// evidence per comparison type, regardless of level count or trajectory.
export const layers=['history','now','possible','effect'];
export function assessOrders(examples){
  const weights=new Map();
  const decided=examples.filter(t=>t.required);
  const add=(k,v)=>weights.set(k,(weights.get(k)??0)+v);
  for(const {record,sign}of decided){
    if(![1,-1].includes(sign))throw Error('Unknown orientation');
    for(const group of layers)for(const [feature,v]of record.contrast[group]){
      if(![1,-1].includes(v)||/\d/.test(feature))throw Error('Non-role predictor');
      const w=sign*v/decided.length;
      add(group+'/'+feature,w);add(record.kind+'/'+group+'/'+feature,w);
    }
  }
  return weights;
}
export function fitOrders(worlds,stabilizer=.25){
  if(!Number.isFinite(stabilizer)||stabilizer<=0)throw Error('Unstable weight');
  const totals=new Map();
  for(const example of worlds)for(const [k,v]of example){
    const t=totals.get(k)??{sum:0,total:stabilizer};
    t.sum+=v;t.total+=Math.abs(v);totals.set(k,t);
  }
  return new Map([...totals].map(([k,t])=>[k,t.sum/t.total]));
}
export function orderScores(table,{kind,contrast}){
  const repeat=contrast.history.find(([k])=>k==='repeat')?.[1]??0;
  const scores={repeat,alternate:-repeat};
  const get=k=>table.get(k)??0;
  let sum=0;
  for(const group of layers){
    const terms=contrast[group];
    let s=0;
    for(const [k,v]of terms){
      const f=group+'/'+k;
      s+=(get(f)+get(kind+'/'+f))*v/2;
    }
    sum+=s/Math.max(1,terms.length);
    scores[group]=Math.abs(sum)<1e-10?0:sum;
  }
  return scores;
}
