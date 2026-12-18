// B237. E20-08. Filtration engendrée par les observations, masses positives non normalisées.
import {program} from './strates.mjs'
import {calculus} from './calcul-ga02.mjs'
import {ratios} from './reperes-ga01.mjs'
import {range} from './reductions.mjs'
import {natural} from './echelle-ga06.mjs'

const filtration=program([[
  'Together i j z,See i z v,See j z v,Zero z',
  'Together i j u,Together i j t,Next t u,See i u v,See j u v',
  'Done i t,Stop i t','Done i u,Done i t,Next t u',
  'Known i,Stop i t'
],[
  'Future i j t,Together i j t,Done i t,!Done j t',
  'Censored i,Path i,!Known i',
  'Late,Future i j t','Incomplete,Censored i'
],[
  'Stopping,Ready,!Late,!Incomplete'
]])
const certify=program([[
  'NotAdapted i j t,Compare i j t q,!Equal q',
  'Drift i t,Test i t q,!Equal q',
  'Failure,NotAdapted i j t','Failure,Drift i t',
  'SameMean,Means q,Equal q'
],[
  'Martingale,Ready,!Failure','Justified,Stopping,!Failure'
]])
export function optional(paths){
  const size=paths[0]?.observations.length
  if(!size)throw Error('horizon')
  const c=calculus(),Stop=[],See=[],Path=[],w=[],v=[]
  paths.forEach(({observations,values,weight=1,stop},i)=>{
    if(observations.length!==size||values.length!==size)throw Error('trajectoire')
    if(stop!==null){
      if(natural(stop)>=size)throw Error('arrêt')
      Stop.push([i,stop])
    }
    Path.push([i]);observations.forEach((x,t)=>See.push([i,t,x]))
    w.push(c.positive(c.scalar(weight)));v.push(c.vec(values,size))
  })
  const Ready=[[]],Next=range(size-1).map(t=>[t,t+1])
  const info=filtration({Path,See,Stop,Next,Ready,Zero:[[0]]})
  const Compare=[],Test=[],groups=new Map()
  for(const [i,j,t] of info('Together')){
    Compare.push([i,j,t,c.cmp(v[i][t],v[j][t])])
    if(t+1===size)continue
    const k=i+','+t
    if(!groups.has(k))groups.set(k,{i,t,terms:[]})
    groups.get(k).terms.push(c.mul(w[j],c.sub(v[j][t+1],v[j][t])))
  }
  for(const {i,t,terms} of groups.values())Test.push([i,t,c.cmp(c.sum(terms),c.zero)])
  const mass=c.sum(w),a=c.sum(w.map((x,i)=>c.mul(x,v[i][0])))
  const b=c.sum(Stop.map(([i,t])=>c.mul(w[i],v[i][t])))
  const Means=info('Incomplete').length?[]:[[c.cmp(a,b)]]
  const r=c.solve()
  const proof=certify({Ready,Compare,Test,Means,Stopping:info('Stopping'),Equal:r.tests.Equal})
  const [initial,stopped]=ratios((Means.length?[a,b]:[a]).map(x=>[r.value(x),r.value(mass)]))
  return {info,proof,initial,stopped}
}
