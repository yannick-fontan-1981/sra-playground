// B222. E20-03 et E20-04. Poids naturels binaires par ligne comme en B219.
import {program} from './strates.mjs'
import {names} from './archive.mjs'
import {binaryCircuit} from './ratios-binaires.mjs'
import {aggregate} from './processus-ga01.mjs'
import {policies} from './risque-ga01.mjs'
import {dimensions} from './equations-ga01.mjs'
import {calculus} from './calcul-ga02.mjs'
import {natural} from './echelle-ga06.mjs'
import {interrupted} from './logique-gi01.mjs'

const trim=x=>x.replace(/^0+(?=.)/,'')
const integer=w=>[w,'1']
function matrix(states,weights){
  const {transitions}=aggregate({states,blocks:states,weights})
  const totals=states.map(x=>trim(transitions.find(([a])=>a===x)[2][1]))
  const c=binaryCircuit(),values=[...new Set(totals)]
  const product=skip=>values.filter(x=>x!==skip).map(c.word).reduce(c.times,c.word('1'))
  const denominator=product(),gates=weights.map((row,i)=>row.map(w=>c.times(c.word(w),product(totals[i]))))
  const {output}=c.run(),read=g=>trim(output.get(g))
  return {den:read(denominator),rows:gates.map(row=>row.map(read))}
}
function multiply(left,right){
  const c=binaryCircuit(),den=c.times(c.word(left.den),c.word(right.den))
  const entries=left.rows.map(row=>row.map((_,j)=>c.sum(row.map((x,k)=>
    c.times(c.word(x),c.word(right.rows[k][j]))))))
  const {output}=c.run(),read=g=>trim(output.get(g))
  return {den:read(den),rows:entries.map(row=>row.map(read))}
}
function positive(rows){
  const c=binaryCircuit(),tests=rows.map(row=>row.map(x=>c.ask(c.word(x),c.zero)))
  const {order}=c.run()
  return tests.map(row=>row.map(q=>order.get(q)==='More'))
}
const classify=program([[
  'Path i i,State i','Path i j,Edge i j','Path i k,Path i j,Edge j k',
  'Together i j,Path i j,Path j i',
  'Earlier i,Together i j,Before j i'
],[
  'Transient i,Path i j,!Path j i'
],[
  'Class i,State i,!Transient i,!Earlier i',
  'Member i j,Class i,Together i j'
]])
function classes(states,rows){
  const State=names(states),Before=[],Edge=[]
  positive(rows).forEach((row,i)=>row.forEach((ok,j)=>{
    if(i<j)Before.push([states[i],states[j]])
    if(ok)Edge.push([states[i],states[j]])
  }))
  const p=classify({State,Before,Edge})
  return p('Class').map(([x])=>p('Member').filter(([a])=>a===x).map(([,y])=>states.indexOf(y)))
}
// L'état supplémentaire tire la loi initiale. Un seul choix d'action.
function hit(matrix,start,target,budget){
  const labels=start.map((_,i)=>String(i)),moves=[]
  const rows=[...matrix.rows,start]
  positive(rows).forEach((row,i)=>row.forEach((ok,j)=>{
    if(ok)moves.push([labels[i]??'initial','go',labels[j],rows[i][j]])
  }))
  return policies({states:[...labels,'initial'],actions:['go'],moves,start:'initial',
    goals:target.map(i=>labels[i])},budget)
}
function linear(ids,coefficients,constants){
  const c=calculus()
  const cols=ids.map(i=>ids.map(j=>coefficients(c,i,j)))
  const rhs=ids.map(i=>constants(c,i)),r=c.solve()
  const result=dimensions({inputs:cols.map((v,i)=>[String(ids[i]),v.map(r.value)]),target:rhs.map(r.value)})
  if(result.status!=='unique')throw Error('système singulier')
  return result.particular
}
function invariant(m,ids){
  const pi=linear(ids,(c,i,j)=>j===ids[0]?c.one:
    c.sub(i===j?c.scalar(integer(m.den)):c.zero,c.scalar(integer(m.rows[i][j]))),
    (c,j)=>j===ids[0]?c.one:c.zero)
  return m.rows.map((_,i)=>pi[ids.indexOf(i)]??['0','1'])
}
const assess=program([[
  'Different k i,Check k i q,!Equal q',
  'Oscillates,Different k i',
  'Changes i,Step i q,!Equal q'
],[
  'Converges,Ready,!Oscillates','Moving,Changes i'
],[
  'Stationary,Ready,!Moving'
]])
export function longRun({states,weights,initial},budget=4096){
  const m=matrix(states,weights),n=states.length
  if(initial.length!==n||!positive([initial])[0].some(Boolean))throw Error('départ')
  const row={den:'1',rows:[initial]},after=multiply(row,m).rows[0]
  const c=calculus(),v=x=>c.scalar(integer(x)),Check=[],Step=[],components=[],phases=[]
  states.forEach((x,i)=>Step.push([x,c.cmp(c.mul(v(initial[i]),v(m.den)),v(after[i]))]))
  let power=m
  for(let k=1;k<=n;k++){
    if(k>1)power=multiply(power,m)
    const blocks=classes(states,power.rows)
    // Les classes sont identiques si aucune classe fermée ne s'est scindée.
    if(k>1&&blocks.length===components.length)continue
    for(const ids of blocks){
      const a=hit(power,initial,ids,budget)
      if(!a.proof)return interrupted
      const mass=a.chances[0][1],members=ids.map(i=>states[i])
      if(k===1)components.push({members,mass,law:invariant(m,ids)})
      else{
        const b=hit(power,after,ids,budget)
        if(!b.proof)return interrupted
        const shifted=b.chances[0][1]
        Check.push([k,members[0],c.cmp(c.scalar(mass),c.scalar(shifted))])
        phases.push({k,members,mass,shifted})
      }
    }
  }
  const mean=states.map((_,i)=>c.sum(components.map(x=>c.mul(c.scalar(x.mass),c.scalar(x.law[i])))))
  const r=c.solve(),proof=assess({Check,Step,Equal:r.tests.Equal,Ready:[[]]})
  const average=mean.map(r.value)
  return {status:'complete',components,phases,proof,average,limit:proof('Converges').length?average:null}
}

export function passage({states,weights,start,goals,horizon},budget=4096){
  natural(horizon);names(goals)
  if(!states.includes(start)||goals.some(x=>!states.includes(x)))throw Error('état')
  const m=matrix(states,weights),indices=goals.map(x=>states.indexOf(x))
  const initial=states.map(x=>x===start?'1':'0')
  const result=hit(m,initial,indices,budget)
  if(!result.proof)return interrupted
  const p=result.proof,fair=!!p('Fair').length,bounded=!!p('Bounded').length
  let mean=null
  if(fair){
    const ids=p('Live').filter(([,x])=>x!=='initial').map(([,x])=>Number(x))
    const delays=linear(ids,(c,i,j)=>c.sub(i===j?c.scalar(integer(m.den)):c.zero,
      c.scalar(integer(m.rows[j][i]))),c=>c.scalar(integer(m.den)))
    mean=goals.includes(start)?['0','1']:delays[ids.indexOf(states.indexOf(start))]
  }
  // Une première entrée retire la masse avant le pas suivant.
  let row={den:'1',rows:[initial]},cumulative='0'
  const first=[]
  for(let t=0;t<=horizon;t++){
    const c=binaryCircuit(),mass=c.sum(indices.map(i=>c.word(row.rows[0][i])))
    const sum=c.plus(mass,c.times(c.word(cumulative),c.word(m.den)))
    const {output}=c.run()
    cumulative=trim(output.get(sum))
    first.push([trim(output.get(mass)),row.den])
    if(t<horizon){
      row.rows[0]=row.rows[0].map((w,i)=>indices.includes(i)?'0':w)
      row=multiply(row,m)
    }
  }
  return {status:'complete',proof:p,first,byHorizon:[cumulative,row.den],eventual:result.chances[0][1],
    bounded,mean:fair?mean:'infinite'}
}
