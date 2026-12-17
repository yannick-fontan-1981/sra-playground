// Générateur et juge externe, jamais importés par apprentissage.mjs.
// Les lettres internes x,y sont les rôles. L'apprenant reçoit les boutons
// 0 et 1 dans un ordre variable et des symboles opaques pour les observations.
import assert from 'node:assert/strict'
export const families=['cycle2','cycle3','cycle4','miroir4','miroir6']
const sizes={cycle2:1,cycle3:2,cycle4:3,miroir4:2,miroir6:3,cycle5:4,cycle6:5,miroir8:4,miroir10:5}
const mod=(x,n)=>((x%n)+n)%n
export function universe(family,p,shape,swap=0,variant='standard',width=1) {
  const q=shape==='anneau'?1:p
  const maps=Array.from({length:sizes[family]},(_,j)=>{
    const step=j+1
    const slope=shape==='cisaillement'?j%2:0
    const offset=j===1?1:0
    return {
      f:([u,v])=>[mod(u+step,p),mod(v+slope*u+offset,q)],
      inv:([u,v])=>[mod(u-step,p),mod(v-slope*mod(u-step,p)-offset,q)]
    }
  })
  const modes=maps.map(o=>o.f)
  if(family.startsWith('miroir')) modes.push(...maps.map(o=>o.inv))
  else modes.push(point=>maps.reduceRight((state,m)=>m.inv(state),point))
  if(variant==='demi'){
    assert.equal(p%2,0)
    const last=modes.at(-1)
    modes[modes.length-1]=point=>{
      const [u,v]=last(point)
      return [mod(u+p/2,p),v]
    }
  }
  if(variant==='court'){
    modes.length=0
    for(const step of [1,2,3])modes.push(([u,v])=>[mod(u+step,p),v])
  }
  if(variant==='retard'){
    const [f,g]=modes
    modes.splice(0,modes.length,f,f,g,g)
  }
  if(variant==='loin'){
    const old=modes[0]
    modes[0]=point=>{
      const [u,v]=old(point)
      return [u,mod(v+Number(point[0]===p-2),q)]
    }
  }
  if(variant==='pulse'){
    const [f,g]=modes
    modes.splice(0,modes.length,...Array.from({length:width+1},(_,i)=>i===width?g:f))
  }else if(width>1){
    const groups=modes.flatMap(f=>Array(width).fill(f))
    if(variant==='irregulier')groups.pop()
    modes.splice(0,modes.length,...groups)
  }
  const d=modes.length
  const encode=(u,v,phase)=>(u+v*p)*d+phase
  const states=Array.from({length:p*q*d},(_,i)=>i)
  const obs=i=>'o'+mod(37*Math.floor(i/d)+13+swap*7,p*q)
  const step=(i,c)=>{
    const u=Math.floor(i/d)%p,v=Math.floor(i/d/p),phase=i%d
    return c==='x'?encode(...modes[phase]([u,v]),phase):encode(u,v,(phase+1)%d)
  }
  for(const c of ['x','y'])assert.equal(new Set(states.map(s=>step(s,c))).size,states.length)
  assert.equal(new Set(states.map(obs)).size,p*q)
  function apply(i,word) {
    for(const a of word)i=step(i,a)
    return i
  }
  function run(raw) {
    let s=0
    const trace=[obs(s)]
    for(const c of raw){
      s=step(s,Number(c)===swap?'x':'y')
      trace.push(obs(s))
    }
    return trace
  }
  const reachable=new Set([0])
  for(const s of reachable)for(const a of ['x','y'])reachable.add(step(s,a))
  const isInverse=(word,domain=states)=>word!==null&&[...domain].every(s=>apply(s,'x'+word)===s)
  // Équivalence sur toutes les suites depuis le départ par exploration
  // du produit synchronisé. Aucune transition du juge ne va au chercheur.
  function check(model) {
    const pending=[[0,0,'']],seen=new Set()
    for(const [s,t,w] of pending) {
      const key=s+','+t
      if(seen.has(key))continue
      seen.add(key)
      if(obs(s)!==model.observations[t])return {ok:false,w}
      for(const a of ['x','y'])pending.push([step(s,a),model.transitions[t][a],w+a])
    }
    return {ok:true,pairs:seen.size}
  }
  return {run,check,isInverse,reachable,states,apply,obs,step}
}
