// B268. Une réfutation et une preuve d'exclusion ne peuvent pas coexister.
import {createHash} from 'node:crypto'
import {isDeepStrictEqual} from 'node:util'

export const benches=['controle-retraits-communs','controle-representation','controle-conversions',
  'controle-regles-gi02','controle-chemins-gi02','controle-limites-ga03']

export function evidence(read){
  const files=['bornes-resultats.json','B266.md','B267.md','B268.md','hauteur.mjs',
    'banc-hauteur.mjs','controle-hauteur.mjs','alternatives.mjs','controle-alternatives.mjs',
    ...benches.map(b=>b+'.mjs')]
  const digest=createHash('sha256')
  for(const file of files)digest.update(JSON.stringify([file,read(file)]))
  return {sha256LF:digest.digest('hex'),scope:'B266',basis:['E07','H'],cost:2,
    excludedSingletons:{positive:'G03',finite:'E7-10',local:'E7-10'}}
}

export function checkedAlternative(read,relative,proofs){
  if(!relative||proofs.smallerAlternative!=='B268.md')return null
  if(proofs.smallerAlternativesExcluded!==null)throw Error('verdicts incompatibles')
  const expected=evidence(read)
  const {certificate,results}=JSON.parse(read('alternatives-resultats.json'))
  if(!isDeepStrictEqual(certificate,expected)||!results?.direct||
     benches.some(name=>!results[name]))return null
  return expected
}
