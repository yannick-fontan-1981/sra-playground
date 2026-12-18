// B189. K04, R04 et Y06. Un nœud physique est un départ et un mot d'arcs.
import {program} from './strates.mjs'
import {tuples} from './motifs-gi06.mjs'
import {words} from './trajectoires-gi01.mjs'
import {names} from './archive.mjs'
import {interrupted} from './logique-gi01.mjs'

const tree=program([[
  'At h s z s,Word h n,Zero z,Initial s',
  'At h s j y,At h s i x,Letter h i j e,Edge e x a y,!Goal x',
  'Node h s x,Word h n,At h s n x',
  'Decision h s,Node h s x,Word h n,!Last n,!Goal x',
  'Observe h s i p o,Node h s y,At h s i x,View x p o',
  'Prefix h k z,Decision h s,Node k t y,Zero z',
  'Prefix h k j,Prefix h k i,Letter h i j e,Letter k i j e',
  'Child h s a k,Decision h s,Word h n,Prefix h k n,Letter k n j e,Word k j,Node k s y,Edge e x a y'
],[
  'Distinct h s k t p,Decision h s,Decision k t,Word h n,Word k n,Observe h s i p o,!Observe k t i p o'
]])
const check=program([[
  'Choose q h s a,Slot j h s,Digit q j a',
  'Live q z s,Row q,Zero z,Initial s',
  'Branch q h s a k,Live q h s,Choose q h s a,Child h s a k',
  'Live q k s,Branch q h s a k',
  'Continues q h s,Branch q h s a k',
  'Do q h s p b,Live q h s,Choose q h s a,Project a p b',
  'Fail q,Live q h s,Word h n,Last n,Node h s x,!Goal x'
],[
  'Stuck q h s,Live q h s,Decision h s,!Continues q h s',
  'Leak q h s k t p,Do q h s p b,Live q k t,Decision k t,Word h n,Word k n,!Distinct h s k t p,!Do q k t p b',
  'Bad q,Stuck q h s','Bad q,Leak q h s k t p','Bad q,Fail q'
],[
  'Policy q,Row q,!Bad q',
  'Rule q h s p b,Policy q,Do q h s p b',
  'Cover q h s a k,Policy q,Branch q h s a k',
  'Found,Policy q'
],[
  'Impossible,Zero z,!Found'
]])
// Un agent observe la classe locale de l'état courant, y compris les seules
// livraisons déjà faites. Un résultat d'arc peut être stocké dans l'état cible.
export function policies({states,agents,actions,initial,goals,edges,view,project,horizon},budget=4096){
  names(states);names(agents);names(actions)
  if(!agents.length||!initial.length)throw Error('agents ou départs')
  for(const [domain,table] of [[actions,project],[states,view]]){
    for(const x of domain)for(const p of agents)
      if(table.filter(([y,q])=>x===y&&q===p).length!==1)throw Error('projection incomplète')
    if(table.some(([x,p])=>!domain.includes(x)||!agents.includes(p)))throw Error('projection hors domaine')
  }
  const vectors=actions.map(a=>JSON.stringify(agents.map(p=>project.find(([x,q])=>a===x&&p===q)[2])))
  if(new Set(vectors).size!==actions.length)throw Error('commande ambiguë')
  if([...initial,...goals].some(x=>!states.includes(x))||
    edges.some(([x,a,y])=>!states.includes(x)||!states.includes(y)||!actions.includes(a)))throw Error('transition')
  const Edge=edges.map((r,i)=>[String(i),...r]),w=words(Edge.map(([e])=>e),horizon,budget)
  if(!w)return interrupted
  const Initial=names(initial),Goal=names(goals),Last=[[horizon]]
  const t=tree({...w,Initial,Goal,Edge,View:view,Last})
  const Decision=t('Decision'),Slot=Decision.map(([h,s],i)=>[i+1,h,s])
  // Si aucune commande n'existe, le symbole technique ne possède aucun arc.
  const r=tuples(actions.length?actions:['empty'],Slot.length,budget)
  if(!r)return interrupted
  const proof=check({...r,Slot,Initial,Goal,Last,Decision,Project:project,Word:w.Word,Zero:w.Zero,
    Node:t('Node'),Child:t('Child'),Distinct:t('Distinct')})
  return {status:'complete',tree:t,proof}
}
