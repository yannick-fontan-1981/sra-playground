// B231. E21-07. Projection de Fourier-Motzkin avec multiplicateurs.
import {calculus} from './calcul-ga02.mjs'
import {ratios} from './reperes-ga01.mjs'
import {compact} from './regions-ga02.mjs'
import {minimize} from './contraintes-ga01.mjs'
import {natural} from './echelle-ga06.mjs'
import {program} from './strates.mjs'
import {interrupted} from './logique-gi01.mjs'

const partition=program([[
  'Keep i,Test i q,Equal q',
  'Lower i,Test i q,Less q',
  'Combine i j,Test i q,More q,Lower j'
]])
const terminal=program([[
  'Conflict i,Check i q p,Equal q,Less p',
  'Upper i,Check i q p,More q'
]])
const scalar=x=>Number.isSafeInteger(x)?[x.toString(2),'1']:x
const normalized=rows=>ratios(rows).map(compact)
function project(rows,budget){
  const c=calculus(),Test=rows.map(([a],i)=>[i,c.cmp(c.scalar(a),c.zero)])
  const p=partition({Test,...c.solve().tests})
  const retained=p('Keep').map(([i])=>rows[i].slice(1)),both=p('Combine')
  if(retained.length+both.length>budget)return null
  const d=calculus()
  const newRows=both.map(([i,j])=>{
    const x=rows[i].map(d.scalar),y=rows[j].map(d.scalar)
    return x.slice(1).map((a,k)=>d.sub(d.mul(x[0],y[k+1]),d.mul(y[0],a)))
  })
  const r=d.solve()
  return {rows:[...retained,...newRows.map(row=>row.map(r.value).map(compact))],
    lower:p('Lower').map(([i])=>rows[i])}
}
// Remontée sur les bornes inférieures, présentes grâce à -x_i <= 0.
function lift(layers,z,homogeneous){
  const suffix=[z]
  for(const lower of layers.slice().reverse()){
    const c=calculus(),v=suffix.map(c.scalar)
    const data=lower.map(row=>{
      const b=homogeneous?c.zero:c.scalar(row[1+v.length])
      return [c.sub(b,c.dot(row.slice(1,1+v.length).map(c.scalar),v)),c.scalar(row[0])]
    })
    const r=c.solve(),bounds=normalized(data.map(row=>row.map(r.value)))
    const d=calculus(),gates=bounds.map((x,i)=>[i,d.neg(d.scalar(x))])
    const [[index]]=minimize(d,gates).proof('Optimal')
    suffix.unshift(bounds[index])
  }
  return suffix.slice(0,-1)
}
export function linearProgram({A,b,c},budget=4096){
  natural(budget)
  const n=c.length,m=A.length
  if(!n||m!==b.length||A.some(row=>row.length!==n))throw Error('dimension')
  const t=calculus(),objective=c.map(x=>t.neg(t.scalar(x)))
  for(const row of A)row.forEach(t.scalar)
  b.forEach(t.scalar)
  const v=t.solve()
  // Colonnes restantes, z, second membre, coefficients des m contraintes initiales.
  let rows=[...A.map((row,i)=>[...row,0,b[i],...A.map((_,j)=>+(i===j))]),
    ...c.map((_,i)=>[...c.map((_,j)=>i===j?-1:0),0,0,...A.map(()=>0)]),
    [...objective.map(v.value),1,0,...A.map(()=>0)]].map(row=>row.map(scalar))
  const layers=[]
  for(let i=0;i<n;i++){
    const step=project(rows,budget)
    if(!step)return interrupted
    layers.push(step.lower);rows=step.rows
  }
  const d=calculus(),Check=rows.map(([a,b],i)=>[i,d.cmp(d.scalar(a),d.zero),d.cmp(d.scalar(b),d.zero)])
  const {Equal,Less,More}=d.solve().tests,p=terminal({Check,Equal,Less,More})
  if(p('Conflict').length){
    const [[i]]=p('Conflict')
    return {status:'infeasible',dual:rows[i].slice(2),bound:rows[i][1]}
  }
  const upper=p('Upper')
  if(!upper.length)return {status:'unbounded',point:lift(layers,0,false),ray:lift(layers,1,true)}
  const bounds=normalized(upper.map(([i])=>[rows[i][1],rows[i][0]])),e=calculus()
  const [[k]]=minimize(e,bounds.map((x,i)=>[i,e.scalar(x)])).proof('Optimal')
  const row=rows[upper[k][0]],dual=normalized(row.slice(2).map(x=>[x,row[0]]))
  return {status:'optimal',point:lift(layers,bounds[k],false),value:bounds[k],dual}
}
