// Synthetic domain C, entirely separate from native play. The reader
// never receives these constructors, counts, pairings or answers.
const intervals=[
  [[1,3],[1,3],[1,3]],
  [[1,1],[2,2],[3,3]],
  [[1,2],[2,3],[3,3]]
];
export function episode(mask,time=0,permuted=false){
  const window=intervals[time];
  const names=permuted?['teal','ochre','maroon']:['x','y','z'];
  const roles=window.map(([from,until],i)=>({id:permuted?5-i:i,subject:'effect'+(permuted?11-i:i),
    beneficiary:'other'+(permuted?i+1:i),links:{site:permuted?3-i:i},
    requires:[['enables']],from,until}));
  const stock=names.map(id=>({id}));
  const facts=roles.flatMap((q,i)=>stock.map((m,j)=>({
    predicate:'enables',args:{subject:q.subject,role:q.id,beneficiary:q.beneficiary,
      resource:m.id,site:q.links.site},
    positive:!!(mask&(1<<(3*i+j))),scope:1,origin:'s'+(3*i+j),visibility:'visible',
    seen:0,from:0,until:3,recheck:1,kind:'observed'
  })));
  if(permuted){
    stock.unshift(stock.pop());roles.reverse();facts.reverse();
  }
  return {complete:true,roles,stock,facts,scope:1,now:1};
}

// Independent examiner: 27 assignments and direct pairwise collisions.
// It has no access to the atlas, the projected matching, or its status.
export function exhaustive(mask,time){
  const slots=intervals[time];
  for(let id=0;id<27;id++){
    const chosen=[id%3,Math.floor(id/3)%3,Math.floor(id/9)];
    if(chosen.some((j,i)=>!(mask&(1<<(i*3+j)))))continue;
    const busy=new Set();
    let ok=true;
    for(let i=0;i<3;i++)for(let t=slots[i][0];t<=slots[i][1];t++){
      const key=t*3+chosen[i];
      if(busy.has(key))ok=false;
      busy.add(key);
    }
    if(ok)return true;
  }
  return false;
}
const verdict=v=>v?'compatible':'insufficient';
const measure=(x,i,version)=>{
  const f=x.facts[i];
  switch(version){
    case 'missing':x.facts.splice(i,1);break;
    case 'covered':f.visibility='occluded';break;
    case 'future':f.seen=2;f.recheck=2;break;
    case 'expired':f.recheck=0;break;
    case 'unrelated':f.scope=2;break;
    case 'hint':f.kind='hint';break;
    case 'counterfactual':f.kind='projection';f.model='prior';break;
    case 'dispute':x.facts.push({...f,positive:!f.positive,origin:'new'});break;
    case 'different':f.args.beneficiary='elsewhere';break;
    case 'restored':break;
    default:throw Error('Invalid perturbation');
  }
  return x;
};
const countOnly=(m,i)=>[0,1,2].some(k=>!!(m&(1<<(3*i+k))));
export function fieldCases(){
  const episodes=[];
  for(const time of [0,1,2])for(let mask=0;mask<512;mask++){
    const expected=verdict(exhaustive(mask,time));
    const present=[0,1,2].every(i=>countOnly(mask,i));
    episodes.push({time,mask,expected,present,
      frame:episode(mask,time),renamed:episode(mask,time,true)});
  }
  return episodes;
}
export function possibleCases(){
  const episodes=[];
  for(const time of [0,1,2])for(let mask=0;mask<512;mask++)for(let i=0;i<9;i++){
    const bit=1<<i;
    if(mask&bit)continue;
    // Keep both decidable and genuinely incomplete cases.
    const expected=exhaustive(mask,time)?'compatible':exhaustive(mask|bit,time)?'incomplete':'insufficient';
    episodes.push({time,mask,i,expected,frame:measure(episode(mask,time),i,'covered')});
  }
  return episodes;
}
const diagonal=1+16+256;
export function signs(){
  return ['missing','covered','future','expired','unrelated','hint','counterfactual',
    'dispute','different','restored'].map(version=>({version,
      expected:version==='dispute'?'contested':version==='restored'?'compatible':
        version==='expired'?'expired':'incomplete',
      frame:measure(episode(diagonal),4,version)}));
}
export function proofs(){
  // Distinct citations may just be presentations of the same witness.
  const reports=[];
  for(const time of [0,1,2])for(const oneUse of [false,true])for(const independent of [false,true]){
    const frame=episode(diagonal,time);
    frame.independent=true;
    for(const [i,r]of frame.stock.entries()){
      r.origin=independent?i:Math.min(1,i);
      r.consumed=oneUse;
    }
    reports.push({time,oneUse,independent,frame,
      expected:verdict(independent||(!oneUse&&time===1))});
  }
  return reports;
}
