import assert from 'node:assert/strict'
import {checker,queue} from './juge-gt01.mjs'
import {checkDefinition} from './definitions-gt01.mjs'

const ids=queue.batches[0],original=checker(ids),projected=checker(ids,true)
const empty={Mieux:[],Appel:[],Requis:[],Fourni:[]}
const two=[0,1],both=[[0],[1]]
const pairs=two.flatMap(x=>two.map(y=>[x,y]))
const triples=pairs.flatMap(x=>two.map(y=>[...x,y]))
const subset=(rows,k)=>rows.filter((_,i)=>k>>i&1)
const different=new Set()
let instances=0,safe=0,uniform=0,contrastOnly=0

// Juge ensembliste direct. Aucun appel au noyau ni au programme de contrôle.
function judge(domain,t,project){
  const {Modèle,Observé,Permis,Défini,Mieux,Appel,Requis,Fourni}=t
  const has=(rows,...args)=>rows.some(row=>args.every((x,i)=>x===row[i]))
  const accepts=(m,e,v)=>has(Permis,m,e,v)
  const covers=(m,e)=>has(project?Permis:Défini,m,e)
  const gap=[],bad=[]
  for(const [e,v] of Observé)for(const m of domain){
    if(!covers(m,e))gap.push([e,v,m])
    else if(!accepts(m,e,v))bad.push([e,v,m])
  }
  const good=Modèle.filter(([m])=>!bad.some(row=>row[2]===m))
  const maxima=rows=>rows.filter(([m])=>rows.every(([n])=>!has(Mieux,n,m)))
  const ready=good.filter(([m])=>has(Appel,m)&&Requis.every(([p,r])=>p!==m||has(Fourni,p,r)))
  const contrast=[]
  for(const [m] of good)for(const [n] of good)for(const e of domain){
    if(covers(m,e)&&covers(n,e))for(const v of domain)
      if(accepts(m,e,v)!==accepts(n,e,v))contrast.push([m,n,e,v])
  }
  return {K01:[good],K02:[gap,bad],L01:[maxima(good)],U04:[maxima(ready)],
    V02:[good,good,contrast],V07:[Modèle.length&&!good.length?[[]]:[]]}
}

function check(domain,t,compile=true){
  const {Modèle,Observé,Permis,Défini}=t
  const a=judge(domain,t,false),b=judge(domain,t,true)
  const delta=ids.filter(id=>JSON.stringify(a[id])!==JSON.stringify(b[id]))
  const result=checkDefinition({Modèle,Observé,Permis,Défini})
  assert.equal(result('Ici').length,Number(!delta.length))
  const exact=domain.every(m=>domain.every(e=>
    Défini.some(([x,y])=>x===m&&e===y)===Permis.some(([x,y])=>x===m&&e===y)))
  assert.equal(result('ToutesObservations').length,Number(exact))
  if(exact){uniform++;assert.equal(delta.length,0)}
  if(!delta.length)safe++
  if(delta.length&&!delta.includes('K02')){assert.deepEqual(delta,['V02']);contrastOnly++}
  for(const id of delta)different.add(id)
  if(compile){
    original.verify(domain,t,a)
    projected.verify(domain,t,b)
  }
  instances++
  return {a,b,delta,result}
}

// Rejouer les six contre-exemples exacts de B244, y compris les tables absentes.
for(const {id,diagnostic} of queue.inventory.filter(x=>x.diagnostic)){
  const example=diagnostic.example
  const t=Object.fromEntries(Object.entries({...empty,Modèle:[],Observé:[],Permis:[],Défini:[]})
    .map(([name])=>[name,example.present.includes(name)?[Array(originalArity(name)).fill(0)]:[]]))
  const {a,b}=check([0],t)
  assert.deepEqual(a[id].map(rows=>!!rows.length),example.original)
  assert.deepEqual(b[id].map(rows=>!!rows.length),example.normalized)
}
function originalArity(name){
  return name==='Permis'?3:['Modèle','Appel'].includes(name)?1:2
}

const base={...empty,Modèle:both,Défini:[[0,0],[1,0]],Observé:[],Permis:[[0,0,0]]}
const lost=check(two,base)
assert.deepEqual(lost.delta,['V02'])
assert.deepEqual(lost.result('Perdu'),[[0,1,0,0]])
const extra=check(two,{...base,Défini:[[1,0]],Permis:[[0,0,0],[1,0,1]]})
assert.deepEqual(extra.result('Ajoute'),[[0,1,0,0],[1,0,0,1]])
const hidden=check(two,{...base,Modèle:[[0]]})
assert.deepEqual(hidden.delta,[])
assert.equal(hidden.result('ToutesObservations').length,0)
assert.throws(()=>checkDefinition({Modèle:[],Observé:[],Permis:[]}),/manquante/)
const procedures={...base,Permis:[[0,0,0],[1,0,0]],Appel:both,Requis:[[0,1]],Mieux:[[0,1]]}
assert.deepEqual(check(two,procedures).a.U04,[[[1]]])
assert.deepEqual(check(two,{...procedures,Fourni:[[0,1]]}).a.U04,[[[0]]])
const tie=check(two,{...procedures,Mieux:[],Fourni:[[0,1]]})
assert.deepEqual(tie.a.U04,[both])
assert.deepEqual(tie.a.L01,[both])
const reject=check(two,{...procedures,Observé:[[0,1]]})
assert.deepEqual(reject.a.V07,[[[]]])
assert.deepEqual(check(two,{...base,Modèle:[]}).a.V07,[[]])
const mixed=check(two,{...procedures,Observé:[[0,1]],Permis:[[0,0,0],[1,0,1]]})
assert.deepEqual(mixed.a.L01,[[[1]]])
assert.deepEqual(mixed.a.V07,[[]])

// Une paire entièrement réfutée peut encore laisser un troisième candidat.
const third=check([0,1,2],{...procedures,Modèle:[...both,[2]],Observé:[[0,1]]})
assert.deepEqual(third.a.V02,[[[2]],[[2]],[]])
assert.deepEqual(third.a.V07,[[]])
const targeted={instances,safe,uniform,contrastOnly}
safe=uniform=contrastOnly=0

// Épuiser uniquement les tables dont dépend la garde. Échantillon B23 déterministe.
let exhaustive=0
for(let m=0;m<4;m++)for(let d=0;d<16;d++)for(let p=0;p<256;p++){
  let allSafe=true
  for(const x of [-1,0,1])for(const y of [-1,0,1]){
    const Observé=[[0,x],[1,y]].filter(([,v])=>v>=0)
    const {delta,result}=check(two,{...empty,Modèle:subset(both,m),Défini:subset(pairs,d),Permis:subset(triples,p),Observé},exhaustive%2053===0)
    allSafe&&=!delta.length
    if(x===1&&y===1)assert.equal(result('ToutesObservations').length,Number(allSafe))
    exhaustive++
  }
}
assert.equal(exhaustive,147456)
assert.deepEqual(different,new Set(ids))
assert(contrastOnly>0&&safe>uniform)
console.log(JSON.stringify({instances,targeted,exhaustive:{cases:exhaustive,safe,uniform,contrastOnly},
  original:original.counts,projected:projected.counts,changed:ids}))
