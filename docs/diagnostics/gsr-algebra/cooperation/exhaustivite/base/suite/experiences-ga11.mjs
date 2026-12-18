// B204. T08. Deux hypothèses simples aux frontières, arrêt séquentiel.
import {program} from './strates.mjs'
import {names} from './archive.mjs'
import {natural} from './echelle-ga06.mjs'
import {binaryCircuit,signs} from './ratios-binaires.mjs'
import {interact} from './essais-ga08.mjs'

const stop=program([[
  'Invalid,Read i a v,!Bit v',
  'Upper,Up q,More q','Upper,Up q,Equal q',
  'Lower,Down q,More q','Lower,Down q,Equal q'
],[
  'High,Upper,!Invalid','Low,Lower,!Invalid',
  'Request a,Probe a,!Upper,!Lower,!Invalid',
  'Forecast a v,Request a,Bit v'
]])
// Chaque ligne [échecs, succès] a la même masse totale. Risques 1/A et 1/B.
export function repeat(io,{probe,low,high,A,B,limit}){
  names([probe])
  if([low,high].some(t=>t.length!==2||t.some(x=>!/^0*1[01]*$/.test(x))))throw Error('hypothèses')
  const v=binaryCircuit(),p=low.map(v.word),q=high.map(v.word)
  const eq=v.ask(v.sum(p),v.sum(q)),above=v.ask(q[1],p[1])
  const risks=[A,B].map(x=>v.ask(v.word(x),v.word('1')))
  const {order}=v.run()
  if(order.get(eq)!=='Equal'||[above,...risks].some(i=>order.get(i)!=='More'))throw Error('bornes')
  return interact(io,{menu:[[probe,1]],limit,reset:true},Read=>{
    const c=binaryCircuit(),unit=c.word('1')
    // Le produit vide vaut un. Une lecture hors alphabet invalide le préfixe.
    const product=row=>Read.filter(([,,x])=>x===0||x===1)
      .reduce((g,[,,x])=>c.times(g,c.word(row[x])),unit)
    const l=product(low),h=product(high)
    const Up=[[c.ask(h,c.times(c.word(A),l))]],Down=[[c.ask(l,c.times(c.word(B),h))]]
    const {More,Equal}=signs(c.run().order)
    return stop({Probe:[[probe]],Bit:[[0],[1]],Read,Up,Down,More,Equal})
  })
}

// AB08. Un ticket par méthode et des tickets supplémentaires pour la préférée.
// Chaque tirage externe précède son essai. Un refus n'est jamais un échec mesuré.
const lottery=program([[
  'Map i t a,Round i j f,Base t a',
  'Map i t f,Round i j f,Bonus t',
  'Asked i,Read i a v',
  'Visit i a,Read i d t,Draw d,Map i t a',
  'Known i,Visit i a',
  'Sample i a v,Visit i a,Round i j f,Read j a v,Bit v',
  'Seen a,Sample i a v',
  'Favored i a,Visit i a,Round i j a',
  'Hit i a,Sample i a v,One v',

  'Done j,Round i j f,Sample i a v',
  'Begin z,Zero z','Begin j,Done j'
],[
  'Ordinary i a,Hit i a,!Favored i a',
  'Extra i a,Hit i a,Favored i a',
  'Invalid,Read i a t,Draw a,!Known i',
  'Invalid,Round i j f,Read j a v,!Bit v',
  'Request d,Begin h,Step h i,Draw d,!Asked i',
  'Request a,Visit i a,Round i j f,!Asked j',
  'Unseen a,Base t a,!Seen a',
  'Complete,Last j,Done j',
  'Forecast a v,Request a,Base t a,Bit v',
  'Forecast d t,Request d,Draw d,Map i t a'
]])

export function explore(io,{methods,favorites,bonus,limit}){
  const draw='@draw'
  names([draw,...methods])
  if(!favorites.length||favorites.some(a=>!methods.includes(a)))throw Error('méthode')
  const Base=methods.map((a,i)=>[i,a]),Bonus=Array.from({length:natural(bonus)},(_,i)=>[methods.length+i])
  const Round=favorites.map((a,h)=>[2*h+1,2*h+2,a])
  const menu=[[draw,1,[...Base,...Bonus].map(([t])=>t)],...methods.map(a=>[a,1])]
  const trial=interact(io,{menu,limit},Read=>lottery({Read,Base,Bonus,Round,Draw:[[draw]],
    Step:favorites.map((_,h)=>[2*h,2*h+1]),Zero:[[0]],Last:[[2*favorites.length]],Bit:[[0],[1]],One:[[1]]}))
  const c=binaryCircuit(),count=rows=>c.sum(rows.map(()=>c.word('1')))
  const p=trial.proof,d=count([...Base,...Bonus]),k=count([[],...Bonus]),den=c.times(count(Round),k)
  const prop=p('Visit').map(([i,a])=>[i,a,count(p('Map').filter(([j,,b])=>i===j&&a===b))])
  const estimates=p('Complete').flatMap(()=>methods.map(a=>{
    const hits=op=>count(p(op).filter(([,b])=>a===b))
    return [a,c.times(d,c.plus(c.times(k,hits('Ordinary')),hits('Extra')))]
  }))
  const out=c.run().output
  return {...trial,propensities:prop.map(([i,a,g])=>[i,a,out.get(g),out.get(d)]),
    estimates:estimates.map(([a,g])=>[a,out.get(g),out.get(den)])}
}
