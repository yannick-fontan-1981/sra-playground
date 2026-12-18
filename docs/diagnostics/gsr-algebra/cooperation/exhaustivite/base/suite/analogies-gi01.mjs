// B183. Une même application pour toutes les incidences, y compris les
// objets représentant une relation ou une ressource partagée.
import {program} from './strates.mjs'
import {take,model} from './machines-gi02.mjs'
import {library,align} from './motifs-gi06.mjs'
import {match,witnesses} from './correspondances-gi01.mjs'
import {name} from './archive.mjs'

const preserve=program([[
  'Read h i j z,Valid h,Source i l n,Target j l n,Zero z',
  'Read h i j k,Read h i j p,Step i p k x,Pair h x y,Argument j k y',
  'Witness h i j,Read h i j n,Source i l n',
  'Covered h i,Witness h i j','Reflected h j,Witness h i j',
  'Residual h i r,Valid h,Waive i r,Step i p k x,Exit h x',
  'Released h i,Residual h i r',
  'Outside h j,Valid h,Argument j k y,Arrival h y'
],[
  'Missing h i,Valid h,Source i l n,!Covered h i,!Released h i',
  'Extra h j,Required j,Valid h,!Reflected h j',
  'Extra h j,Reflect,Valid h,Target j l n,!Outside h j,!Reflected h j',
  'Fail h,Missing h i','Fail h,Extra h j'
],[
  'Map h,Valid h,!Fail h',
  'Role h x y,Map h,Pair h x y',
  'Evidence h i j,Map h,Witness h i j',
  'Unused h x r,Map h,FreeLeft h x r','Spare h y r,Map h,FreeRight h y r',
  'Before h x y k v,Role h x y,LeftValue x k v',
  'After h x y k v,Role h x y,RightValue y k v',
  'Stable h x y k v,Before h x y k v,After h x y k v'
],[
  'Lost h x y k v,Before h x y k v,!After h x y k v',
  'Gained h x y k v,After h x y k v,!Before h x y k v',
  'Difference h x y,Lost h x y k v','Difference h x y,Gained h x y k v'
],[
  'Same h x y,Role h x y,!Difference h x y'
]])
export function structure({left,right,source=[],target=[],mode='iso',waive=[],
  leftValues=[],rightValues=[],requireTarget=[],transforms,allowed,leave=[],enter=[],constraints=[]},budget=4096){
  if(!['iso','induced','motif','partial'].includes(mode))throw Error('mode')
  if(mode!=='partial'&&(leave.length||enter.length||waive.length))throw Error('permissions réservées au mode partiel')
  if(mode==='induced'||mode==='motif')enter=right.map(y=>[y,0,'hors motif'])
  const clauses=transforms===undefined?constraints:[...constraints,{scope:left,rows:transforms}]
  const maps=match({left,right,allowed,leave,enter,constraints:clauses},budget)
  if(!maps.proof)return maps
  const Step=[],Argument=[]
  function facts(rows,side,slots){
    return rows.map(([l,...xs],i)=>{
      if(!name(l)||xs.some(x=>!side.includes(x)))throw Error('incidence')
      xs.forEach((x,p)=>slots.push(slots===Step?[i,p,p+1,x]:[i,p+1,x]))
      return [i,l,xs.length]
    })
  }
  for(const [i,r] of waive)if(!Number.isInteger(i)||!source[i]||!name(r))throw Error('dispense')
  for(const i of requireTarget)if(!Number.isInteger(i)||!target[i])throw Error('obligation cible')
  const proof=preserve({...take(maps.proof,'Valid Pair Exit Arrival FreeLeft FreeRight'),
    Source:facts(source,left,Step),Target:facts(target,right,Argument),Step,Argument,Waive:waive,
    Zero:[[0]],Required:requireTarget.map(i=>[i]),Reflect:mode==='iso'||mode==='induced'?[[]]:[],LeftValue:leftValues,RightValue:rightValues})
  return {status:'complete',maps,proof,witness:witnesses(maps.source('Row'),proof('Map'))}
}

// Une commande doit être disponible et ses effets doivent être justifiés
// pour chaque réponse du modèle fermé, y compris les branches défavorables.
const verify=program([[
  'Available m h u a,Ports m h f x y,Command a f x y,Edge u a v',
  'Grounded m h u a,Local m h u a,Available m h u a',
  'Evidence m h u a v,Grounded m h u a,Edge u a v',
  'Binding m h u a r x,Grounded m h u a,Role m h r x'
]])
export function instantiate(view,reserve,spec,budget=4096){
  const graph=model(spec)
  if(!graph('Closed').length)return {status:'unknown'}
  const records=library(view,reserve)
  const roles=align(records,spec,graph,budget)
  if(!roles)return {status:'interrupted'}
  const proof=verify({...take(roles,'Local Ports Role'),Edge:graph('Edge'),Command:spec.commands})
  return {status:'complete',roles,proof,records}
}
