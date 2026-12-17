// Le module ne lit ni coordonnées, ni rangs, ni étalon.
import {program} from './strates.mjs'
import {atMost} from './comparateur.mjs'

const vertices=program([['One g p p,V g p']])
const groups=program([[
  'Tip g p,AtLeast g p,AtMost g p',
  'Left a b p,Pair a b,Tip a p',
  'Right a b q,Pair a b,Tip b q'
]])
const join=program([['Equal a b,LE a b,GE a b']])

export function tips({V,Arc,Pair}){
  const one=vertices({V})('One')
  const facts=groups({Pair,AtLeast:atMost(V,one,Arc),AtMost:atMost(V,Arc,one)})
  const a=facts('Left'),b=facts('Right')
  const LE=atMost(Pair,a,b),GE=atMost(Pair,b,a)
  return {LE,GE,Equal:join({LE,GE})('Equal')}
}
