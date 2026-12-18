import {program} from './strates.mjs'
import {analyse} from './portee-termes.mjs'
import {name,names} from './archive.mjs'

// Les identités de variables libres sont les clés de coréférence.
// Les arcs et pointeurs des lieurs sont conservés par B109.
const bind=program([[
  'Operator i f,Root k r,First k,Inside r i,Fun i f',
  'Role v,External i v',
  'Known v,Slot v x k',
  'Option v y,Subject v,New y',
  'Option v x,Slot v x k,Fixed k',
  'Option v x,Slot v x k,Flexible k',
  'Option v y,Slot v x k,Flexible k,Old x,New y',
  'Option v y,Slot v x k,Rebind k,Old x,New y',
  'Present v,Option v x',
  'Reading i v x,External i v,Option v x',
  'Same x x,Option v x',
  'Previous i x,External i v,Slot v x k',
  'Previous i x,External i v,Subject v,Old x'
],[
  'Missing v,Role v,!Present v',
  'Unused v,Known v,!Role v',
  'Invalid,Missing v','Invalid,Unused v','Invalid,Subject v,!Role v',
  'Ambiguous v,Option v x,Option v y,!Same x y'
],[
  'Complete,!Invalid'
]])
export function ellipse({term,subject,oldActor,newActor,slots}){
  if(![subject,oldActor,newActor].every(name))throw Error('identité absente')
  names(slots.map(([v])=>v))
  if(!slots.every(([v,x,k,...r])=>!r.length&&v!==subject&&name(x)&&['fixed','flex','bound'].includes(k)))
    throw Error('liaison invalide')
  // Les relations Free et Bound précèdent la substitution de B109.
  // Le second arbre constant ne contribue aucune variable.
  const p=analyse(term,'unit')
  const proof=bind({Root:p('Root'),First:[[0]],Inside:p('Inside'),Fun:p('Fun'),
    External:p('Free'),Slot:slots,Subject:[[subject]],Old:[[oldActor]],New:[[newActor]],
    Fixed:[['fixed']],Flexible:[['flex']],Rebind:[['bound']]})
  return {proof,edges:p('Edge'),bound:p('Bound'),binders:p('Bind'),operators:proof('Operator')}
}

// Un prédicat de groupe et un prédicat de personne ont des sortes disjointes.
// Deux témoins opposés sont signalés au lieu de choisir celui qui arrive en dernier.
const classify=program([[
  'For g p,Group g,Predicate p',
  'Has g,Member g x',
  'Gap g p x,Member g x,Predicate p,!Individual x p',
  'Against g p x,Member g x,Denied x p',
  'Conflict g p x,Member g x,Individual x p,Denied x p',
  'ConflictGroup g p,Collective g p,NotCollective g p',
  'Incomplete g p,Gap g p x',
  'Negative g p,Against g p x',
  'Disputed g p,Conflict g p x'
],[
  'Empty g,Group g,!Has g',
  'Together g p,Collective g p,Has g,!ConflictGroup g p',
  'Each g p,For g p,Has g,!Incomplete g p,!Disputed g p',
  'Refuted g p,Negative g p,!Disputed g p',
  'Unknown g p,Incomplete g p,!Negative g p',
  'GroupUnknown g p,For g p,Has g,!Collective g p,!NotCollective g p'
]])
export function distribution({groups,people,predicates,members,evidence,closed}){
  if(closed!==true)throw Error('composition ouverte')
  names(people)
  const facts={Group:names(groups),Predicate:names(predicates),Member:members,
    Individual:[],Denied:[],Collective:[],NotCollective:[]}
  if(!members.every(r=>r.length===2&&groups.includes(r[0])&&people.includes(r[1])))throw Error('membre invalide')
  for(const [kind,id,p,sign,...rest] of evidence){
    const g=kind==='group'
    if(rest.length||(!g&&kind!=='person')||!(g?groups:people).includes(id)||
      !predicates.includes(p)||![0,1].includes(sign))throw Error('témoignage invalide')
    facts[g?(sign?'Collective':'NotCollective'):(sign?'Individual':'Denied')].push([id,p])
  }
  return classify(facts)
}
