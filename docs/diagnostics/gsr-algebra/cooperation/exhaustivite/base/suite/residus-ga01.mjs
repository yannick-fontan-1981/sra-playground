// B144. Le module est la longueur de la chaîne, aucune réduction % dans l'hôte.
import {program} from './strates.mjs'
import {names} from './archive.mjs'

const solve=program([[
  'Residue x,Tick x y',
  'Next x y,Tick x y,Residue y',
  'Next x z,Tick x n,End n,Zero z',
  'Add a z a,Residue a,Zero z',
  'Add a j y,Add a i x,Tick i j,Next x y',
  'Mul a z z,Residue a,Zero z',
  'Mul a j y,Mul a i x,Tick i j,Add x a y',
  'State e z z,Word e,Zero z',
  'Twice e j y,State e i x,Bit e i j v,Add x x y',
  'State e j y,Twice e j y,Bit e i j z,Zero z',
  'State e j y,Twice e j x,Bit e i j o,One o,Next x y',
  'Magnitude e x,Last e i,State e i x',
  'Class e x,Positive e,Magnitude e x',
  'Class e y,Negative e,Magnitude e x,Add x y z,Zero z,Residue y',
  'Parity e b,Last e j,Bit e i j b',
  'Congruent e f,Class e x,Class f x',
  'Sum e f z,Class e x,Class f y,Add x y z',
  'Product e f z,Class e x,Class f y,Mul x y z',
  'Return a j,Mul a j z,Zero z,Tick i j',
  'Later a j,Return a i,Tick i j',
  'Later a j,Later a i,Tick i j',
  'Reach a x y,Mul a i b,Add x b y'
],[
  'Period a i,Return a i,!Later a i',
  'Excluded a x y,Residue a,Residue x,Residue y,!Reach a x y'
]])

export function residues({positions,words}) {
  if (positions.length<2 || Array.from(positions).some((x,i)=>x!==i)) throw Error('module invalide')
  const Bit=[], Last=[], Positive=[], Negative=[]
  const Word=names(words.map(([id])=>id))
  for (const [id,text] of words) {
    if (typeof text!=='string' || !/^-?[01]+$/.test(text)) throw Error('mot signé invalide')
    const digits=text.replace(/^-/,'')
    const signs=text.startsWith('-')?Negative:Positive
    signs.push([id])
    Last.push([id,digits.length])
    for (const [i,b] of [...digits].entries()) Bit.push([id,i,i+1,Number(b)])
  }
  return solve({Tick:positions.slice(1).map((x,i)=>[i,x]),Zero:[[0]],One:[[1]],
    End:[[positions.at(-1)]],Word,Last,Bit,Positive,Negative})
}
