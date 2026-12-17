// B113. Bornes exactes des séparateurs sur une matrice complète de tests.
// Un point sans étiquette est une question, jamais un exemple négatif.
import {program} from './strates.mjs'
import {range} from './reductions.mjs'

// Conjonction universelle sur un axe ordonné non vide, comme en B88.
function every(head,axis){
  const [p,...args]=head.split(' ')
  const at=(name,i)=>[name,...args,i].join(' ')
  return [
    at('Scan'+p,'i')+','+at('Pass'+p,'i')+',First'+axis+' i',
    at('Scan'+p,'j')+','+at('Scan'+p,'i')+',Next'+axis+' i j,'+at('Pass'+p,'j'),
    head+','+at('Scan'+p,'i')+',Last'+axis+' i'
  ]
}
const solve=program([[
  'NotPos i,Neg i','NotPos i,Query i','NotNeg i,Pos i','NotNeg i,Query i',
  'PassBelow a b c,Off a c,Row b',
  'PassBelow a b c,Row a,On b c',
  'Break a b c,On a c,Off b c',
  ...every('Below a b','Col'),
  'Clash p n,Pos p,Neg n,Below p n',
  'PassSafe p n,NotPos p,Row n',
  'PassSafe p n,Row p,NotNeg n',
  'PassSafe p n,Break p n c',
  ...every('Safe p','Row'),
  'PassExists p,Safe p',
  ...every('Exists','Row'),
  // Une clause de la borne basse par positif, une de la haute par négatif.
  'Lower p c,Exists,Pos p,On p c',
  'Upper n c,Exists,Neg n,Off n c',
  'One q,Exists,Query q,Pos p,Below p q',
  'Zero q,Exists,Query q,Neg n,Below q n',
  'PassCanZero q p,Query q,NotPos p',
  'PassCanZero q p,Query q,Break p q c',
  'PassCanOne q n,Query q,NotNeg n',
  'PassCanOne q n,Query q,Break q n c',
  ...every('CanZero q','Row'),...every('CanOne q','Row'),
  'Open q,Exists,CanZero q,CanOne q',

  // B114. Sous-grammaire des conjonctions. Retenir les tests vrais
  // sur tous les positifs. Un témoin de rejet suffit par négatif.
  'PassCommon c p,Col c,NotPos p',
  'PassCommon c p,On p c',
  ...every('Common c','Row'),
  'Excluded c,Pos p,Off p c',
  'Reject n c,Common c,Off n c',
  'PassFits n,NotNeg n','PassFits n,Reject n c',
  ...every('Fits','Row'),
  'PassAllOn q c,On q c','PassAllOn q c,Row q,Excluded c',
  ...every('AllOn q','Col'),
  'NoConjunction n,Neg n,AllOn n',
  'Strongest c,Fits,Common c',
  'True q,Fits,Query q,AllOn q',
  // q peut devenir positif si chaque négatif reste rejeté par un test
  // commun également vrai sur q.
  'PassExtend q n,Query q,NotNeg n',
  'PassExtend q n,Query q,On q c,Reject n c',
  ...every('Extend q','Row'),
  'PassCovers q n c,Query q,Row n,Excluded c',
  'PassCovers q n c,Query q,Row n,Off q c',
  'PassCovers q n c,Query q,On n c',
  ...every('Covers q n','Col'),
  'False q,Fits,Neg n,Covers q n',
  'Undecided q,Fits,Extend q,Reject q c'
]])

function axis(name,n){
  return {[name]:range(n).map(i=>[i]),['First'+name]:[[0]],['Last'+name]:[[n-1]],
    ['Next'+name]:range(n-1).map(i=>[i,i+1])}
}
export function bounds(rows,labels){
  const width=rows[0]?.length
  if(!width||labels.length!==rows.length)throw Error('dimensions')
  const On=[],Off=[],Pos=[],Neg=[],Query=[]
  for(const [i,row] of rows.entries()){
    if(row.length!==width)throw Error('dimensions')
    for(const [c,v] of row.entries()){
      if(v!==0&&v!==1)throw Error('test manquant')
      if(v)On.push([i,c])
      else Off.push([i,c])
    }
    if(labels[i]===null)Query.push([i])
    else if(labels[i]===1)Pos.push([i])
    else if(labels[i]===0)Neg.push([i])
    else throw Error('étiquette')
  }
  const p=solve({...axis('Row',rows.length),...axis('Col',width),On,Off,Pos,Neg,Query})
  for(const [yes,no] of [['Exists','Clash'],['Fits','NoConjunction']])
    if(!!p(yes).length===!!p(no).length)throw Error('verdict incohérent')
  return p
}
export const signed=row=>row.flatMap(x=>{
  if(x!==0&&x!==1)throw Error('test manquant')
  return [x,1-x]
})

// Lecture des deux termes, en conservant les produits et sommes vides.
export function formulas(p){
  if(!p('Exists').length)throw Error('incompatible')
  function clauses(side,relation){
    const terms=new Map(p(side).map(([i])=>[i,[]]))
    for(const [i,c] of p(relation))terms.get(i).push(c)
    return [...terms.values()]
  }
  const low=clauses('Pos','Lower'),high=clauses('Neg','Upper')
  return {low,high,at:row=>[Number(low.some(t=>t.every(c=>row[c]===1))),
    Number(high.every(t=>t.some(c=>row[c]===1)))]}
}

// B117. La garde ne dépend que du paramètre. Une ligne de son tableau
// indique, pour chaque contexte du domaine, la validité locale de la règle.
const universal=program([[
  'PassSafe t i,On t i',
  ...every('Safe t','Col'),
  'Refute t i,Off t i'
]])
export function guard(matrix){
  const n=matrix[0]?.length
  if(!n)throw Error('domaine vide')
  const On=[],Off=[]
  for(const [t,row] of matrix.entries()){
    if(row.length!==n)throw Error('domaine incomplet')
    for(const [i,x] of row.entries()){
      if(x===1)On.push([t,i])
      else if(x===0)Off.push([t,i])
      else throw Error('validité inconnue')
    }
  }
  const {FirstCol,NextCol,LastCol}=axis('Col',n)
  return universal({On,Off,FirstCol,NextCol,LastCol})
}
