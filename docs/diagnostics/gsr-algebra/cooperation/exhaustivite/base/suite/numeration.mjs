// B43. Les adresses des chiffres sont des membres observés.
// Chaque tour logique ne garde que les positions paires du précédent.
import assert from 'node:assert/strict'
import {program} from './strates.mjs'
export function digits(scope='g'){
  return [
    'Link @ h x y,First @ h,Step @ x y',
    'Tail @ h x,First @ h,Last @ x',
    'Start @ h,First @ h',
    'Start @ j,NextBit @ h j',
    'Odd @ h h,Start @ h',
    'Even @ h y,Odd @ h x,Link @ h x y',
    'Odd @ h y,Even @ h x,Link @ h x y',
    'NextBit @ h j,Link @ h h j',
    'Link @ j x z,NextBit @ h j,Even @ h x,Link @ h x y,Link @ h y z',
    'Tail @ j x,NextBit @ h j,Tail @ h x,Even @ h x',
    'Tail @ j x,NextBit @ h j,Tail @ h y,Odd @ h y,Link @ h x y',
    'BitOne @ h,Tail @ h x,Odd @ h x',
    'BitZero @ h,Tail @ h x,Even @ h x',
    'Top @ h,Tail @ h h'
  ].map(rule=>rule.replaceAll('@',scope))
}

// Adaptateur B40. Suivre les liens, sans trier les identifiants,
// compter les occurrences ni convertir une longueur en nombre.
export function readWords(facts,emptyGroups=facts('Empty')){
  const rows=new Map()
  function row(group){
    const key=JSON.stringify(group)
    if(!rows.has(key))rows.set(key,{group,bits:new Map(),next:new Map()})
    return rows.get(key)
  }
  for(const group of emptyGroups)row(group).empty=true
  for(const [name,field] of [['First','head'],['Top','top']])
    for(const r of facts(name))row(r.slice(0,-1))[field]=r.at(-1)
  for(const r of facts('NextBit'))row(r.slice(0,-2)).next.set(r.at(-2),r.at(-1))
  for(const [name,value] of [['BitOne','1'],['BitZero','0']])
    for(const r of facts(name)){
      const {bits}=row(r.slice(0,-1))
      assert(!bits.has(r.at(-1)))
      bits.set(r.at(-1),value)
    }
  return [...rows.values()].map(({group,bits,next,head,top,empty})=>{
    if(empty){
      assert(head===undefined&&bits.size===0)
      return [group,'0']
    }
    let word=''
    for(let i=head;;i=next.get(i)){
      assert(bits.has(i),'chiffre manquant')
      word=bits.get(i)+word
      bits.delete(i)
      if(i===top)break
    }
    assert(bits.size===0&&word.startsWith('1'))
    return [group,word]
  })
}

// Valider les pistes closes. Un suffixe encore inconnu n'est pas le vide.
export const paths=program([[
  'Id x x,Item g x',
  'Some g,Item g x',
  'Prev g y,Edge g x y',
  'After g x,Edge g x y'
],[
  'Root g x,Item g x,!Prev g x',
  'Reach g x,Root g x',
  'Reach g y,Reach g x,Edge g x y',
  'Bad g,Edge g x y,!Item g x',
  'Bad g,Edge g x y,!Item g y',
  'Bad g,Root g x,Root g y,!Id x y',
  'Bad g,Edge g x y,Edge g x z,!Id y z',
  'Bad g,Edge g y x,Edge g z x,!Id y z'
],[
  'Invalid g,Bad g',
  'Invalid g,Item g x,!Reach g x'
],[
  'Ready g,Closed g,!Invalid g'
],[
  'Empty g,Ready g,!Some g',
  'First g x,Ready g,Root g x',
  'Last g x,Ready g,Item g x,!After g x',
  'Step g x y,Ready g,Edge g x y'
],digits()])
