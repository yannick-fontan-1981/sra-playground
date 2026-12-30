// The same operator is assessed in both directions. Never assign
// arithmetic meaning to colour labels or rely on a privileged state.
const grid=f=>f.map(t=>Array.from(t));
export function partition(values){
  const classes=new Map();
  return values.map(x=>{
    if(!classes.has(x))classes.set(x,String.fromCharCode(97+classes.size));
    return classes.get(x);
  }).join('');
}
function blank(){
  return {active:0,later:0,prior:0,changedAfter:0,conflict:0,plain:0,guarded:0,exchange:0,
    untouched:0,remote:0,erased:0,redirected:0,invited:0,protected:0};
}
function count(r,x,a,b,ab){
  // A before B. How would B's isolated change act on A's output?
  const first=x!==a,second=x!==b;
  r.prior+=+first;r.active+=+second;r.later+=+(a!==ab);
  if(first&&second&&a!==b)r.conflict++;
  const plain=second?b:a;
  const guarded=second&&!first?b:a;
  const swap=second&&a===b?x:guarded;
  r.plain+=+(ab!==plain);r.guarded+=+(ab!==guarded);r.exchange+=+(ab!==swap);
  if(a!==ab&&second&&ab!==b)r.changedAfter++;
  if(!first&&b!==ab){
    r.untouched++;
    if(!second)r.remote++;
    else if(ab===x)r.erased++;
    else r.redirected++;
  }
  if(first&&!second&&a!==ab)r.invited++;
  if(first&&second&&a!==b&&a===ab)r.protected++;
}
export function interaction(x,a,b,ab,ba){
  const frames=[x,a,b,ab,ba].map(grid);
  const w=x[0].length,h=x.length;
  if(!w||!frames.every(f=>f.length===h&&f.every(row=>row.length===w)))return;
  const left=blank(),right=blank(),patterns={};
  let differ=0;
  for(let i=0;i<h;i++)for(let j=0;j<w;j++){
    const values=frames.map(f=>f[i][j]);
    const [start,one,two,end,other]=values;
    if(one===start&&two===start&&end===start&&other===start)continue;
    count(left,start,one,two,end);count(right,start,two,one,other);
    differ+=+(end!==other);
    const key=partition(values);patterns[key]=(patterns[key]??0)+1;
  }
  return {left,right,differ,patterns};
}
export const accurate=t=>!t.plain||!t.guarded||!t.exchange;
export const active=t=>!!t.active&&!!t.later;
export const stable=t=>!!t.active===!!t.later;
export function classify({left:a,right:b,differ}){
  const simple=accurate(a)&&accurate(b);
  return {different:differ>0,both:active(a)&&active(b),sameActivity:stable(a)&&stable(b),
    requiredChange:!accurate(a),reverseChange:!accurate(b),
    simple,beyond:!simple,bothBeyond:!accurate(a)&&!accurate(b),
    away:!!(a.untouched||b.untouched),newSite:!!(a.remote||b.remote),
    activeAndNew:active(a)&&active(b)&&!!(a.remote||b.remote),
    precedence:!a.plain&&!b.plain,guarded:!a.guarded&&!b.guarded,
    exchange:!a.exchange&&!b.exchange,overlap:!!a.conflict};
}
