import {program} from './strates.mjs'
import {names,name} from './archive.mjs'
import {situations,interpret} from './lectures-ga04.mjs'

const compare=program([[
  'Alternative a v,Source x z,Label x a v',
  'Self v v,Label x a v','Axis a a,Dimension a',
  'Answerable,Source x z',
  'Compatible t x,Source x z,Target t x z',
  'Candidate t,Compatible t x',
  'Represented x,Compatible t x',
  'Missing t x,Parsed t,Source x z,!Target t x z',
  'Extra t x,Parsed t,Target t x z,!Source x z',
  'ForwardFail t,Missing t x','BackwardFail t,Extra t x',
  'Unparsed t,Translation t,!Parsed t','Incomplete,Unparsed t',
  'Focused,Focus a',
  'Eligible x,Anchor x,Source x z'
],[
  'OnlyFor t u x,Compatible t x,Parsed u,!Compatible u x',
  'Choice t u,OnlyFor t u x,OnlyFor u t y',
  'Overlap t u a,OnlyFor t u x,OnlyFor u t y,Label x a v,Label y a v',
  'Ask a,Alternative a v,Alternative a w,!Self v w',
  'Uncovered x,Source x z,!Represented x',
  'Gap,Uncovered x',
  'Entails t,Parsed t,!ForwardFail t',
  'Reverse t,Parsed t,!BackwardFail t',
  'Loss t a v,Extra t x,Label x a v,!Alternative a v',
  'Outside x,Eligible y,Focus f,Label y a v,Label x a w,!Axis f a,!Self v w',
  'Diff x a v,Eligible y,Focus a,Label y a w,Label x a v,!Self v w',
  'NeedFocus,Eligible y,!Focused',
  'BadAnchor x,Anchor x,!Eligible x',
  'Contradiction,!Answerable'
],[
  'Clarify t u a,Choice t u,Dimension a,!Overlap t u a',
  'Resolved a v,Alternative a v,!Ask a',
  'Covered,Answerable,!Gap,!Incomplete',
  'Equivalent t,Entails t,Reverse t',
  'Excluded x a v,Diff x a v,!Outside x',
  'FocusSet x,Eligible y,Focus f,Label x f v,!Outside x'
]])
// Une question est un axe du tableau. Les valeurs forment une partition.
// Une exclusion focale requiert une ancre et l'axe antérieurement demandé.
export function alternatives({scene,source,translations=[],dimensions,labels,only}){
  const domain=situations(scene),Dimension=names(dimensions)
  const Translation=names(translations.map(t=>t.id)),seen=new Set()
  for(const row of labels){
    const [x,a,v]=row,k=JSON.stringify([x,a])
    if(row.length!==3||!scene.worlds.includes(x)||!dimensions.includes(a)||!name(v)||seen.has(k))
      throw Error('partition invalide')
    seen.add(k)
  }
  if(seen.size!==scene.worlds.length*dimensions.length)throw Error('partition incomplète')
  if(only&&(!scene.worlds.includes(only.anchor)||(only.axis!==undefined&&!dimensions.includes(only.axis))))
    throw Error('foyer invalide')
  const original=interpret(source,domain)
  if(!original('Parsed').length)return {status:'unparsed',original}
  const Parsed=[],Target=[],targets=new Map()
  for(const {id,text} of translations){
    const p=interpret(text,domain)
    targets.set(id,p)
    for(const row of p('Parsed'))Parsed.push([id])
    for(const row of p('Possible'))Target.push([id,...row])
  }
  const proof=compare({Source:original('Possible'),Target,Translation,Parsed,Label:labels,Dimension,
    Anchor:only?[[only.anchor]]:[],Focus:only?.axis?[[only.axis]]:[]})
  return {status:'complete',proof,original,targets}
}
