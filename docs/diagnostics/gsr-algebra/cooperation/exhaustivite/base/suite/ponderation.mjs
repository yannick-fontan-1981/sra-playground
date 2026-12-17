// B37. Les poids sont des ensembles de jetons. Dans une même somme,
// chaque jeton appartient à un seul terme. Les valeurs peuvent se recouvrir.
import {program} from './strates.mjs'
import {comparison,atMost} from './comparateur.mjs'

const expand=program([['Unit c x y,Weight c t x,Value c t y']])
export function weighted(Weight,Value){
  unique(Weight,([c,,x])=>[c,x],([,t])=>t)
  return expand({Weight,Value})('Unit')
}

// Contrôle du format de l'entrée, hors calcul.
function unique(rows,key,value){
  const owner=new Map()
  for(const row of rows){
    const k=JSON.stringify(key(row)),v=value(row)
    if(owner.has(k)&&owner.get(k)!==v)throw Error("identifiant partagé")
    owner.set(k,v)
  }
}

// B38. N est un numérateur signé, fourni par deux ensembles disjoints.
// Un contexte compare la fraction a à la fraction b.
const fractions=program([[
  'Defined a,Den a x',
  'Valid c,Ask c a b,Defined a,Defined b',
  'L c x y,Ask c a b,Pos a x,Den b y',
  'L c x y,Ask c a b,Neg b x,Den a y',
  'R c x y,Ask c a b,Pos b x,Den a y',
  'R c x y,Ask c a b,Neg a x,Den b y'
]])
export function ratios(data){
  unique(data.Ask,([c])=>c,([,a,b])=>JSON.stringify([a,b]))
  const positive=new Set(data.Pos.map(([,x])=>x))
  if(data.Neg.some(([,x])=>positive.has(x)))throw Error('signes confondus')
  const facts=fractions(data),valid=facts('Valid')
  const le=comparison(facts('L'),facts('R'),2)
  const ge=comparison(facts('R'),facts('L'),2)
  return {
    LE:valid.filter(c=>le(c)),GE:valid.filter(c=>ge(c)),
    undefined:atMost([...new Set(data.Ask.map(([c])=>c))].map(c=>[c]),valid.map(([c])=>[c,c]),[])
  }
}
