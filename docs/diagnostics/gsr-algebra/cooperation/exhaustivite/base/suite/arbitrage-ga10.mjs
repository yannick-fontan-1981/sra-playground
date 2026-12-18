// B204. P07, E6-06, E24-03. Même classement exact, avec une ou plusieurs priorités.
import {program} from './strates.mjs'
import {names} from './archive.mjs'
import {norms} from './routage-ga06.mjs'
import {exact,zero} from './rationnels-ga02.mjs'
import {binaryCircuit,signs} from './ratios-binaires.mjs'

const choose=program([[
  'Earlier i j,Next i j','Earlier i k,Earlier i j,Next j k',
  'Ahead a b i,Pair a b i q,More q','Ahead b a i,Pair a b i q,Less q',
  'Prior a b j,Ahead a b i,Earlier i j','Prior b a j,Ahead a b i,Earlier i j'
],[
  'Wins a b i,Ahead a b i,!Prior a b i',
  'Lost b,Wins a b i'
],[
  'Selected a,Eligible a,!Lost a'
]])
function rank(eligible,levels,c,build){
  const ids=eligible.map(([a])=>a),rows=[],Pair=[]
  const Next=levels.slice(1).map((x,i)=>[levels[i],x])
  for(const p of levels){
    const gates=ids.map(a=>build(a,p))
    for(const [i,a] of ids.entries()){
      rows.push([a,p,gates[i]])
      for(let j=0;j<i;j++)Pair.push([a,ids[j],p,c.cmp(gates[i],gates[j])])
    }
  }
  const {tests:{More,Less},value}=c.solve()
  const proof=choose({Eligible:eligible,Next,Pair,More,Less})
  return {proof,scores:rows.map(([a,p,g])=>[a,p,...value(g)])}
}
export function priorities({options,results,hard,holds,levels,terms}){
  names(levels)
  const legal=norms({options,results,hard,holds,permit:options})
  const c=exact()
  const cells=terms.map(([a,p,v])=>{
    if(!options.includes(a)||!levels.includes(p))throw Error('contribution')
    return [a,p,c.input(v)]
  })
  return {legal,...rank(legal('Admissible'),levels,c,(a,p)=>
    cells.filter(([b,q])=>a===b&&p===q).reduce((sum,[,,v])=>c.add(sum,v),c.input(zero)))}
}

const cover=program([[
  'Observed a s,Count a s q,More q',
  'RawGap a,Arm a,Weight s q,!Listed a s',
  'HasData a,Observed a s',
  'RawMissing,RawGap a',
  'Positive s,Weight s q,More q',
  'Population,Positive s',
],[
  'NoData,Arm a,!HasData a',
  'Missing a s,Positive s,Arm a,!Observed a s',
  'Unstable a s,Positive s,Arm a,!Stable a s',
  'After s,Positive s,!Pre s',
  'AnyGap a,Missing a s','AnyGap a,Unstable a s','AnyGap a,Arm a,After s',
  'AnyGap a,Arm a,!Comparable',
  'Invalid,Range q,More q'
],[
  'Blocked,AnyGap a',
  'Empty,Ready,!Population',
  'Term a s,Arm a,Positive s,!AnyGap a,!Invalid'
],[
  'Eligible a,Arm a,Population,!Blocked,!Invalid',
  'Raw a,Arm a,Trials,!Invalid,!RawMissing,!NoData'
]])
// effects : lignes [action, strate, numérateur signé, dénominateur positif].
// trials : succès et effectif naturel, y compris 0/0 pour une strate sans essai.
export function standardize({arms,target,pre,stable,comparable,kind,rows}){
  if(!['effects','trials'].includes(kind)||!arms.length)throw Error('type')
  const trial=kind==='trials',strata=target.map(([s])=>s)
  names(strata)
  const b=binaryCircuit(),seen=new Set(),Range=[],Observed=[]
  const Weight=target.map(([s,w])=>[s,b.ask(b.word(w),b.zero)])
  const total=b.sum(target.map(([,w])=>b.word(w)))
  const pool=arms.map(a=>{
    const data=rows.filter(([x])=>a===x)
    return [a,b.sum(trial?data.map(([,,n])=>b.word(n)):[]),b.sum(data.map(([,,,d])=>b.word(d)))]
  })
  for(const [a,s,n,d] of rows){
    const key=JSON.stringify([a,s])
    if(!arms.includes(a)||!strata.includes(s)||seen.has(key))throw Error('cellule')
    seen.add(key)
    if(trial)Range.push([b.ask(b.word(n),b.word(d))])
    else if(!/^-?[01]+$/.test(n)||!d.includes('1'))throw Error('effet')
    Observed.push([a,s,b.ask(b.word(d),b.zero)])
  }
  const {order,output}=b.run(),{More}=signs(order)
  const proof=cover({Trials:trial?[[]]:[],Weight,Count:Observed,Listed:rows.map(([a,s])=>[a,s]),Arm:names(arms),
    Pre:names(pre),Stable:stable,Comparable:comparable===true?[[]]:[],Range,More,Ready:[[]]})
  const read=g=>output.get(g).replace(/^0+(?=.)/,'')
  const c=exact()
  const adjusted=rank(proof('Eligible'),['target'],c,a=>{
    let sum=c.input(zero)
    for(const [x,s] of proof('Term')){
      if(x!==a)continue
      const [,,n,d]=rows.find(([y,t])=>x===y&&s===t)
      const [,w]=target.find(([t])=>s===t)
      sum=c.add(sum,c.mul(c.input([n,d]),c.input([w,'1'])))
    }
    return c.mul(sum,c.input(['1',read(total)]))
  })
  const r=exact()
  const raw=trial?rank(proof('Raw'),['pool'],r,a=>{
    const [,n,d]=pool.find(([x])=>x===a)
    return r.input([read(n),read(d)])
  }):null
  return {proof,adjusted,raw}
}
