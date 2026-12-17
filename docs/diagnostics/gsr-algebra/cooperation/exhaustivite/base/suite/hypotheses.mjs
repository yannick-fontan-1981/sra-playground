// B93. B est une loi compatible. Les colonnes D engendrent par XOR
// les variations encore possibles. Les colonnes éliminées deviennent nulles.
import {program} from './strates.mjs'
import {bits} from './coordonnees.mjs'

const seed=program([[
  'Allowed d,Limit d',
  'Allowed i,Allowed j,Step i j',
  'Above j,Limit i,Step i j',
  'Above j,Above i,Step i j',
  'B q z,Degree q k,Zero z',
  'D t q v,Degree t k,Allowed k,Value t q v',
  'D t q z,Degree t k,Above k,Degree q l,Zero z'
]])
const classify=[
  'Skip q t,Start t,D t q z,Zero z',
  'Skip q t,Skip q s,Link s t,D t q z,Zero z',
  'Fixed q,Skip q t,End t',
  'Pivot q t,Start t,D t q u,One u',
  'Pivot q t,Skip q s,Link s t,D t q u,One u',
  'Open q,Pivot q t'
]
const update=program([[...classify,
  'Conflict q,Read q y,Fixed q,B q v,Xor v y u,One u',
  'Base r v,Read q y,Fixed q,B r v',
  'Dir t r v,Read q y,Fixed q,D t r v',
  'Swap p a,Read q y,Pivot q p,B q v,Xor v y a',
  'Base r v,Swap p z,Zero z,B r v',
  'Base r w,Swap p u,One u,B r v,D p r a,Xor v a w',
  'Dir t r v,Read q y,Pivot q p,D t q z,Zero z,D t r v',
  'Dir t r w,Read q y,Pivot q p,D t q u,One u,D t r v,D p r a,Xor v a w'
]])
const choose=program([[...classify,
  // Tarifs ordonnés et accès fournis par l'interface physique.
  'Pass q,Blocked q',
  'Pass q,Fixed q',
  'Prefix q,First q,Pass q',
  'Prefix r,Prefix q,Next q r,Pass r',
  'Ask q,First q,Legal q,Open q',
  'Ask q,Prefix r,Next r q,Legal q,Open q',
  'BlockedOnly q,Blocked q,Open q',
  'Alternative q r w,Ask q,Pivot q p,B r v,D p r a,Xor v a w',
  'Alternative q r w,BlockedOnly q,Pivot q p,B r v,D p r a,Xor v a w'
]])

export function family(space,degree){
  const {width,degrees,value,order}=space
  if(!Number.isInteger(degree)||degree<0||degree>width)throw Error('degré')
  const {Zero}=bits
  const s=seed({Degree:[...degrees],Step:space.rows[0].map((_,i)=>[i,i+1]),
    Value:value,Limit:[[degree]],Zero})
  let B=s('B'),D=s('D')
  return {
    read(q,y){
      if(!degrees.has(q)||![0,1].includes(y))throw Error('observation')
      const f=update({...bits,...order,B,D,Read:[[q,y]]})
      if(f('Conflict').length)return false
      B=f('Base')
      D=f('Dir')
      return true
    },
    propose(access){
      const f=choose({...bits,...order,B,D,...access})
      const ask=f('Ask')[0]?.[0],blocked=f('BlockedOnly')[0]?.[0]
      const q=ask??blocked
      const other=f('Alternative').filter(([i])=>i===q).map(([,r,v])=>[r,v])
      return {ask,blocked,base:new Map(B),other:new Map(other),open:f('Open').flat()}
    }
  }
}
