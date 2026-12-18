// B228. E11-02, E11-03, E19-10.
import {calculus} from './calcul-ga02.mjs'
import {dimensions} from './equations-ga01.mjs'
import {zero,one} from './rationnels-ga02.mjs'
import {natural} from './echelle-ga06.mjs'
import {cardinal} from './contraintes-ga01.mjs'
import {program} from './strates.mjs'

const pivot=program([[
  'Negative i,Cell i i q,Less q',
  'Null i,Cell i i q,Equal q',
  'BadRow i j,Null i,Cell i j q,!Equal q',
  'Available i,Cell i i q,More q',
  'Later i,Available i,Available j,Before j i'
],['Use i,Available i,!Later i']])
// Chaque colonne de coordonnées est le numérateur divisé par la racine du radicand.
export function realize({squared,dimension,distinct=false}){
  natural(dimension)
  const n=squared.length
  if(!n||squared.some(row=>row.length!==n))throw Error('table')
  const c=calculus(),d=squared.map(row=>row.map(c.scalar)),checks=[],Before=[]
  d.forEach((row,i)=>row.forEach((x,j)=>{
    if(i===j)checks.push([i,j,c.cmp(x,c.zero),['Equal']])
    if(i<j){
      Before.push([i,j])
      checks.push([i,j,c.cmp(x,d[j][i]),['Equal']],[i,j,c.cmp(x,c.zero),distinct?['More']:['Equal','More']])
    }
  }))
  const gram=d.map((row,i)=>row.map((x,j)=>c.sub(c.add(d[0][i],d[0][j]),x)))
  const r=c.solve(),invalid=checks.filter(([,,q,allow])=>!allow.includes(r.order.get(q)))
  if(invalid.length)return {status:'impossible',invalid}
  let table=gram.map(row=>row.map(r.value)),scale=['10','1']
  const columns=[]
  for(;;){
    const b=calculus(),Cell=[]
    table.forEach((row,i)=>row.forEach((x,j)=>Cell.push([i,j,b.cmp(b.scalar(x),b.zero)])))
    const {Equal,More,Less}=b.solve().tests
    const p=pivot({Cell,Before,Equal,More,Less})
    if(p('Negative').length||p('BadRow').length)return {status:'impossible',table,proof:p,columns}
    if(!p('Use').length)break
    const [[k]]=p('Use'),a=calculus(),w=table[k].map(a.scalar),v=w[k]
    const rad=a.mul(a.scalar(scale),v)
    const next=table.map((row,i)=>row.map((x,j)=>a.sub(a.mul(v,a.scalar(x)),a.mul(w[i],w[j]))))
    const out=a.solve()
    scale=out.value(rad)
    columns.push({pivot:k,numerators:table[k],radicand:scale})
    table=next.map(row=>row.map(out.value))
  }
  const a=calculus(),q=a.cmp(a.scalar([cardinal(columns),'1']),a.scalar(dimension))
  return {status:a.solve().order.get(q)==='More'?'dimension':'realized',minimum:columns.length,columns}
}

function solve(matrix,target){
  return dimensions({inputs:matrix[0].map((_,i)=>[String(i),matrix.map(row=>row[i])]),target})
}
const indices=(n,row)=>row.every(x=>Number.isSafeInteger(x)&&x>=0&&x<n)
const polygon=program([[
  'Link i j,Bar i j','Link j i,Bar i j',
],[
  'Missing i j,Boundary i j,!Link i j',
  'Mixed,Side i j q,More q,Side k l r,Less r',
  'Flat,Side i j q,Equal q',
  'Cross i j k l,Link i k,Link j l,Before i j,Before j k,Before k l'
],[
  'Fail,Missing i j','Fail,Mixed','Fail,Flat','Fail,Cross i j k l'
],[
  'Convex,Ready,!Fail'
]])
// Les sommets sont dans l'ordre du bord pour le certificat de rigidité finie.
export function rigidity({points,bars}){
  const n=points.length
  if(!n||bars.some(e=>e.length!==2||!indices(n,e)||e[0]===e[1]))throw Error('barre')
  const c=calculus(),v=points.map(x=>c.vec(x)),Before=[],Side=[],Boundary=[]
  const axes=v.map(x=>c.minus(x,v[0]).map(a=>c.cmp(a,c.zero)))
  const rows=bars.map(([i,j])=>{
    const a=c.minus(v[i],v[j])
    return v.flatMap((_,k)=>k===i?a:k===j?a.map(c.neg):[c.zero,c.zero])
  })
  for(let i=0;i<n;i++){
    const j=(i+1)%n
    Boundary.push([i,j])
    for(let k=0;k<n;k++){
      if(i<k)Before.push([i,k])
      if(k!==i&&k!==j)Side.push([i,k,c.cmp(c.det(c.minus(v[j],v[i]),c.minus(v[k],v[i])),c.zero)])
    }
  }
  const r=c.solve(),proof=polygon({Bar:bars,Before,Boundary,Side,...r.tests,Ready:n>=3?[[]]:[]})
  // Supprimer la translation et une composante non nulle de la rotation.
  const locked=[0,1]
  for(const [i,[x,y]] of axes.entries()){
    if(r.order.get(x)!=='Equal'){locked.push(2*i+1);break}
    if(r.order.get(y)!=='Equal'){locked.push(2*i);break}
  }
  // Les trois contraintes de repère ont des pivots unitaires.
  const gauge=locked.map(i=>v.flatMap((_,j)=>[2*j,2*j+1].map(k=>i===k?one:zero)))
  const matrix=[...gauge,...rows.map(row=>row.map(r.value))]
  const fit=solve(matrix,matrix.map(()=>zero)),degrees=fit.kernel.length
  return {proof,fit,degrees,finite:proof('Convex').length?
    {degrees,unique:fit.status==='unique'}:null}
}

// Énergie de Dirichlet, chaque arête de poids positif ou nul est comptée une fois.
export function extend({size,width=1,edges,anchors}){
  if(!natural(size)||!natural(width))throw Error('taille')
  const fixed=new Map(anchors)
  if(fixed.size!==anchors.length||!indices(size,[...fixed.keys()])||
    anchors.some(([,v])=>v.length!==width))throw Error('ancrage')
  const c=calculus(),vertices=Array.from({length:size},(_,i)=>i)
  const lap=vertices.map(()=>vertices.map(()=>c.zero))
  for(const [x,y,w] of edges){
    if(!indices(size,[x,y]))throw Error('sommet')
    const g=c.natural(c.scalar(w))
    for(const [i,j] of [[x,y],[y,x]]){
      lap[i][i]=c.add(lap[i][i],g)
      lap[i][j]=c.sub(lap[i][j],g)
    }
  }
  const r=c.solve()
  const system=lap.map((row,i)=>fixed.has(i)?vertices.map(j=>i===j?one:zero):row.map(r.value))
  const fits=Array.from({length:width},(_,k)=>solve(system,vertices.map(i=>fixed.has(i)?fixed.get(i)[k]:zero)))
  const values=vertices.map(i=>fits.map(f=>f.particular[i]))
  const d=calculus(),U=values.map(row=>row.map(d.scalar))
  const energy=d.sum(edges.map(([i,j,w])=>{
    const delta=d.minus(U[i],U[j])
    return d.mul(d.scalar(w),d.dot(delta,delta))
  }))
  return {values,kernel:fits[0].kernel,unique:fits[0].status==='unique',energy:d.solve().value(energy)}
}
