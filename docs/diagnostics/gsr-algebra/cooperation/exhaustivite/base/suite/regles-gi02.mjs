// B141. Les règles à interpréter sont des données, jamais du texte passé
// à program(). Chaque occurrence est indexée par règle, littéral, argument.
import {program} from './strates.mjs'
import {names} from './archive.mjs'

export function ruleTables({domain,rules}, positive=false) {
  names(domain)
  const constants = new Set(domain), arity = new Map()
  const raw = {Base:[[0]],Rule:[],VarNext:[],VarEnd:[],BodyNext:[],End:[],
    ArgNext:[],ArgEnd:[],Fixed:[],Variable:[],Head:[],Pos:[],Neg:[]}
  const dependency = {Positive:[],Negative:[]}
  function atom(r,j,tuple,local) {
    if (!Array.isArray(tuple) || !tuple.length) throw Error('atome invalide')
    const [p,...terms] = tuple
    if (typeof p !== 'string' || !p || (arity.has(p) && arity.get(p)!==terms.length))
      throw Error('prédicat ou arité invalide')
    arity.set(p,terms.length)
    terms.forEach((term,i) => {
      raw.ArgNext.push([r,j,i,i+1])
      if (constants.has(term)) raw.Fixed.push([r,j,i+1,term])
      else {
        if (!term || typeof term.var !== 'string' || !term.var || Object.keys(term).length!==1)
          throw Error('terme hors domaine')
        if (!local.has(term.var)) local.set(term.var,local.size+1)
        raw.Variable.push([r,j,i+1,local.get(term.var)])
      }
    })
    raw.ArgEnd.push([r,j,terms.length])
    return p
  }
  for (const [r,rule] of rules.entries()) {
    const {head,body=[],not=[]} = rule
    if (!Array.isArray(body) || !Array.isArray(not) || (positive && not.length) ||
        Object.keys(rule).some(k => !['head','body','not'].includes(k))) throw Error('règle invalide')
    const local = new Map(), p = atom(r,0,head,local)
    raw.Rule.push([r])
    raw.Head.push([r,p])
    let j=0
    for (const [literals,sign,dep] of [[body,raw.Pos,dependency.Positive],[not,raw.Neg,dependency.Negative]]) {
      for (const literal of literals) {
        const q = atom(r,++j,literal,local)
        raw.BodyNext.push([r,j-1,j])
        sign.push([r,j,q])
        dep.push([p,q])
      }
    }
    raw.End.push([r,j])
    raw.VarEnd.push([r,local.size])
    for (let i=0;i<local.size;i++) raw.VarNext.push([r,i,i+1])
  }
  const predicates = [...arity.keys()]
  return {raw:{...raw,First:domain.slice(0,1).map(x=>[x]),Last:domain.slice(-1).map(x=>[x]),
    Next:domain.slice(1).map((x,i)=>[domain[i],x])},
    dependency:{...dependency,Pred:predicates.map(p=>[p]),Zero:[[0]],Bound:[[predicates.length]],
      Up:predicates.map((_,i)=>[i,i+1])},
    order:rules.slice(1).map((_,i)=>[i,i+1])}
}

// Profondeur maximale en arêtes négatives, tronquée à |Pred|.
const classify = program([[
  'Min p z,Pred p,Zero z',
  'Min p i,Positive p q,Min q i',
  'Min p j,Negative p q,Min q i,Up i j',
  'Higher p i,Min p j,Up i j',
  'Invalid,Min p n,Bound n'
],['Level p i,Min p i,!Higher p i,!Invalid']])

// Compteur en base |domaine|. Seules les adresses d'affectations sont créées.
export const instantiate = program([[
  'Row r z,VarEnd r z,Base z',
  'Row r z,Rule r,First v,Base z',
  'Digit r z i v,Base z,VarNext r h i,First v',
  'Carry r a i,Row r a,Base z,VarNext r z i',
  'Carry r a j,Carry r a i,Digit r a i v,Last v,VarNext r i j',
  'Advance r a i w,Carry r a i,Digit r a i v,Next v w',
  'Link r a +a,Advance r a i w',
  'Row r b,Link r a b',
  'Digit r b i w,Link r a b,Advance r a i w',
  'Digit r b i v,Link r a b,Carry r a i,Digit r a i u,Last u,First v',
  'Copy r a j,Advance r a i w,VarNext r i j',
  'Copy r a j,Copy r a i,VarNext r i j',
  'Digit r b i v,Link r a b,Copy r a i,Digit r a i v',
  'Term r a j i x,Row r a,Fixed r j i x',
  'Term r a j i x,Variable r j i v,Digit r a v x',
  'Literal r j p,Pos r j p',
  'Literal r j p,Neg r j p',
  'Agree r a j s b z,Literal r j p,Head s p,Row r a,Row s b,Base z',
  'Agree r a j s b i,Agree r a j s b h,ArgNext r j h i,Base z,Term r a j i x,Term s b z i x',
  'Match r a j s b,Agree r a j s b n,ArgEnd r j n',
  'Tuple r a i x,Term r a z i x,Base z',
  'Plus r j,Pos r j p',
  'Minus r j,Neg r j p',
  'Start r a z,Row r a,Base z',
  'Stop r a n,Row r a,End r n',
  'Step r i j,BodyNext r i j'
]],{successor:true})

const output = [
  'Answer r a p,Proved r a,Head r p',
  'Value r a i x,Proved r a,Tuple r a i x'
]
const forward = program([[
  'Prefix r a z,Start r a z',
  'Satisfied r a j,Match r a j s b,Proved s b',
  'Prefix r a j,Prefix r a i,Step r i j,Satisfied r a j',
  'Proved r a,Prefix r a n,Stop r a n',
  ...output
]])

// Les instances servent aussi d'horloge. À chaque tour, preuve simultanée
// des deux bits. Une négation lit uniquement la réponse finale d'un rang inférieur.
const stratified = program([[
  'Earlier r a r b,Link r a b',
  'Earlier r a r c,Earlier r a r b,Link r b c',
  'Prior r s,Order r s',
  'Prior r t,Prior r s,Order s t',
  'Earlier r a s b,Prior r s,Row r a,Row s b',
  'Middle r a t c,Earlier r a s b,Earlier s b t c',
  'HasBefore r a,Earlier s b r a',
  'HasAfter r a,Earlier r a s b',
  'Rank r l,Head r p,Level p l',
  'Same r s,Rank r l,Rank s l',
  'Clock t u,Row t u'
],[
  'First t u,Clock t u,!HasBefore t u',
  'Last t u,Clock t u,!HasAfter t u',
  'Next t u v w,Earlier t u v w,!Middle t u v w',
  'Outside r s,Rank r i,Rank s j,!Same r s',
  'Skip r a j s b,Row r a,Step r i j,Row s b,!Match r a j s b'
],[
  'Off t u r a,First t u,Row r a',
  'On v w r a,Next t u v w,Success t u r a',
  'Off v w r a,Next t u v w,Failure t u r a',
  'Proved r a,Last t u,Success t u r a',
  'Rejected r a,Last t u,Failure t u r a',
  'True t u r a j,Match r a j s b,Same r s,On t u s b',
  'True t u r a j,Match r a j s b,Outside r s,Proved s b,Clock t u',
  'Clear t u r a j s b,Skip r a j s b,Clock t u',
  'Clear t u r a j s b,Match r a j s b,Same r s,Off t u s b',
  'Clear t u r a j s b,Match r a j s b,Outside r s,Rejected s b,Clock t u',
  'None t u r a j s b,First s b,Clear t u r a j s b',
  'None t u r a j s b,None t u r a j h i,Next h i s b,Clear t u r a j s b',
  'False t u r a j,Last s b,None t u r a j s b',
  'Ok t u r a j,Plus r j,True t u r a j',
  'Ok t u r a j,Minus r j,False t u r a j',
  'Failure t u r a,Plus r j,False t u r a j',
  'Failure t u r a,Minus r j,True t u r a j',
  'Prefix t u r a z,Clock t u,Start r a z',
  'Prefix t u r a j,Prefix t u r a i,Step r i j,Ok t u r a j',
  'Success t u r a,Prefix t u r a n,Stop r a n',
  ...output
]])

export function consequences(spec, {positive=false, budget=Number.MAX_SAFE_INTEGER}={}) {
  const {raw,dependency,order} = ruleTables(spec,positive)
  const levels = positive ? null : classify(dependency)
  if (levels?.('Invalid').length) return {status:'not-stratifiable'}
  const g = instantiate(raw,budget)
  if (g.interrupted) return {status:'interrupted'}
  const input = {Start:g('Start'),Stop:g('Stop'),Step:g('Step'),Match:g('Match'),
    Head:g('Head'),Tuple:g('Tuple')}
  const proof = positive ? forward(input) : stratified({...input,Level:levels('Level'),
    Order:order,Row:g('Row'),Link:g('Link'),Plus:g('Plus'),Minus:g('Minus')})
  return {status:'complete',proof,levels}
}
