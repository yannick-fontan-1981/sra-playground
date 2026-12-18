import {gridProof} from './chemins-gi02.mjs'
import {program} from './strates.mjs'
import {names} from './archive.mjs'
import {interpret} from './lectures-ga04.mjs'

const ground=program([[
  'Scene x y,Node x a,Node y b',
  'Edge x y k,Link x y k','Edge y x k,Link x y k',
  'Fact x y k,Edge x y k',
  'Fact x y f,Scene x y,Node x c,Key c f g',
  'Fact x y g,Scene x y,Node y c,Key c f g',
  'Fact x y a,Edge x y k,Adjacent a',
  'Path x y,Edge x y k,Node x c,Node y c',
  'Path x z,Path x y,Edge y z k,Node y c,Node z c',
  'Fact x y p,Path x y,Connected p'
]])
const match=program([[
  'Image h u v,Grid h x y,Map x u,Map y v',
  'Same h u v,Symbol h u v,Image h u v',
  'Witness h x y u v,Grid h x y,Map x u,Map y v,Same h u v',
  'Some,Witness h x y u v'
],[
  'Absent h u v,Image h u v,!Symbol h u v',
  'Extra h u v,Symbol h u v,!Image h u v',
  'Mismatch,Extra h u v','Mismatch,Absent h u v'
],[
  'Equivalent,GridParsed,SymbolParsed,!Mismatch',
  'Transfer,Equivalent,Some'
]])
export function transfer({rows,palette,nodes,links,map,text,closed}){
  if(closed!==true)throw Error('réseau ouvert')
  const raster=gridProof(rows),cells=raster('Cell')
  const colors=names(palette.map(([,c])=>c)).map(([c])=>c)
  const codes=new Map(palette)
  if(codes.size!==palette.length||!cells.every(([i,x,y,c])=>codes.has(c)))throw Error('codage incomplet')
  const ids=new Set(names(nodes.map(([x])=>x)).map(([x])=>x))
  const edges=['side','corner']
  if(!nodes.every(r=>r.length===2&&colors.includes(r[1]))||
    !links.every(r=>r.length===3&&ids.has(r[0])&&ids.has(r[1])&&edges.includes(r[2])))
    throw Error('symbole invalide')
  if(map.length!==ids.size||map.length!==cells.length||new Set(map.map(r=>r[0])).size!==map.length||
    new Set(map.map(r=>r[1])).size!==map.length||
    !map.every(([i,x])=>Number.isSafeInteger(i)&&i>=0&&i<cells.length&&ids.has(x)))
    throw Error('alignement non bijectif')
  const Key=colors.map(c=>[c,'from:'+c,'to:'+c])
  const features=[...edges,'adjacent','connected',...Key.flatMap(([,f,g])=>[f,g])]
  function view(Node,Link){
    const p=ground({Node,Link,Key,Adjacent:[['adjacent']],Connected:[['connected']]})
    return interpret(text,{Scene:p('Scene'),Fact:p('Fact'),features,closed:true})
  }
  const grid=view(cells.map(([i,x,y,c])=>[i,codes.get(c)]),[
    ...raster('Side').map(r=>[...r,'side']),...raster('Corner').map(r=>[...r,'corner'])])
  const symbols=view(nodes,links)
  const proof=match({Grid:grid('Goal'),Symbol:symbols('Goal'),Map:map,
    GridParsed:grid('Parsed'),SymbolParsed:symbols('Parsed')})
  return {grid,symbols,proof}
}
