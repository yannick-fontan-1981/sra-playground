// Evaluate two possible readings of an untried change. Project the
// consequences for the *remaining* decisions without making a copy of
// the learner for each hypothesis. An unreachable reading has no vote.
const contains=(a,b)=>(a&b)===b;
export function projectDifference(base,test,accept,d,book){
  const {available,necessary}=base;
  const q=test&available,remaining=d&available;
  book.debit({tests:1,edges:7+2*necessary.length});
  if(accept){
    if(necessary.some(t=>contains(q,t)))return undefined;
    if(!(remaining&~q))return true;
    if(necessary.some(t=>contains(q|remaining,t)))return false;
    return null;
  }
  if(!q)return undefined;
  if(!remaining)return true;
  if(contains(remaining,q)||necessary.some(t=>contains(remaining,t)))return false;
  return null;
}
const pop=v=>{let n=0;while(v){n++;v&=v-1}return n};
function potential(views,test,response,target,book){
  let first;
  for(const view of views){
    const y=projectDifference(view,test,response,target,book);
    if(y===undefined)continue;
    if(y===null||first!==undefined&&y!==first)return null;
    first=y;
  }
  return first;
}
const better=(a,b)=>a.some((x,k)=>x>b[k]&&a.slice(0,k).every((v,i)=>v===b[i]));
// First prefer a measurement that will settle a useful distinction
// in either direction, then one that covers more potential cases.
// A broader change in the representation is a tie breaker only.
export function chooseContrast(options,scopes,ds,votes,book,opt={}){
  const active=votes.flatMap((v,j)=>v.holds===null?[j]:[]);
  let best,examined=0;
  if(!active.length||!options.length)return;
  book.debit({walks:1,edges:options.length+votes.length*2});
  for(const option of options){
    const spent=book.report().spent;
    // Preserve reception, the final decision and any pending test.
    if(spent.edges>205000||spent.tests>9000)break;
    const {d}=option;
    book.debit({search:1,edges:24,branches:2*scopes.length});
    examined++;
    let both=0,one=0,touched=0,uncertain=0;
    for(const j of active)for(const [i,{views}]of scopes.entries()){
      if(votes[j].parts[i]!==null)continue;
      const delta=ds[j];
      const a=potential(views,d,true,delta,book);
      const b=potential(views,d,false,delta,book);
      if(a===undefined||b===undefined)continue;
      uncertain++;
      if(a!==null&&b!==null)both++;
      if(a!==null||b!==null)one++;
      const common=views.reduce((v,t)=>v|t.available,0)&delta;
      touched+=pop(common&d);
    }
    if(!uncertain)continue;
    const score=opt.acquisition?[one,both,uncertain,-pop(d)]:[both,one,touched,uncertain,-pop(d)];
    if(!best||better(score,best.score))best={word:option.word,d,score};
    if(opt.first)break;
  }
  return best?{...best,examined}:undefined;
}
