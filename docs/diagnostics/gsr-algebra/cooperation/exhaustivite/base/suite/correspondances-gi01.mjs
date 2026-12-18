// B183. Un mot de B180 par application partielle. Les absences côté cible
// sont déduites, jamais choisies une seconde fois.
import {program} from './strates.mjs'
import {assign} from './contraintes-gi04.mjs'
import {take} from './machines-gi02.mjs'
import {different} from './termes.mjs'
import {names,name} from './archive.mjs'

export const ticks=n=>Array.from({length:n},(_,i)=>[i,i+1])
const first=program([[
  'Seek z,Zero z,Row z',
  'Seek j,Seek i,Next i j,!Member i',
  'First i,Seek i,Member i',
  'Present,First h',
  'After j,First i,Next i j','After j,After i,Next i j,!Member i',
  'Second i,After i,Member i','Two a b,First a,Second b','Several,Second b'
],[
  'None,Zero z,!Present','Unique i,First i,!Several'
]])
export const witnesses=(Row,Member)=>first({Row,Member,Zero:[[0]],Next:ticks(Row.length-1)})

const qualify=program([[
  'Pair h x y,Solution h,Value h x y,Right y',
  'Exit h x,Solution h,Value h x z,Null z',
  'Used h y,Pair h x y',
  'Clash h y,Pair h x y,Pair h w y,Diff x w',
  'Price h i c,Pos i x,Pair h x y,Allowed x y c',
  'Price h i c,Pos i x,Exit h x,Leave x c r',
  'AllowedPair x y,Allowed x y c','CanLeave x,Leave x c r','CanEnter y,Enter y c r'
],[
  'Arrival h y,Solution h,Right y,!Used h y',
  'Denied h x y,Pair h x y,!AllowedPair x y',
  'Missing h x,Exit h x,!CanLeave x',
  'Excess h y,Arrival h y,!CanEnter y',
  'Invalid h,Denied h x y','Invalid h,Missing h x','Invalid h,Excess h y','Invalid h,Clash h y',
  'Pay h i c,Price h i c',
  'Pay h i c,Arrival h y,Extra i y,Enter y c r',
  'Pay h i z,Used h y,Extra i y,Zero z'
],[
  'Valid h,Solution h,!Invalid h',
  'FreeLeft h x r,Valid h,Exit h x,Leave x c r',
  'FreeRight h y r,Valid h,Arrival h y,Enter y c r',
  'Add z i i,Number i,Zero z',
  'Add j i b,Add k i a,Increment k j,Unit a b',
  'Sum h z z,Valid h,Zero z',
  'Sum h j b,Sum h i a,Step i j,Pay h j c,Add c a b',
  'Cost h c,Sum h n c,End n',
  'Cheaper c,Cost h b,Unit b c','Cheaper c,Cheaper b,Unit b c',
  'Beaten h,Cost h c,Cheaper c'
],[
  'Best h,Cost h c,!Beaten h',
  'Chosen h x y,Best h,Pair h x y',
  'Depart h x,Best h,Exit h x',
  'Arrive h y,Best h,Arrival h y'
]])
// allowed = [source,cible,coût], leave et enter = [nom,coût,justification].
// constraints reprend les relations de B180. null désigne une sortie.
export function match({left,right,allowed,leave=[],enter=[],constraints=[]},budget=4096){
  names(left);const Right=names(right)
  const empty='@'.repeat(right.reduce((n,y)=>Math.max(n,y.length),0)+1)
  const domain=leave.length||!right.length?[...right,empty]:right
  const clauses=constraints.map(({scope,rows})=>({scope,rows:rows.map(row=>row.map(y=>{
    if(y!==null&&!right.includes(y))throw Error('cible')
    return y===null?empty:y
  }))}))
  // Une clause mentionnant null est valide même si la sortie ne sera pas autorisée.
  if(!domain.includes(empty)&&constraints.some(c=>c.rows.some(r=>r.includes(null))))domain.push(empty)
  const options=assign(left,domain,clauses,false,budget)
  if(!options.proof)return options
  const Allowed=allowed??left.flatMap(x=>right.map(y=>[x,y,0]))
  let max=0
  function cost(n){
    if(!Number.isSafeInteger(n)||n<0)throw Error('coût')
    max=Math.max(max,n)
  }
  const seen=new Set()
  for(const [x,y,c] of Allowed){
    const k=JSON.stringify([x,y])
    if(!left.includes(x)||!right.includes(y)||seen.has(k))throw Error('paire')
    seen.add(k);cost(c)
  }
  for(const [items,side] of [[leave,left],[enter,right]]){
    names(items.map(([x])=>x))
    for(const [x,c,r] of items){
      if(!side.includes(x)||!name(r))throw Error('justification')
      cost(c)
    }
  }
  const n=left.length+right.length,bound=n*max
  if(!Number.isSafeInteger(bound)||bound>budget)return {status:'interrupted'}
  const source=options.proof
  const proof=qualify({...take(source,'Solution Value'),Right,Null:[[empty]],Diff:different(left),
    Allowed,Leave:leave,Enter:enter,Pos:left.map((x,i)=>[i+1,x]),Extra:right.map((y,i)=>[left.length+i+1,y]),
    Step:ticks(n),End:[[n]],Zero:[[0]],Unit:ticks(bound),Increment:ticks(max),Number:Array.from({length:bound+1},(_,i)=>[i])})
  const witness=witnesses(source('Row'),proof('Best'))
  return {status:'complete',source,proof,witness,admissible:witnesses(source('Row'),proof('Valid'))}
}

// Préférences en classes ordonnées, listes incomplètes. Les capacités
// sont des listes de places. Une place vide accepte tout candidat acceptable.
const resolve=program([[
  'Current h x y,Solution h,Value h x y,Place y',
  'Single h x,Solution h,Value h x u,Null u',
  'Mutual x y,Rank x y i,Rate y x j',
  'Less i j,Step i j','Less i k,Less i j,Step j k',
  'Count h y z,Solution h,Place y,Zero z',
  'CountAt h y z z,Count h y z',
  'CountAt h y j b,CountAt h y i a,Person i j x,Current h x y,Step a b',
  'CountAt h y j a,CountAt h y i a,Person i j x,!Value h x y',
  'Load h y k,CountAt h y n k,End n',
  'Excess h y,Load h y k,Capacity y c,Less c k',
  'Vacant h y,Load h y k,Capacity y c,Less k c',
  'Prefers h x y,Single h x,Mutual x y',
  'Prefers h x y,Current h x p,Rank x p i,Rank x y j,Less j i',
  'Willing h y x,Vacant h y,Mutual x y',
  'Willing h y x,Current h z y,Rate y z i,Rate y x j,Less j i'
],[
  'Refused h x y,Current h x y,!Mutual x y',
  'Bad h,Refused h x y','Bad h,Excess h y',
  'Block h x y,Prefers h x y,Willing h y x',
  'Defect h,Block h x y',
  'Mismatch h,Value h x y,Proposed x z,!Value h x z'
],[
  'Feasible h,Solution h,!Bad h',
  'Stable h,Feasible h,!Defect h',
  'Partner h x y,Stable h,Current h x y',
  'Audit h,Solution h,Asked,!Mismatch h'
]])
export function stable({people,places,proposal},budget=4096){
  const left=people.map(p=>p.id),right=places.map(p=>p.id)
  names(left);names(right)
  const domain=right.map((_,i)=>String(i)),nil='-'
  const r=assign(left,[...domain,nil],[],false,budget)
  if(!r.proof)return r
  function ranks(rows,targets,rename){
    const result=[]
    rows.forEach(({id,tiers},i)=>{
      names(tiers.flat())
      tiers.forEach((group,k)=>{
        if(!group.length)throw Error('rang vide')
        for(const t of group){
          if(!targets.includes(t))throw Error('partenaire inconnu')
          result.push(rename(id,i,t,k))
        }
      })
    })
    return result
  }
  let limit=Math.max(left.length,right.length)
  const Capacity=places.map(({capacity},i)=>{
    if(!Number.isSafeInteger(capacity)||capacity<0)throw Error('capacité')
    limit=Math.max(limit,capacity)
    return [domain[i],capacity]
  })
  if(limit>budget)return {status:'interrupted'}
  const Proposed=[]
  if(proposal!==undefined){
    if(proposal.length!==left.length)throw Error('proposition incomplète')
    proposal.forEach((y,i)=>{
      if(y!==null&&!right.includes(y))throw Error('partenaire inconnu')
      Proposed.push([left[i],y===null?nil:domain[right.indexOf(y)]])
    })
  }
  const proof=resolve({...take(r.proof,'Solution Value'),Place:names(domain),Null:[[nil]],
    Rank:ranks(people,right,(id,i,t,k)=>[id,domain[right.indexOf(t)],k]),
    Rate:ranks(places,left,(id,i,t,k)=>[domain[i],t,k]),Capacity,Proposed,Asked:proposal===undefined?[]:[[]],
    Person:left.map((x,i)=>[i,i+1,x]),Step:ticks(limit),Zero:[[0]],End:[[left.length]]})
  return {status:'complete',proof,places:domain.map((s,i)=>[s,right[i]]),witness:witnesses(r.proof('Row'),proof('Stable'))}
}
