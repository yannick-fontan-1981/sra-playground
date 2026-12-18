// B156. Chaque acte a les champs de B138 (id, version, scope, revision),
// un type et des arguments lexicaux. Aucune conclusion n'est un événement.
import {archive,archiveRules,names,name} from './archive.mjs'
import {program} from './strates.mjs'
import {quantify} from './quantification-ga04.mjs'

const journal=program([[...archiveRules,
  'At e t,OriginOf e v s t',
  'Earlier e f,At e t,At f u,Before t u',
  'Assertion e x q,Visible e,Assert e x q',
  'Default e p,Assertion e x q,Scale q p,Stronger p q',
  'Cancel e p f,Default e p,Perhaps f e p,Earlier e f',
  'Cancel e p f,Default e p,Assertion f x p,Assertion e x q,Earlier e f',
  'Cancelled e p,Cancel e p f',
  // Une proposition, une mention et un accord ont des identités différentes.
  'Offer e k v a,Visible e,Propose e k v a',
  'Superseded e,Offer e k v a,Offer f k w b,Earlier e f',
  'Mention e f a,Offer e k v x,Cite f e a,Earlier e f',
  'Request e f a,Offer e k v x,Question f e a,Earlier e f',
  'Vote e a f,Offer e k v x,Accept f e a,Earlier e f',
  'Vote e a f,Offer e k v x,Withdraw f e a,Earlier e f',
  'Stale f,Vote e a f,Vote e a g,Earlier f g',
  // Force, rôles et épisodes de réalisation.
  'Commit e a b p,Visible e,Promise e a b p',
  'Potential e a b p,Visible e,May e a b p',
  'Directive e a b p,Visible e,Order e a b p',
  'Actor e a p,Commit e a b p','Actor e a p,Potential e a b p','Actor e b p,Directive e a b p',
  'StartEvidence h e,Visible e,Begin e h',
  'Activity h e,Visible e,Progress e h',
  'Culmination h e,Visible e,Finish e h',
  'Interruption h e,Visible e,Abort e h',
  'Started h,StartEvidence h e','Started h,Activity h e',
  'Started h,Culmination h e','Started h,Interruption h e',
  'Terminal h e,Culmination h e','Terminal h e,Interruption h e',
  'Conflict h,Culmination h e,Interruption h f',
  'Conflict h,Terminal h e,Activity h f,Earlier e f',
  'Conflict h,Terminal h e,StartEvidence h f,Earlier e f',
  'Conflict h,Activity h e,StartEvidence h f,Earlier e f',
  'Conflict h,StartEvidence h e,StartEvidence h f,Earlier e f',
  'Conflict h,Terminal h e,Terminal h f,Earlier e f',
  // Le mode est celui du témoin. Un nouveau relais passe à l'indirect.
  'Trace e e x a k,Visible e,Source e x a k',
  'Expected f r x a k l,Translate f e y b l m,Earlier e f,Trace e r x a k',
  'Expected f r x a k l,Relay f e y b l m,Earlier e f,Trace e r x a u,Indirect k',
  'Render f r x a l m,Expected f r x a k l,Marker l m k',
  'CanRender f,Render f r x a l m',
  'Trace f r x a k,Translate f e x a l m,Expected f r x a k l,Marker l m k',
  'Trace f r x a k,Relay f e x a l m,Expected f r x a k l,Marker l m k',
  'Known e,Trace e r x a k',
  'Origin e r,Trace e r x a k',
  'Link f e,Translate f e x a l m','Link f e,Relay f e x a l m',
  'Supported f,Link f e,Earlier e f,Known e',
  'Self e e,Visible e'
],[
  'Implicature e p,Default e p,!Cancelled e p',
  'Current e k v,Offer e k v a,!Superseded e',
  'Concurrent e,Current e k v,Current f k w,!Self e f',
  'Consent e a,Vote e a f,Accept f e a,!Stale f',
  'Revoked e a,Vote e a f,Withdraw f e a,!Stale f',
  'Completed h,Culmination h e,!Conflict h',
  'Stopped h,Interruption h e,!Conflict h',
  'Achieved e h,Completed h,Episode h a p,Actor e a p,Culmination h f,Earlier e f',
  'Fulfilled e h,Achieved e h,Commit e a b p',
  'MissingOrigin f,Visible f,Link f e,!Supported f',
  'MarkerGap f,Supported f,!CanRender f',
  'Unfaithful f,CanRender f,!Known f'
],[
  'Outstanding e a,Current e k v,Party a,!Consent e a',
  'Outstanding e a,Current e k v,Revoked e a',
  'Pending e,Outstanding e a',
  'Open h,Started h,!Stopped h,!Completed h,!Conflict h'
],[
  'Common e k v,Current e k v,!Pending e,!Concurrent e'
]])

const arities={Assert:2,Perhaps:2,Propose:3,Cite:2,Question:2,Accept:2,Withdraw:2,
  Promise:3,May:3,Order:3,Begin:1,Progress:1,Finish:1,Abort:1,Source:3,Translate:5,Relay:5}
const modes=['direct','reported']
export function acts(spec){
  const {facts}=archive(spec)
  const {events,parties,episodes=[],markers=[],scale=[],quantifiers}=spec
  const Party=names(parties)
  if(!Party.length||spec.closed!==true)throw Error('registre public incomplet')
  const episodeNames=episodes.map(([h])=>h)
  names(episodeNames)
  if(!episodes.every(([h,a,p,...r])=>!r.length&&name(a)&&name(p)))throw Error('épisode invalide')
  const keys=new Set()
  for(const [l,m,k,...r] of markers){
    const id=JSON.stringify([l,m])
    if(r.length||!name(l)||!name(m)||keys.has(id)||!modes.includes(k))throw Error('marqueur ambigu')
    keys.add(id)
  }
  const rows=Object.fromEntries(Object.keys(arities).map(k=>[k,[]]))
  const qs=quantifiers?.formulas.map(([q])=>q)??[]
  if(!scale.every(r=>r.length===2&&r.every(q=>qs.includes(q))))throw Error('échelle inconnue')
  for(const {id,kind,args} of events){
    if(!Object.hasOwn(arities,kind)||!Array.isArray(args)||args.length!==arities[kind]||!args.every(name))
      throw Error('acte invalide')
    const [x,y,z]=args
    if((['Begin','Progress','Finish','Abort'].includes(kind)&&!episodeNames.includes(x))||
      (kind==='Source'&&!modes.includes(z))||
      (kind==='Propose'&&!parties.includes(z))||
      (['Accept','Withdraw','Question','Cite'].includes(kind)&&!parties.includes(y))||
      (['Assert','Perhaps'].includes(kind)&&!qs.includes(y)))throw Error('argument hors domaine')
    rows[kind].push([id,...args])
  }
  const Stronger=quantifiers?quantify(quantifiers)('Stronger'):[]
  return journal({...facts,...rows,Party,Episode:episodes,Marker:markers,Scale:scale,Stronger,Indirect:[['reported']]})
}
