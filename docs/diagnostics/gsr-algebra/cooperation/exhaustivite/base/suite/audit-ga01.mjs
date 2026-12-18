// B207. W04 et E24-04. L'annonce et la prédiction sont antérieures au résultat.
// L'indicateur de sélection enregistre la décision effectivement prise.
import {program} from './strates.mjs'
import {names} from './archive.mjs'
import {binaryCircuit,signs} from './ratios-binaires.mjs'
import {exact,zero} from './rationnels-ga02.mjs'
import {inspect} from './sources-gi05.mjs'

const partition=program([[
  'Hit i,Actual i y,Predicted i y',
  'Member g i,Global g,Actual i y','Member g i,Chosen g,Selected i',
  'Member g i,Bin g p,Confidence i p',
  'Covered g i,Member g i,Hit i'
]])
const judge=program([[
  'Empty g,Mass g q,Equal q','Measured g,Mass g q,More q',
  'Invalid,Range q,More q',
  'Above g,Measured g,Rate g q,More q',
  'Below g,Measured g,Rate g q,Less q',
  'Exact g,Measured g,Rate g q,Equal q',
  'Off g,Bin g p,Above g','Off g,Bin g p,Below g','Error,Off g',
  'Meets g,Above g','Meets g,Exact g',
  'Lost,Global g,Meets g,Chosen h,Below h'
],[
  'Calibrated,Global g,Measured g,!Error,!Invalid'
]])
const canonical=s=>typeof s==='string'&&/^(0|1[01]*)$/.test(s)
export function coverage({cases,unit,threshold}){
  if(!canonical(unit)||unit==='0'||!canonical(threshold))throw Error('échelle')
  names(cases.map(r=>r.id))
  const Global=[['all']],Chosen=[['selected']],c=binaryCircuit()
  const Bin=[...new Set(cases.map(r=>r.confidence))].map(x=>[x,x])
  const Actual=[],Predicted=[],Selected=[],Confidence=[],weights=new Map()
  for(const {id,confidence,mass,prediction,label,selected} of cases){
    if(!canonical(confidence)||typeof selected!=='boolean')throw Error('annonce')
    Actual.push([id,label]);Confidence.push([id,confidence])
    for(const y of prediction)Predicted.push([id,y])
    if(selected)Selected.push([id])
    weights.set(id,c.word(mass))
  }
  const f=partition({Actual,Predicted,Selected,Confidence,Bin,Global,Chosen})
  const Mass=[],Rate=[],Range=[]
  const gates=[['all',threshold],['selected',threshold],...Bin].map(([g,p])=>{
    const sum=k=>c.sum(f(k).filter(([a])=>g===a).map(([,i])=>weights.get(i)))
    const n=sum('Member'),h=sum('Covered')
    Range.push([c.ask(c.word(p),c.word(unit))])
    Mass.push([g,c.ask(n,c.zero)])
    Rate.push([g,c.ask(c.times(h,c.word(unit)),c.times(n,c.word(p)))])
    return [g,h,n]
  })
  const {order,output}=c.run()
  const proof=judge({Global,Chosen,Bin,Range,Mass,Rate,...signs(order)})
  if(proof('Invalid').length)throw Error('hors échelle')
  return {proof,counts:gates.map(([g,h,n])=>[g,output.get(h),output.get(n)])}
}

// AB06. Composantes de filiation commune et familles. Un groupe, une voix.
const components=program([[
  'Linked i j,Family i x,Family j x',
  'Linked i j,Family i x,Family j y,Overlap i j',
  'Linked i k,Linked i j,Linked j k',
  'Missing i,Index i n,!Admit i',
  'Invalid,Missing i',
  'Invalid,Count i q,Equal q','Invalid,Range i q,More q',
  'Earlier i j,Next i j','Earlier i k,Earlier i j,Next j k',
  'Preceded i,Linked j i,Index j x,Index i y,Earlier x y'
],[
  'Gap i j,Index i x,Index j y,!Linked i j,!Independent i j',
  'Unproven,Gap i j',
  'Root i,Index i x,!Preceded i',
  'Active,Index i x'
],[
  'Use r i,Root r,Linked r i,Active,!Unproven,!Invalid',
  'Raw,Active,!Invalid',
  'Ready,Active,!Unproven,!Invalid'
]])

export function reliability(view,{samples,separate=[]}){
  const ids=samples.map(([i])=>i)
  names(ids)
  const p=inspect(view,{separate}),b=binaryCircuit()
  const Index=ids.map((x,i)=>[x,i]),Next=ids.slice(1).map((_,i)=>[i,i+1])
  const Family=p('Artifact').filter(([i])=>ids.includes(i)).map(([i,,f])=>[i,f])
  const Count=samples.map(([i,,n])=>[i,b.ask(b.word(n),b.zero)])
  const Range=samples.map(([i,h,n])=>[i,b.ask(b.word(h),b.word(n))])
  const {More,Equal}=signs(b.run().order)
  const proof=components({Family,Index,Next,Count,Range,More,Equal,Admit:p('Admit'),
    Independent:p('Independent'),Overlap:p('Overlap')})
  const c=binaryCircuit(),total=rows=>[1,2].map(j=>c.sum(rows.map(row=>c.word(row[j]))))
  const all=total(samples)
  const groups=proof('Ready').flatMap(()=>proof('Root').map(([r])=>{
    const members=proof('Use').filter(([x])=>x===r).map(([,i])=>i)
    return [r,...total(samples.filter(([i])=>members.includes(i)))]
  }))
  const count=c.sum(groups.map(()=>c.word('1')))
  const {output}=c.run(),read=g=>output.get(g).replace(/^0+(?=.)/,'')
  const rates=groups.map(([i,h,n])=>[i,read(h),read(n)])
  const balanced=proof('Ready').map(()=>{
    const d=exact(),sum=rates.reduce((g,[,h,n])=>d.add(g,d.input([h,n])),d.input(zero))
    const mean=d.mul(sum,d.input(['1',read(count)]))
    return d.solve().value(mean)
  })
  return {proof,rates,balanced,raw:proof('Raw').map(()=>all.map(read))}
}
