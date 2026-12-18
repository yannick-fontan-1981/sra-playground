// E7-01. Les adresses sont locales à la règle et à l'exemple.
// La copie conserve les positions et permute les arcs dans la seule prémisse.
import {positions,different} from './termes.mjs'
import {replayPositions} from './generalise.mjs'
import {program} from './strates.mjs'
import {take} from './machines-gi02.mjs'

const versions=program([[
  'Version k,Original k','Version k,Copy k',
  'Arc k a i b,Version k,Edge a i b,Below a',
  'Arc k a i b,Original k,Edge a i b,Top a',
  'Arc k a i b,Copy k,Edge a i b,Top a,Swap j l,Ne i j,Ne i l',
  'Arc k a j b,Copy k,Edge a i b,Top a,Swap i j',
  'Arc k a i b,Copy k,Edge a j b,Top a,Swap i j',
  'Active k,Version k,Run k'
]])
const application=program([[
  // Une seule occurrence cible par variable, même si elle est répétée.
  'Scan v i,Var x v,First i',
  'Scan v j,Scan v i,Next i j,Fun i f',
  'Scan v j,Scan v i,Next i j,Var i w,Distinct v w',
  'Image v a,Yes,Scan v i,Var i v,At i v a',
  'Node i g i,HeadFun i f,HeadTag g,Yes',
  'Node i g a,HeadVar i v,Image v a,FactTag g',
  'Root g a,Head i,Node i g a',
  'Arc g a k h b,HeadEdge a k i,Node i h b,HeadTag g,Yes',
  'Live g a,Root g a','Live h b,Arc g a k h b',
  'Arc g a k g b,Live g a,FactTag g,Edge a k b',
  'Label g a f,Live g a,HeadTag g,HeadFun a f',
  'Label g a f,Live g a,FactTag g,Fun a f'
]])
export function reify({premise,head,swap},facts,run=[]){
  const a=positions(premise),h=positions(head)
  if(a.Bind.length||h.Bind.length||!Array.isArray(premise)||
    swap.length!==2||!swap.every(i=>Number.isSafeInteger(i)&&i>=0&&i<premise.length-1)||
    swap[0]===swap[1]||h.Var.some(([,v])=>!a.Var.some(([,w])=>v===w))||
    !run.every(k=>k===0||k===1))throw Error('règle ou activation invalide')
  const syntax=versions({Original:[[0]],Copy:[[1]],Top:[[0]],Below:a.Node.slice(1),Edge:a.Edge,
    Swap:[swap],Ne:different(a.Edge.map(([,i])=>i)),Run:run.map(k=>[k])})
  const results=[]
  for(const [k] of syntax('Active'))for(const [j,fact] of facts.entries()){
    const input=positions(premise,fact)
    const arcs=syntax('Arc').filter(([v])=>k===v).map(([,x,i,y])=>[x,i,y])
    const factRoot=input.Root[1][1]
    input.Edge=[...arcs,...input.Edge.filter(([x])=>x>=factRoot)]
    const {proof}=replayPositions(input)
    const p=application({...take(proof,'At Yes First Next Fun Var Distinct Edge'),
      HeadFun:h.Fun,HeadVar:h.Var,HeadEdge:h.Edge,Head:[[0]],HeadTag:[[0]],FactTag:[[1]]})
    results.push({version:k,fact:j,proof:p,match:proof})
  }
  return {syntax,premise:a,head:h,results}
}
