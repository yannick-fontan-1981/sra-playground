// J01, AB03 et AB05. Traces fermées de B162, une décision par essai.
import {program} from './strates.mjs'
import {audit} from './audit-gi03.mjs'
import {take} from './machines-gi02.mjs'
import {names} from './archive.mjs'
import {geometry} from './reperes-ga01.mjs'

const assess=program([['Read i r,Criterion i r b'],[
  'Comparable i j,Compare i j,Pair i j',
  'Missing i j r,Comparable i j,Weight r w,!Read i r',
  'Missing i j r,Comparable i j,Weight r w,!Read j r',
  'Part i j r x y w,Comparable i j,Weight r w,Criterion i r x,Criterion j r y',
  'Unavailable i j,Compare i j,!Pair i j',
  'Blocked i m a,Call i m v c,Need i m a,!Have i a',
  'Absent i m,Blocked i m a',
  'Different i j,Decision i a,Decision j b,!Decision j a',
  'Invalid i,Absent i m',
  'Context i l,Run i a b g c,Run l a b f c,!Run l a b g c',
  'Mismatch i l,Context i l,Method i m v,!Method l m v',
  'Incomplete i j,Missing i j r'
],[
  'Complete i j,Comparable i j,!Incomplete i j',
  'Test i j m v c,Call i m v c,Remove i j m v,!Invalid i,!Invalid j,Decision i a,Decision j b',
  'Changed i j m,Test i j m v c,Different i j',
  'Unchanged i j m,Test i j m v c,!Different i j',
  'Useful i j m r d,Changed i j m,Gain i j r s d,Positive s',
  'Cross m v n w r i j k h s d,Square i j k h m n,Interaction i j k h r s d,Method i m v,Method i n w,!Invalid i,!Invalid j,!Invalid k,!Invalid h',
  'Hidden m n r i j k h s d,Cross m v n w r i j k h s d,Gain i j r z z,Gain i k r z z,Zero z,!Zero s',
  'Repeat m v n w r i l s t,Cross m v n w r i j k h s d,Cross m v n w r l u o p t e,Context i l,!Mismatch i l,!Mismatch l i',
  'Reproduced m v n w r i l s,Repeat m v n w r i l s s,!Zero s',
  'Mixed m v n w r i l,Repeat m v n w r i l s t,Positive s,Negative t'
]])
export function contributions(view,scale,criteria){
  names(criteria.map(([id])=>id))
  const base=audit(view,scale)
  const data=view.tables('Run Method Compare Criterion Call Need Have Decision')
  for(const [,w] of criteria)if(!Number.isSafeInteger(w)||w<0)throw Error('poids')
  for(const {tables:t} of view.visible){
    if(t?.Run){
      const budget=t.Run[0][3]
      if(!Number.isSafeInteger(budget)||budget<0||t.Score?.[0][0]>budget)throw Error('budget')
      if(t.Decision?.length>1)throw Error('décision')
      names((t.Criterion??[]).map(([r])=>r))
      names((t.Call??[]).map(([m])=>m))
      for(const [,b] of t.Criterion??[])if(![0,1].includes(b))throw Error('critère')
      for(const [m,v,c] of t.Call??[])if(!t.Method.some(([n,w])=>m===n&&v===w)||
        !Number.isSafeInteger(c)||c<0||!t.Need||!t.Have)throw Error('invocation')
    }else if(t&&['Call','Decision','Compare','Criterion','Score'].some(k=>k in t))throw Error('essai absent')
  }
  const proof=assess({...data,...take(base,'Pair Square Remove Gain Interaction'),Weight:criteria,
    Zero:[[0]],Positive:[[1]],Negative:[[-1]]})
  const c=geometry(),parts=proof('Part').map(([i,j,r,x,y,w])=>
    [i,j,r,c.mul(c.scalar(w),c.sub(c.scalar(x),c.scalar(y)))])
  const sums=proof('Complete').map(([i,j])=>[i,j,parts.filter(([a,b])=>i===a&&j===b)
    .reduce((s,[,,,v])=>c.add(s,v),c.zero)])
  const r=c.solve()
  return {proof,base,parts:parts.map(([i,j,k,v])=>[i,j,k,r.value(v)]),
    totals:sums.map(([i,j,v])=>[i,j,r.value(v)])}
}
