// B40. Circuit acyclique d'entiers naturels sur une chaîne finie de positions.
// E07 positif. Les positions, les portes et les requêtes sont des données.
import assert from 'node:assert/strict'
import {program} from './strates.mjs'
import {fullAdder} from './retenue.mjs'
import {range} from './reductions.mjs'

const digit=[]
for(const c of '01')for(const x of '01')for(const y of '01'){
  const [carry,bit]=fullAdder[c][['00','01','10','11'].indexOf(x+y)]
  digit.push([x,y,c,bit,carry])
}
const run=program([[
  'Bit g i x,Input g i x',
  // Une addition simple a une seule étape, identifiée par la position basse.
  'A g j i x,Add g a b,Low j,Bit a i x',
  'B g j i y,Add g a b,Low j,Bit b i y',
  'Carry g j j z,Add g a b,Low j,Zero z',
  // Produit de Horner. Le multiplicateur est parcouru de haut en bas.
  'A g j i z,Mul g a b,High j,Pos i,Zero z',
  'A g j i z,Mul g a b,Next j k,Low i,Zero z',
  'A g j i x,Out g k p x,Next j k,Next p i,Mul g a b',
  'B g j i v,Mul g a b,Bit a i x,Bit b j y,And x y v',
  'Carry g j i z,Mul g a b,Pos j,Low i,Zero z',
  // Addition commune aux deux opérations.
  'Cell g j i s r,A g j i x,B g j i y,Carry g j i c,Digit x y c s r',
  'Out g j i s,Cell g j i s r',
  'Carry g j q r,Cell g j i s r,Next i q',
  'Bit g i x,Out g j i x,Low j',
  // Signaler toute retenue perdue, décalage compris.
  'Overflow g,Cell g j i s r,High i,One r',
  'Overflow g,Out g k i x,High i,One x,Next j k,Mul g a b',
  // Comparaison lexicographique depuis le poids fort.
  'Scan q i,Ask q a b,High i',
  'Scan q p,Ask q a b,Scan q i,Bit a i x,Bit b i x,Next p i',
  'Equal q,Ask q a b,Scan q i,Low i,Bit a i x,Bit b i x',
  'Less q,Ask q a b,Scan q i,Bit a i x,Bit b i y,Zero x,One y',
  'More q,Ask q a b,Scan q i,Bit a i x,Bit b i y,One x,Zero y'
]])

export function evaluate(width,{Input,Add=[],Mul=[],Ask=[]}){
  assert(Number.isSafeInteger(width)&&width>0)
  const pos=range(width),bits=[],known=new Set()
  function define(g){
    assert(!known.has(g),'porte redéfinie')
    known.add(g)
  }
  for(const [g,word] of Input){
    define(g)
    assert(typeof word==='string'&&/^[01]+$/.test(word)&&word.length<=width)
    for(const i of pos)bits.push([g,i,word.at(-1-i)??'0'])
  }
  for(const [g] of [...Add,...Mul])define(g)
  const ids=new Set()
  for(const [q,a,b] of Ask){
    assert(!ids.has(q)&&known.has(a)&&known.has(b))
    ids.add(q)
  }
  const facts=run({
    Input:bits,Add,Mul,Ask,Pos:pos.map(i=>[i]),Low:[[0]],High:[[width-1]],
    Next:pos.slice(1).map(i=>[i-1,i]),Zero:[['0']],One:[['1']],Digit:digit,
    And:[['0','0','0'],['0','1','0'],['1','0','0'],['1','1','1']]
  })
  if(facts('Overflow').length)throw RangeError('largeur insuffisante')
  const output=new Map([...known].map(g=>[g,[]]))
  for(const [g,i,x] of facts('Bit'))output.get(g)[i]=x
  for(const [g,xs] of output){
    assert.equal(xs.join('').length,width,'circuit incomplet')
    output.set(g,xs.reverse().join(''))
  }
  const order=new Map()
  for(const op of ['Less','Equal','More'])for(const [q] of facts(op))order.set(q,op)
  assert.equal(order.size,Ask.length)
  return {output,order,cells:facts('Cell').length}
}
