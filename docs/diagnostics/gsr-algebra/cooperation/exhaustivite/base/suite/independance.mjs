import {program} from './strates.mjs'
import {comparison} from './comparateur.mjs'

// B53. Pour chaque ligne témoin e, comparer le préfixe et l'attribut suivant.
// Aucun identifiant d'observation n'est ordonné ou lu comme nombre.
const joint=program([[
  'Match c i e f,Value c i e v,Value c i f v',
  'Prefix c i e f,First i,Match c i e f',
  'Prefix c j e f,Next i j,Prefix c i e f,Match c j e f',
  'Left c j e f g,Next i j,Prefix c j e f,Item c g',
  'Right c j e f g,Next i j,Prefix c i e f,Match c j e g',
  'Ask c j e,Next i j,Item c e',
  'Present c,Item c e'
]])

function atom(x){
  if(typeof x!=='string'&&!Number.isSafeInteger(x))throw Error('valeur manquante ou non discrète')
}

export function independence({contexts,fields,rows}){
  if(fields.length<2||new Set(fields).size!==fields.length)throw Error('champs distincts requis')
  fields.forEach(atom)
  contexts.forEach(atom)
  const status=new Map(contexts.map(c=>[c,'vide']))
  const Item=[],Value=[],seen=new Map()
  for(const [c,e,values] of rows){
    atom(c);atom(e)
    if(!status.has(c))throw Error('strate inconnue')
    const key=JSON.stringify([c,e])
    const record=fields.map(i=>{
      if(!Object.hasOwn(values,i))throw Error('valeur manquante')
      atom(values[i])
      return values[i]
    })
    if(seen.has(key)){
      if(seen.get(key)!==JSON.stringify(record))throw Error('observation contradictoire')
      continue
    }
    seen.set(key,JSON.stringify(record))
    Item.push([c,e])
    fields.forEach((i,j)=>Value.push([c,i,e,record[j]]))
  }
  const facts=joint({Item,Value,First:[[fields[0]]],Next:fields.slice(1).map((v,i)=>[fields[i],v])})
  const left=facts('Left'),right=facts('Right')
  const le=comparison(left,right,2),ge=comparison(right,left,2)
  const witnesses=[]
  for(const [c] of facts('Present'))status.set(c,'factorisée')
  for(const q of facts('Ask'))if(!le(q)||!ge(q)){
    status.set(q[0],'dépendante')
    witnesses.push(q)
  }
  return {status,witnesses}
}
