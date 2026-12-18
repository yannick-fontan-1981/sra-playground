// B195. D10 et W09. Un instantané complet par décision, avant le service.
import {program} from './strates.mjs'
import {names} from './archive.mjs'
import {recall} from './memoire-gi03.mjs'
import {ticks} from './correspondances-gi01.mjs'
import {scale,natural,arithmetic} from './echelle-ga06.mjs'

const queue=program([[
  'Earlier e f,Frame e i,Frame f j,Before i j',
  'Between e f,Earlier e g,Earlier g f',
  'By e e,Frame e i','By e f,Earlier e f',
  'End e x,Cancel e x','End e x,Served e x',
  'Superseded r e x,Register r x,Earlier r t,By t e,End t x',
  'Superseded r e x,Register r x,Earlier r t,By t e,Register t x',
  'Blocked e x,Frame e t,Need x p,!Fact e p',
  'Blocked e x,Frame e t,Avoid x p,Fact e p',
  'Ahead i j,Order i j','Ahead i k,Ahead i j,Order j k',
  'Affordable e x,Cost x c,Room e c',
  'Old i,Threshold i','Old j,Old i,Tick i j',
  'Past e,Earlier e f'
],[
  'Prev e f,Earlier e f,!Between e f',
  'Pending r e x,Register r x,By r e,!Superseded r e x',
  'Ready r e x,Pending r e x,!Blocked e x',
  'Since r r z,Frame r i,Zero z',
  'Since r f j,Since r e i,Prev e f,Tick i j',
  'Eligible r e x,Ready r e x,Affordable e x',
  'Deferred r e x,Ready r e x,!Affordable e x',
  'Age e x i,Ready r e x,Since r e i',
  'Alert e x i,Age e x i,Old i',
  'Prior r f x,Prev e f,Ready r e x',
  'Outranked e x,Eligible r e x,Eligible s e y,Earlier s r',
  'Outranked e x,Eligible r e x,Eligible r e y,Index i y,Index j x,Ahead i j',
  'Current e,Frame e t,!Past e'
],[
  'Wake e x,Ready r e x,!Prior r e x',
  'Pick e x,Eligible r e x,!Outranked e x',
  'Next x,Current e,Pick e x'
]])
export function schedule(view,{tasks,threshold}){
  const ids=tasks.map(t=>t.id)
  names(ids)
  const {Window,Register,Cancel,Served,Fact}=view.tables('Window Register Cancel Served Fact')
  names(Window.map(([e])=>e))
  const time=new Map(view.p('OriginOf').map(([e,v,s,t])=>[e,t]))
  const Frame=Window.map(([e])=>[e,time.get(e)])
  if(new Set(Frame.map(([,t])=>t)).size!==Frame.length)throw Error('instant simultané')
  for(const [e,x] of [...Register,...Cancel,...Served])
    if(!ids.includes(x)||!Window.some(([f])=>e===f))throw Error('intention')
  return queue({Frame,Register,Cancel,Served,Fact,Before:view.p('Before'),Threshold:[[natural(threshold)]],
    Cost:tasks.map(t=>[t.id,natural(t.cost)]),Room:Window.flatMap(([e,n])=>scale(n).Unit.map(([c])=>[e,c])),
    Need:tasks.flatMap(t=>(t.need??[]).map(p=>[t.id,p])),Avoid:tasks.flatMap(t=>(t.avoid??[]).map(p=>[t.id,p])),
    Tick:ticks(Frame.length),Zero:[[0]],Index:ids.map((x,i)=>[i,x]),Order:ticks(ids.length-1)})
}

// S04 et AB09. Les candidats et la référence partagent le même quantum.
const assess=program([[
  ...arithmetic,
  'Option e c r,Reference e c r','Option e c r,Candidate e c r',
  'Total e d,Option e c r,Add c r d',
  'Known e,Total e d',
  'Dominated e,Total e d,Total f g,Less g d',
  'Any,Total e d'
],[
  'Over e,Option e c r,!Known e',
  'Best e d,Total e d,!Dominated e',
  'Advantage e g,Candidate e c r,Total e d,Reference f a b,Total f k,Add d g k,Less d k',
  'Tied e,Candidate e c r,Total e d,Reference f a b,Total f d',
  'Prefer e,Best e d,Candidate e c r,Reference f a b,!Known f',
  'Prefer e,Best e d,Advantage e g',
  'Keep e,Best e d,Reference e a b',
  'Impossible,Zero z,!Any'
]])
const pair=program([[
  'Base e x b c r,Focus e,Trial e x b c r,Stalled e',
  'Earlier i j,Step i j','Earlier i k,Earlier i j,Step j k',
  'Reference e c r,Base e x b c r',
  'Candidate f d v,Base e x b c r,Trial f x k d v,Earlier b k',
  'Has,Reference e c r'
],[
  'Unknown,Focus e,!Has'
]])
export function review(view,{focus,levels,limit}){
  const {Trial,Stalled}=view.tables('Trial Stalled')
  names(Trial.map(([id])=>id))
  names(levels)
  for(const [,x,b,c,r] of Trial){
    natural(c);natural(r)
    if(!levels.includes(b))throw Error('niveau')
  }
  const pairs=pair({Trial,Stalled,Focus:[[focus]],Step:levels.slice(1).map((y,i)=>[levels[i],y])})
  if(pairs('Unknown').length)return {status:'unknown',pairs}
  return {status:'complete',pairs,proof:assess({...scale(limit),Reference:pairs('Reference'),Candidate:pairs('Candidate')})}
}
const retrieve=program([[
  'Matched e c r,Estimate e q c r,Question q',
  'Candidate e c r,Matched e c r,Recall e',
  'Filtered e,Matched e c r,!Recall e',
  'Irrelevant e,Estimate e q c r,!Question q'
]])
export function recallCost(view,{question,direct,limit,policy={}}){
  const {Estimate}=view.tables('Estimate')
  const Question=names([question])
  names(Estimate.map(([id])=>id))
  for(const [,,c,r] of Estimate){natural(c);natural(r)}
  const eligible=retrieve({Question,Estimate,Recall:recall(view,policy)('Recall')})
  const proof=assess({...scale(limit),Reference:[[0,0,natural(direct)]],Candidate:eligible('Candidate')})
  return {eligible,proof}
}
