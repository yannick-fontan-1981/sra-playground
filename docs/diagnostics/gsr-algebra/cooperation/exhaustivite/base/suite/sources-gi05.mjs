// B165. Documents concrets, toutes les filiations sont conjointes.
import {program} from './strates.mjs'
import {chain,foldRules} from './couverture.mjs'
import {name,names} from './archive.mjs'

const provenance=program([[
  'Leaf i i,Root i',
  'Trace i x v s l t,Leaf i x,OriginOf x v s t,Source x l',
  'Leaf i x,Uses i j,Leaf j x',
  'Start i z,Artifact i g f,Zero z',
  'Pass i k,Slot i k j,Valid j',
  ...foldRules('Prefix','x','Start','Step x','Pass'),
  'Valid i,Prefix i k,End i k',
  'Forbidden i,Artifact i g f,Game g',
  'Forbidden i,Artifact i g f,Family f',
  'Forbidden i,Uses i j,Forbidden j',
  'Hidden i,Artifact i g f,Withdraw i',
  'Hidden i,Need i k v,!Context k v',
  'Hidden i,Uses i j,Hidden j',
  'Apart x y,Separate x y','Apart y x,Separate x y',
  'Shared i j x,Leaf i x,Leaf j x',
  'Overlap i j,Shared i j x',
  'Pair i j,Artifact i g f,Artifact j h k'
],[
  'Unverified i,Artifact i g f,!Valid i',
  'Admit i,Valid i,!Forbidden i,!Hidden i',
  'Train i a,Admit i,Assertion i a',
  'Support i x,Admit i,Leaf i x',
  'Missing i j x y,Leaf i x,Leaf j y,!Apart x y',
  'Gap i j,Missing i j x y'
],[
  'Independent i j,Valid i,Valid j,!Gap i j,!Overlap i j'
],[
  'Unknown i j,Pair i j,!Overlap i j,!Independent i j'
]])
export function inspect({visible,p},{games=[],families=[],withdraw=[],context=[],separate=[]}={}){
  const Artifact=[],Root=[],Assertion=[],Uses=[],Slot=[],Step=[],End=[],Need=[]
  for(const {id,artifact:r} of visible){
    if(!r)continue
    if(!name(r.game)||!name(r.family)||typeof r.raw!=='boolean'||r.raw!==(r.uses?.length===0))
      throw Error('filiation incomplète')
    Artifact.push([id,r.game,r.family])
    if(r.raw)Root.push([id])
    for(const [x] of names(r.claims))Assertion.push([id,x])
    for(const [k,v] of r.need??[])Need.push([id,k,v])
    const positions=[0]
    for(const [j] of names(r.uses)){
      Uses.push([id,j])
      Slot.push([id,positions.length,j])
      positions.push(positions.length)
    }
    Step.push(...chain(id,positions))
    End.push([id,r.uses.length])
  }
  if(separate.some(([x,y])=>x===y))throw Error('séparation réflexive')
  return provenance({OriginOf:p('OriginOf'),Source:p('Source'),Artifact,Root,Assertion,Uses,Slot,Step,End,Need,Zero:[[0]],
    Game:names(games),Family:names(families),Withdraw:names(withdraw),Context:context,Separate:separate})
}

// Seule interface avec l'apprentissage. Aucun document refusé ni index brut.
export function training(view,params){
  const p=inspect(view,params)
  return {Train:p('Train'),Support:p('Support')}
}
