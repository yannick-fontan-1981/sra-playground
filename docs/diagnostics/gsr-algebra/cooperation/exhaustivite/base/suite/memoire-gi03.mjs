// B162. Les tables attachées à un événement sont reçues ensemble.
import {archive,archiveRules,name,names} from './archive.mjs'
import {program} from './strates.mjs'
import {take} from './machines-gi02.mjs'

const read=program([[
  ...archiveRules,
  'Index s l a i v t,OriginOf i v s t,Source i l,Claim i a',
  'Here i s,OriginOf i v s t',
  'Same i i,Visible i'
]])
export function view(spec){
  const {events,scopes}=spec
  const {facts}=archive({...spec,scope:scopes[0]??'empty'})
  const Source=[],Claim=[]
  for(const {id,source,claims=[]} of events){
    if(!name(source))throw Error('source absente')
    Source.push([id,source])
    for(const [a] of names(claims))Claim.push([id,a])
  }
  const p=read({...facts,Scope:names(scopes),Source,Claim})
  // Équijointure par identifiant. Les modules ne voient pas les autres charges utiles.
  const records=new Map(events.map(e=>[e.id,e]))
  const visible=p('Visible').map(([i])=>records.get(i))
  function tables(keys){
    return Object.fromEntries(keys.split(' ').map(k=>[k,visible.flatMap(e=>
      (e.tables?.[k]??[]).map(row=>[e.id,...row]))]))
  }
  // Une table vide d'un recensement fermé doit être explicite.
  function requireTogether(...keys){
    for(const {tables:t={}} of visible)
      if(keys.some(k=>k in t)&&!keys.every(k=>Array.isArray(t[k])))
        throw Error('rapport incomplet '+keys.join('/'))
  }
  return {p,tables,visible,requireTogether}
}
const select=program([[
  'OriginKnown i,Origin i u'
],[
  'Blocked i,Here i s,Source i l,Ban s l',
  'Blocked i,Origin i u,Exclude u',
  'Blocked i,Copy i j,!Visible j',
  'Blocked i,Here i s,!OriginKnown i',
  'Blocked i,Copy i j,Blocked j',
  'Missing i k v,Need i k v,!Context k v',
  'Unsuitable i,Missing i k v'
],[
  'Allowed i s,Here i s,!Blocked i',
  'Recall i,Allowed i s,!Unsuitable i',
  'Earlier i j,Allowed i s,Allowed j s,Step i t a b,Step j u c d,Before t u',
  'Focus i j,Earlier i j,Label j q,Ask q',
  'Span i i,Recall i,Step i t a b',
  'Span i k,Span i j,Follow k j,Earlier j k,Recall k,Step j t a b,Step k u b d',
  'Inside i j,Span i j',
  'Hit i j,Span i j,Step i t a b,Step j u c d,Want a d',
  'Failure i j d r,Span i j,Step i t a b,Step j u c d,Want a z,Failed j z r',
  'Long i j,Hit i j,Hit x y,Inside i x,Inside y j,!Same i x',
  'Long i j,Hit i j,Hit x y,Inside i x,Inside y j,!Same y j'
],[
  'Best i j,Hit i j,!Long i j',
  'Part i j k,Best i j,Span i k,Span k j'
]])
export function recall({p,tables},{ban=[],exclude=[],context=[],ask=[],want=[]}){
  return select({...take(p,'Here Source Visible Same Before'),
    ...tables('Need Copy Origin Step Label Follow Failed'),
    Ban:ban,Exclude:names(exclude),Context:context,Ask:names(ask),Want:want})
}

// Un rapport recense deux instantanés contigus. Les occurrences sont
// uniques dans la portée, les identités de groupe et de membre sont stables.
const lineage=program([[
  'Self x x,Old i x','Self x x,New i x',
  'Arc s x y,Here i s,Link i x y',
  'From s x y,Arc s x y','From s x z,From s x y,Arc s y z',
  'HasChild i x,Link i x y','HasParent i y,Link i x y',
  'Contains i t g m,Member i t g m',
  'Contains i t g n,Contains i t g m,Member i t m n',
  'Persists i g,Group i a g,Group i b g,Side a b',
  'History s g i,Here i s,Group i t g'
],[
  'Born i y,New i y,!HasParent i y',
  'Gone i x,Old i x,!HasChild i x',
  'Split i x,Link i x y,Link i x z,!Self y z',
  'Merge i y,Link i x y,Link i z y,!Self x z',
  'Joined i g m,Persists i g,Side a b,Contains i b g m,!Contains i a g m',
  'Left i g m,Persists i g,Side a b,Contains i a g m,!Contains i b g m'
]])
export function changes({p,tables,requireTogether}){
  requireTogether('Old','New','Link')
  requireTogether('Group','Member')
  return lineage({Here:p('Here'),...tables('Old New Link Member Group'),Side:[[0,1]]})
}

const debt=program([[
  'By t t,Past t','By t u,Before t u,Past u',
  'OnTime s k,Here i s,Due i k t,Here j s,Delivered j k u,By u t',
  'Mature s k t,Here i s,Due i k t,Here j s,Covered j k v,By t v',
  'Late s k t,Here i s,Due i k t,Here j s,Delivered j k u,Before t u,Past u'
],[
  'Fault s k t,Late s k t',
  'Fault s k t,Mature s k t,!OnTime s k',
  'Obligation s k,Fault s k t',
  'Paid s k,Fault s k t,Here j s,Notice j k u,Before t u,Past u'
],[
  'NoReceipt s k,Obligation s k,!Paid s k',
  'Pending s k,NoReceipt s k,Here i s,Covered i k t,Cut t',
  'Unknown s k,Here i s,Due i k t,!OnTime s k,!Obligation s k'
]])
export function repair({p,tables}){
  return debt({...take(p,'Here Past Before Cut'),...tables('Due Delivered Notice Covered')})
}
