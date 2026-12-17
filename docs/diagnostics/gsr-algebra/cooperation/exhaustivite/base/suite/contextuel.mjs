// B84. Une procédure devient une transformation des classes de futurs.
// Un observateur optionnel conserve aussi la suite des lectures internes.
import {program} from './strates.mjs'
import {agreement} from './accord.mjs'
import {letters,follow} from './apprentissage.mjs'
import {contrast} from './trajectoire.mjs'
import {leaf,binary,build} from './expressions.mjs'

// Équivalence de deux mots fournis, pour tous préfixes et suffixes.
// Les faits Equal et Diff sont la clôture positive B66 sur la même table.
const compare=program([[
  'At w i s s,Begin w i,State s',
  'At w j s t,At w i s u,Letter w i a j,Move u a t',
  'Effect w s t,At w i s t,End w i',
  'Same s,Left l,Right r,Effect l s u,Effect r s v,Equal u v',
  'Bad s,Left l,Right r,Effect l s u,Effect r s v,Diff u v',
  'Bad s,Move s a t,Bad t',
  'Safe s k,Same s,First k',
  'Safe s d,Safe i k,Children s i j,Safe j k,Next k d,Same s',
  'Equivalent,Safe s d,First s,Last d',
  'Distinct,Bad s,First s'
]])

export function contextual(model,{trace=false}={}){
  const proof=agreement(model,model)
  const rep=model.observations.map((_,i)=>i)
  for(const [i,j] of proof('Equal'))rep[i]=Math.min(rep[i],j)
  const paths=new Map([[rep[0],'']])
  for(const [s,p] of paths)for(const a of letters){
    const t=rep[follow(model,s,a)]
    if(!paths.has(t))paths.set(t,p+a)
  }
  const states=[...paths.keys()],index=new Map(states.map((s,i)=>[s,i]))
  function effect(word){
    if([...word].some(a=>!letters.includes(a)))throw Error('commande')
    return JSON.stringify(states.map(s=>{
      let outputs=''
      for(const a of word){
        s=follow(model,s,a)
        if(trace)outputs+=model.observations[s]
      }
      return [index.get(rep[s]),outputs]
    }))
  }
  function compose(l,r){
    const right=JSON.parse(r)
    return JSON.stringify(JSON.parse(l).map(([j,left])=>{
      const [k,suffix]=right[j]
      return [k,left+suffix]
    }))
  }
  function distinguish(u,v){
    const left=JSON.parse(effect(u)),right=JSON.parse(effect(v))
    for(const [i,[j,log]] of left.entries()){
      const [k,other]=right[i],prefix=paths.get(states[i])
      if(log!==other)return {prefix,suffix:'',internal:true}
      if(j!==k)return {prefix,suffix:contrast(model,model,states[j],states[k]),internal:false}
    }
    return null
  }
  function certify(u,v){
    if(trace)throw Error('lecture finale requise')
    const pair=[u,v],n=rep.length,State=rep.map((_,i)=>[i])
    const Letter=pair.flatMap((w,j)=>[...w].map((a,i)=>{
      if(!letters.includes(a))throw Error('commande')
      return [j,i,a,i+1]
    }))
    const r=compare({Equal:proof('Equal'),Diff:proof('Diff'),State,Letter,
      Begin:[[0,0],[1,0]],End:[[0,u.length],[1,v.length]],Left:[[0]],Right:[[1]],
      Move:State.flatMap(([i])=>letters.map(a=>[i,a,model.transitions[i][a]])),
      Children:model.transitions.map(({x,y},i)=>[i,x,y]),
      First:[[0]],Last:[[n-1]],Next:State.slice(1).map(([i])=>[i-1,i])})
    const yes=!!r('Equivalent').length
    if(yes===!!r('Distinct').length)throw Error('preuve contradictoire ou absente')
    return yes
  }
  const grammar=[...letters.map(a=>leaf(a,'proc',()=>effect(a))),binary('suite','proc',compose)]
  return {states,effect,compose,distinguish,certify,programs:limit=>build(grammar,[0],limit)}
}
