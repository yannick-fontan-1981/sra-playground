// B265. Les séparations sont prouvées en B264, pas inférées des tests.
import {createHash} from 'node:crypto'
import {isDeepStrictEqual} from 'node:util'

const witnesses={E07:['R02'],S:['E07','E7-10'],C:['G03']}
const names=Object.keys(witnesses)
const sources=['B261.md','B262.md','B263.md','B264.md','B265.md','NOTATION-GSA.md',
  'chemins-gi02.mjs','regles-gi02.mjs','limites-ga03.mjs','piles.mjs','reductions.mjs',
  'retraits-gt01.mjs','controle-retraits-communs.mjs','bornes-communes.mjs']

export function certificate(read,signature){
  const index=read('INDEX-B261.md').split('\n')
  const hash=createHash('sha256').update(signature)
  for(const path of sources)hash.update(JSON.stringify([path,read(path)]))
  for(const id of Object.values(witnesses).flat()){
    if(index.filter(line=>line.startsWith('| '+id+' · ')).length!==1)throw Error(id)
  }
  const subsets=Array.from({length:2**names.length},(_,i)=>{
    const present=names.filter((_,j)=>i&(1<<j))
    const missing=names.filter(x=>!present.includes(x))
    return {present,excludedBy:missing.flatMap(x=>witnesses[x])}
  })
  return {signature,sha256LF:hash.digest('hex'),witnesses,subsets}
}

export function checkedMinimum(read,signature,path){
  if(!signature||path!=='B265.md')return null
  const actual=certificate(read,signature)
  const receipt=JSON.parse(read('bornes-resultats.json'))
  if(!isDeepStrictEqual(actual,receipt.certificate))return null
  const possible=actual.subsets.filter(x=>!x.excludedBy.length)
  if(possible.length!==1||possible[0].present.length!==3)return null
  return {scope:'B103/B260',basis:possible[0].present,cost:3,excluded:actual.subsets.length-1}
}
