// B207. K06 et E5-07. Poids entiers relatifs, symboles discrets.
import {program} from './strates.mjs'
import {binaryCircuit,signs} from './ratios-binaires.mjs'
import {observe} from './canaux-ga09.mjs'
import {tuples} from './motifs-gi06.mjs'
import {interrupted} from './logique-gi01.mjs'
import {names} from './archive.mjs'

const nat=x=>typeof x==='string'&&/^[01]+$/.test(x)
const pos=x=>nat(x)&&x.includes('1')
const key=JSON.stringify
const status=program([[
  'Empty,Prior q,Equal q',
  'Impossible,Prior q,More q,NoMatch',
  'Defined,Prior q,More q,!NoMatch'
]])
export function bayes(rows){
  // [hypothèse, poids, masse du constat, masse du complément]
  if(rows.some(([,,y,n])=>!nat(y)||!nat(n)||!pos(y+n)))throw Error('vraisemblance')
  const signals=['yes','no'],c=binaryCircuit()
  const priors=rows.map(([x,p])=>[x,p])
  const test=c.ask(c.sum(priors.map(([,p])=>c.word(p))),c.zero)
  const {More,Equal}=signs(c.run().order)
  const r=observe({signals,priors,reading:'yes',support:rows.flatMap(([x])=>signals.map(s=>[x,s])),
    law:rows.flatMap(([x,,y,n])=>[[x,'yes',y],[x,'no',n]])})
  return {posterior:r.posterior,proof:status({More,Equal,Prior:[[test]],NoMatch:r.proof('Impossible')})}
}

const contrast=program([[
  'Witness h,Compare h q,Less q','Witness h,Compare h q,More q',
  'Distinct,Witness h'
],[
  'Equivalent,Ready,!Distinct'
]])
export function repetitions({signals,models,horizon},budget=4096){
  // models : [nom, poids, masses alignées sur signals]
  names(signals);names(models.map(([x])=>x))
  if(!models.some(([,w])=>pos(w))||models.some(([,w,m])=>!nat(w)||m.length!==signals.length||
    !m.every(nat)||!m.some(pos))||horizon<1)throw Error('modèle')
  const words=tuples(signals,horizon,budget)
  if(!words)return interrupted
  const c=binaryCircuit(),unit=c.word('1'),product=xs=>xs.reduce(c.times,unit)
  const prior=models.map(([,w])=>c.word(w)),total=c.sum(prior)
  const sums=models.map(([,,m])=>c.sum(m.map(c.word)))
  const cells=models.map(([,,m],i)=>m.map(x=>product([c.word(x),...sums.filter((_,j)=>j!==i)])))
  const mixed=signals.map((s,j)=>c.sum(cells.map((r,i)=>c.times(prior[i],r[j]))))
  const power=(g,n)=>product(Array.from({length:n},()=>g))
  const denominator=power(c.times(total,product(sums)),horizon)
  const scale=power(total,horizon-1),Compare=[],gates=[]
  for(const [h] of words.Row){
    const indices=words.Digit.filter(([x])=>x===h).map(([,,s])=>signals.indexOf(s))
    const joint=row=>product(indices.map(j=>row[j]))
    const fixed=c.times(scale,c.sum(cells.map((r,i)=>c.times(prior[i],joint(r)))))
    const fresh=joint(mixed)
    Compare.push([h,c.ask(fixed,fresh)])
    gates.push([h,fixed,fresh])
  }
  const {order,output}=c.run(),{Less,More}=signs(order)
  return {status:'complete',proof:contrast({Compare,Less,More,Ready:[[]]}),words,
    masses:gates.map(([h,x,y])=>[h,output.get(x),output.get(y),output.get(denominator)])}
}

// E5-03, E24-02. Sur une loi close, il suffit de contrôler les cellules
// du support positif. Le produit des marginales a aussi une masse totale de 1.
const test=program([[
  'Empty,Total q,Equal q','Defined,Total q,More q',
  'Counter i,Cell i q,More q','Counter i,Cell i q,Less q',
  'Dependent,Counter i'
],[
  'Independent,Defined,!Dependent',
  'Predict,Defined,!Dependent'
]])
const induced=program([[
  'Induced,BeforeIndependent,AfterDependent',
  'Removed,BeforeDependent,AfterIndependent'
]])
function law(rows,query){
  const c=binaryCircuit(),sum=f=>c.sum(rows.filter(f).map(([,m])=>c.word(m)))
  const total=sum(()=>true),n=query.length
  const totalTest=c.ask(total,c.zero)
  const power=Array.from({length:n-1},()=>total).reduce(c.times,c.word('1'))
  const cells=new Map([...rows.map(([x])=>x),query].map(x=>[key(x),x]))
  const tuples=[...cells.values()],Cell=[]
  const gates=tuples.map((xs,i)=>{
    const joint=sum(([ys])=>key(xs)===key(ys))
    const marginals=xs.map((x,j)=>sum(([ys])=>ys[j]===x))
    const product=marginals.reduce(c.times)
    Cell.push([i,c.ask(c.times(joint,power),product)])
    return [joint,product]
  })
  const den=c.times(total,power)
  const {order,output}=c.run()
  const proof=test({Total:[[totalTest]],Cell,...signs(order)})
  const [j,p]=gates[tuples.indexOf(query)]
  return {proof,tuples,actual:proof('Defined').map(()=>[output.get(j),output.get(total)]),
    predicted:proof('Predict').map(()=>[output.get(p),output.get(den)])}
}
export function selection({rows,query}){
  // [vecteur, masse, sélection effective]
  if(!query.length||rows.some(([x,,keep])=>x.length!==query.length||typeof keep!=='boolean')||
    [query,...rows.map(([x])=>x)].some(xs=>xs.some(x=>typeof x!=='string')))throw Error('vecteur')
  const before=law(rows,query),after=law(rows.filter(([,,keep])=>keep),query)
  const proof=induced({BeforeIndependent:before.proof('Independent'),AfterDependent:after.proof('Dependent'),
    BeforeDependent:before.proof('Dependent'),AfterIndependent:after.proof('Independent')})
  return {before,after,proof}
}
