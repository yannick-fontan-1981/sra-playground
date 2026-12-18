// B219. Y07 et Z10. Les gains et les traits n'ont pas de sens imposé par le jeu.
import {program} from './strates.mjs'
import {different} from './termes.mjs'
import {names} from './archive.mjs'
import {geometry} from './reperes-ga01.mjs'
import {dimensions} from './equations-ga01.mjs'
import {cardinal} from './contraintes-ga01.mjs'

const game=program([[
  'Change i j a,Play i a x,Profile j,!Play j a x',
  'OtherMove i j a,Change i j b,Other a b',
  'Better i j a,Pay i j a q,More q',
  'Hurt i j,Pay i j a q,Less q'
],[
  'Deviation i j a,Change i j a,!OtherMove i j a,Better i j a',
  'Unstable i,Deviation i j a',
  'Improvement i j,Better i j a,!Hurt i j',
  'Dominated i,Improvement i j'
],[
  'Equilibrium i,Profile i,!Unstable i',
  'Efficient i,Profile i,!Dominated i'
]])
export function incentives({players,actions,profiles}){
  names(players)
  if(!players.length||players.length!==actions.length)throw Error('joueurs')
  for(const a of actions)if(!names(a).length)throw Error('actions')
  const Profile=names(profiles.map(p=>p.id)),seen=new Set(),Play=[],Pay=[],c=geometry()
  const gains=profiles.map(({id,moves,pay})=>{
    const k=JSON.stringify(moves)
    if(seen.has(k)||moves.length!==players.length||pay.length!==players.length||
      moves.some((a,i)=>!actions[i].includes(a)))throw Error('profil')
    seen.add(k)
    players.forEach((a,i)=>Play.push([id,a,moves[i]]))
    return pay.map(c.scalar)
  })
  if(BigInt(seen.size)!==actions.reduce((n,a)=>n*BigInt(a.length),1n))throw Error('table incomplète')
  for(const [i,p] of profiles.entries())for(const [j,q] of profiles.entries())
    players.forEach((a,k)=>Pay.push([p.id,q.id,a,c.cmp(gains[j][k],gains[i][k])]))
  const {Less,More}=c.solve().tests
  return game({Profile,Play,Pay,Less,More,Other:different(players)})
}

const rank=program([[
  'Variable i j,Slope i j k q,!Equal q',
  'Unidentified x,Free x k q,!Equal q'
],[
  'Ambiguous i j,Diff i j q,Variable i j',
  'Superior i j,Diff i j q,!Variable i j,More q',
  'Tied i j,Diff i j q,!Variable i j,Equal q',
  'Unsafe j,Ambiguous i j','Unsafe j,Superior i j',
  'Identified x,Feature x,!Unidentified x'
],[
  'Robust i,Option i,!Unsafe i'
]])
// Une trace est une suite de décisions, chacune émet une liste de traits.
export function credit({features,episodes,options}){
  const Feature=names(features),Option=names(options.map(p=>p.id))
  if(!options.length)throw Error('options')
  const counts=({trace})=>{
    for(const featuresAtStep of trace){
      names(featuresAtStep)
      if(featuresAtStep.some(x=>!features.includes(x)))throw Error('trait')
    }
    return features.map(x=>[cardinal(trace.filter(row=>row.includes(x))),'1'])
  }
  const rows=episodes.map(counts),matrix=features.map((x,i)=>[x,rows.map(row=>row[i])])
  const choices=options.map(counts)
  const fit=dimensions({inputs:matrix,target:episodes.map(e=>e.reward)})
  if(fit.status==='impossible')return {status:'inconsistent',fit}
  const c=geometry(),Diff=[],Slope=[],Free=[]
  const vectors=[fit.particular,...fit.kernel].map(v=>v.map(c.scalar))
  const scores=choices.map(v=>vectors.map(w=>v.length?c.dot(v.map(c.scalar),w):c.zero))
  vectors.slice(1).forEach((v,k)=>v.forEach((g,j)=>Free.push([features[j],k,c.cmp(g,c.zero)])))
  for(const [i,a] of options.entries())for(const [j,b] of options.entries()){
    Diff.push([a.id,b.id,c.cmp(scores[i][0],scores[j][0])])
    scores[i].slice(1).forEach((s,k)=>Slope.push([a.id,b.id,k,c.cmp(s,scores[j][k+1])]))
  }
  const r=c.solve(),{Equal,More}=r.tests
  const proof=rank({Option,Feature,Free,Diff,Slope,Equal,More})
  // Constante puis coefficients des paramètres libres, dans l'ordre de fit.kernel.
  return {status:'complete',fit,proof,returns:scores.map((v,i)=>[options[i].id,...v.map(r.value)])}
}
