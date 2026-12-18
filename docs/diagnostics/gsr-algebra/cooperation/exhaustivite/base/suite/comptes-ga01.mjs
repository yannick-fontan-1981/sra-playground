// B144. Le même alignement B32 et les chiffres B43 pour groupes et scrutins.
import {program} from './strates.mjs'
import {names} from './archive.mjs'
import {compare} from './cardinalites.mjs'
import {digits} from './numeration.mjs'

const next = xs => xs.slice(1).map((x,i)=>[xs[i],x])
const ordered = ['Earlier x y,Next x y','Earlier x z,Earlier x y,Next y z']
const bags = program([[...ordered,
  'Class c,Value c','Class c,Total c',
  'Member v g x,Entry x g v',
  'Member c g x,Total c,Entry x g v',
  'Less c g x y,Member c g x,Member c g y,Earlier x y',
  'Ask c g h,Class c,Group g,Group h',
  'Below a b,Strict a b','Below a c,Below a b,Strict b c',
  'Cycle a,Below a a',
  'Lower x,Entry x g a,Entry y g b,Below b a',
  'Higher x,Entry x g a,Entry y g b,Below a b'
],...compare(),[
  ...digits('c g'),
  'Empty c g,Class c,Group g,!Nonempty c g',
  'MinItem x,Entry x g a,!Lower x',
  'MaxItem x,Entry x g a,!Higher x',
  'Smaller c g,More c g h',
  'Larger c g,Fewer c g h',
  'Missing g h v,Nonempty v g,Value v,Group h,!Nonempty v h',
  'Excess g h v,Value v,More v g h',
  'SetGap g h,Missing g h v',
  'BagGap g h,Excess g h v'
],[
  'MinCount c g,Group g,Class c,!Smaller c g',
  'MaxCount c g,Group g,Class c,!Larger c g',
  'Subset g h,Group g,Group h,!SetGap g h',
  'Subbag g h,Group g,Group h,!BagGap g h',
  'SameSet g h,Subset g h,Subset h g',
  'SameBag g h,Subbag g h,Subbag h g'
]])

// Une classe numérique 0 distingue les effectifs totaux des valeurs nommées.
export function groups({groups,values,entries,strict,closed}) {
  if (closed!==true) throw Error('registre non clos')
  const Group=names(groups), Value=names(values), gs=new Set(groups), vs=new Set(values)
  const records=new Map()
  for (const row of entries) {
    const [id,g,v]=row
    if (row.length!==3 || !gs.has(g) || !vs.has(v)) throw Error('occurrence hors schéma')
    const prior=records.get(id)
    if (prior && (g!==prior[1] || v!==prior[2])) throw Error('occurrence contradictoire')
    records.set(id,row)
  }
  const ids=[...records.keys()]
  names(ids)
  if (!strict.every(r=>r.length===2 && r.every(v=>vs.has(v)))) throw Error('ordre invalide')
  const p=bags({Group,Value,Total:[[0]],Entry:entries,Strict:strict,Next:next(ids)})
  if (p('Cycle').length) throw Error('ordre cyclique')
  return p
}

const majority=program([[...ordered,
  'Pref v a b,Then v a b',
  'Pref v a c,Pref v a b,Then v b c',
  'Member a b p v,Pref v a b,For p',
  'Member a b n v,Pref v b a,Against n',
  'Less a b k x y,Member a b k x,Member a b k y,Earlier x y',
  'Self a a,Candidate a'
],[
  'Ask a b p n,Candidate a,Candidate b,For p,Against n,!Self a b'
],...compare('a b'),[
  ...digits('a b g'),
  'Empty a b g,Ask a b g n,!Nonempty a b g',
  'Empty a b g,Ask a b p g,!Nonempty a b g',
  'Win a b,More a b p n',
  'Tie a b,Equal a b p n',
  'Path a b,Win a b',
  'Path a c,Path a b,Win b c',
  'Cyclic a,Path a a',
  'Conflict,Cyclic a'
],['Extendible,For p,!Conflict']])

export function election({candidates,voters,ballots}) {
  const Candidate=names(candidates), pool=new Set(candidates), seen=new Set(), Then=[]
  names(voters)
  const registry=new Set(voters)
  for (const [id,ranking] of ballots) {
    if (!registry.has(id) || seen.has(id) || !Array.isArray(ranking) ||
        ranking.length!==pool.size || new Set(ranking).size!==pool.size ||
        !ranking.every(x=>pool.has(x))) throw Error('bulletin invalide')
    seen.add(id)
    for (const [a,b] of next(ranking)) Then.push([id,a,b])
  }
  if (seen.size!==registry.size) throw Error('scrutin incomplet')
  return majority({Candidate,Then,Next:next(voters),For:[[1]],Against:[[0]]})
}
