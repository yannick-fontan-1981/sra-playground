import {range} from './law-program.mjs';

// Normalize only the order of the members and the number of free supports.
// The same decomposition can be bound to new physical shafts.
export function arrangement(n,p,memo){
  if(n<1||p<2||n>1&&p<3)return;
  const key=n+'/'+p;
  if(memo.has(key))return memo.get(key);
  let best;
  if(n===1)best={key,moves:[[0,1]],cut:0,uses:[]};
  else for(let k=1;k<n;k++){
    const middle=arrangement(n-k,p-1,memo);
    if(!middle)continue;
    const cover=arrangement(k,p,memo);
    if(best&&best.moves.length<=2*cover.moves.length+middle.moves.length)continue;
    const others=range(p).slice(3);
    const bind=(plan,roles)=>plan.moves.map(([a,b])=>[roles[a],roles[b]]);
    best={key,cut:k,uses:[cover.key,middle.key],moves:bind(cover,[0,2,1,...others])
      .concat(bind(middle,[0,1,...others]),bind(cover,[2,1,0,...others]))};
  }
  if(best)memo.set(key,best);
  return best;
}
export const stamp=s=>s.stacks.map(t=>t.join()).join('/')+'@'+s.held+'@'+s.spent;
export const tops=s=>s.stacks.map(t=>t.at(-1)??null);
export function transaction(m,s,i){
  if(i<0)return {kind:'restart',s:m.initial,won:false};
  const a=s.held,b=s.stacks[i],top=b.at(-1);
  if(a<0&&top!=null)return {kind:'select',s:{...s,held:i},won:false};
  if(a===i)return {kind:'cancel',s:{...s,held:-1},won:false};
  if(a<0||s.stacks[a].at(-1)>=(top??Infinity))return {kind:'refuse',s,won:false};
  const stacks=s.stacks.map(t=>t.slice());
  stacks[i].push(stacks[a].pop());
  const won=stacks[m.target].length===m.sizes.length;
  const count=s.spent+1;
  if(!won&&count>m.meter.w)return {kind:'overflow',s:m.initial,won};
  return {kind:'place',s:{stacks,held:-1,spent:Math.min(count,m.meter.w)},won};
}
export function supportingRole(m,s){
  const d=s.stacks[m.target];
  let k=0;
  while(k<d.length&&m.sizes[k]===d[k])k++;
  const next=m.sizes[k];
  const i=s.stacks.findIndex(t=>t.includes(next));
  return {secured:k,required:next??null,from:i,
    above:i>=0?s.stacks[i].slice(s.stacks[i].indexOf(next)+1):[],blocking:d.slice(k)};
}
// The finite graph also handles incomplete or rearranged towers. It is
// independent of the recursive argument and can disprove an inefficient cut.
export function shortest(m,start,max){
  const key=a=>a.map(t=>t.join()).join('/');
  // Work backwards from the demanded tower. Every legal transfer
  // between ordered stacks has a legal inverse immediately afterward.
  const end=start.map((_,i)=>i===m.target?m.sizes:[]);
  const queue=[{stacks:end,path:[]}],seen=new Set([key(end)]),wanted=key(start);
  for(let j=0;j<queue.length&&j<30000;j++){
    const {stacks,path}=queue[j];
    if(key(stacks)===wanted)return path;
    if(path.length>=max)continue;
    for(let a=0;a<stacks.length;a++){
      const v=stacks[a].at(-1);
      if(v==null)continue;
      for(let b=0;b<stacks.length;b++){
        if(a===b||v>=(stacks[b].at(-1)??Infinity))continue;
        const z=stacks.map(t=>t.slice());
        z[b].push(z[a].pop());
        const k=key(z);
        if(seen.has(k))continue;
        seen.add(k);
        queue.push({stacks:z,path:[[b,a],...path]});
      }
    }
  }
}
export function compileTransfers(m,s,memo,left){
  const p=s.stacks.length,n=m.sizes.length;
  const from=s.stacks.findIndex(t=>t.length===n);
  const safe=Math.min(m.meter.w-s.spent,Math.floor((left+Number(s.held>=0))/2));
  const direct=shortest(m,s.stacks,safe);
  let moves=direct,proof;
  if(from>=0&&from!==m.target){
    const map=[from,m.target,...range(p).filter(i=>i!==m.target&&i!==from)];
    const pattern=arrangement(n,p,memo);
    if(pattern&&pattern.moves.length<=safe&&(!moves||pattern.moves.length<=moves.length)){
      moves=pattern.moves.map(([a,b])=>[map[a],map[b]]);
      proof={key:pattern.key,cut:pattern.cut,uses:pattern.uses,map};
    }
  }
  if(!moves?.length)return;
  const actions=moves.flat();
  if(s.held>=0){
    if(s.held===actions[0])actions.shift();
    else actions.unshift(s.held);
  }
  let q=s,won=false;
  for(const i of actions){
    const z=transaction(m,q,i);
    if(z.kind==='overflow'||z.kind==='refuse')return;
    q=z.s;won=z.won;
  }
  if(won&&actions.length<=left)return {actions,proof,finite:direct?.length??null,transfers:moves.length};
}
