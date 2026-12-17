// B106. Adaptateur déclaré. Un graphe fini complet et ses étiquettes
// sont reçus en entrée. Les équations sont construites sans les résoudre.
import {extremes} from './extremes.mjs'
import {range} from './reductions.mjs'

export function graphQueries(successors,labels){
  const n=successors.length,V=range(n)
  if(!n||labels.length!==n||V.some(i=>!Array.isArray(successors[i])||
    ![...successors[i]].every(j=>Number.isInteger(j)&&j>=0&&j<n)))throw Error('graphe')
  if(![...labels].every(v=>v===0||v===1))throw Error('étiquettes')
  const prev=V.map(i=>V.filter(j=>successors[j].includes(i)))
  function solve(size,mode,equation){
    const gates=[['Const',0],['Const',1],...range(size).map(i=>['Var',i])]
    function combine(op,args,empty){
      return args.length?args.reduce((a,b)=>gates.push([op,a,b])-1):empty
    }
    const algebra={any:xs=>combine('Or',xs,0),all:xs=>combine('And',xs,1),x:i=>i+2}
    const outputs=range(size).map(i=>equation(i,algebra))
    return extremes(gates,outputs)[mode]
  }
  const reach=solve(n,'least',(i,{any,x})=>any([labels[i],...successors[i].map(x)]))
  const safe=solve(n,'greatest',(i,{all,x})=>all([1-labels[i],...successors[i].map(x)]))
  // Sans successeur et hors but, l'inévitabilité échoue.
  const must=solve(n,'least',(i,{any,all,x})=>any([labels[i],
    successors[i].length?all(successors[i].map(x)):0]))
  const defence=solve(n,'least',(i,{all,any,x})=>
    all(prev[i].map(j=>any(prev[j].map(x)))))
  // Une commande, transitions potentiellement non déterministes.
  const bisim=solve(n*n,'greatest',(k,{all,any,x})=>{
    const i=Math.floor(k/n),j=k%n
    const match=(a,b)=>all(successors[a].map(s=>any(successors[b].map(t=>x(n*s+t)))))
    return all([Number(labels[i]===labels[j]),match(i,j),match(j,i)])
  })
  return {reach,safe,must,defence,bisim}
}
