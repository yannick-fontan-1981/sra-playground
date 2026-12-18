// B147. Rationnel externe [numérateur signé, dénominateur positif] en base 2.
// Dans le circuit B40, (p-m)/d ne requiert que des opérations naturelles.
import {binaryCircuit,signs} from './ratios-binaires.mjs'
import {program} from './strates.mjs'
import {fullAdder} from './retenue.mjs'

export const zero=['0','1'], one=['1','1']
const digit=[]
for(const c of '01')for(const x of '01')for(const y of '01'){
  const [carry,bit]=fullAdder[c][['00','01','10','11'].indexOf(x+y)]
  digit.push([x,y,c,bit,carry])
}
const diff=[
  'Carry j i o,Stage j,Low i,One o',
  'Cell j i s r,A j i x,B j i y,Flip y u,Carry j i c,Digit x u c s r',
  'Carry j k r,Cell j i s r,Next i k',
  'Fits j,Cell j i s r,High i,One r',
  'Under j,Cell j i s r,High i,Zero r'
]
const subtract=program([[
  ...diff,
  'A j i x,Part j i x','B j i x,Other j k,Part k i x',
  'Magnitude i x,Fits j,Cell j i x r',
  'Negative,Under j,Zero j'
]])
const division=program([[
  ...diff,
  'Stage j,Input j x',
  'A j i x,Input j x,Low i',
  'A j k z,High j,Next i k,Zero z',
  'A j k x,Rem h i x,Next j h,Next i k',
  'B j i x,Stage j,Divisor i x',
  'Rem j i x,Fits j,Cell j i x r',
  'Rem j i x,Under j,A j i x',
  'Quotient j o,Fits j,One o',
  'Quotient j z,Under j,Zero z',
  'Inexact,Rem j i o,Low j,One o'
],[
  'Inc i o,Low i,One o,Inexact',
  'Inc i z,Low i,Zero z,!Inexact',
  'Rounded i s r,Quotient i x,Inc i c,Zero z,Digit x z c s r',
  'Inc k r,Rounded i s r,Next i k',
  'Ceiling i s,Rounded i s r',
  'Down i x,Positive,Quotient i x','Up i x,Positive,Ceiling i x',
  'Down i x,Negative,Ceiling i x','Up i x,Negative,Quotient i x'
]])
function band(w){
  return {Digit:digit,Low:[[0]],High:[[w-1]],Zero:[['0']],One:[['1']],
    Flip:[['0','1'],['1','0']],Next:Array.from({length:w-1},(_,i)=>[i,i+1])}
}
const bits=s=>[...s].reverse().map((x,i)=>[i,x])
const trim=x=>x.replace(/^0+(?=.)/,'')
function read(rows,negative){
  const a=[]
  for(const [i,x] of rows)a[i]=x
  const s=trim(a.reverse().join(''))
  return negative && s!=='0'?'-'+s:s
}
function normalize([p,m,d]){
  const Part=[p,m].flatMap((s,j)=>bits(s).map(([i,x])=>[String(j),i,x]))
  const f=subtract({...band(p.length),Stage:[['0'],['1']],Other:[['0','1'],['1','0']],Part})
  return [read(f('Magnitude'),f('Negative').length),trim(d)]
}
const natural=s=>typeof s==='string' && /^[01]+$/.test(s)
const positive=s=>natural(s)&&s.includes('1')
export function exact(){
  const {word,plus:sum,times:product,ask,run,zero:z}=binaryCircuit()
  // Identités syntaxiques des deux portes constantes, sans lire de résultat.
  const u1=word('1')
  const plus=(a,b)=>a===z?b:b===z?a:sum(a,b)
  const times=(a,b)=>a===z||b===z?z:a===u1?b:b===u1?a:product(a,b)
  function input(value,inverse=false){
    if(!Array.isArray(value)||value.length!==2) throw Error('fraction requise')
    const [s,d]=value
    if(typeof s!=='string'||!(/^-?[01]+$/).test(s)||!positive(d)) throw Error('fraction invalide')
    const n=s.replace(/^-/,'')
    if(inverse&&!positive(n))throw Error('inverse nul')
    const a=word(inverse?d:n), b=word(inverse?n:d)
    return s.startsWith('-')?[z,a,b]:[a,z,b]
  }
  const neg=([p,m,d])=>[m,p,d]
  const mul=([p,m,d],[u,v,f])=>[plus(times(p,u),times(m,v)),plus(times(p,v),times(m,u)),times(d,f)]
  const add=([p,m,d],[u,v,f])=>[plus(times(p,f),times(u,d)),plus(times(m,f),times(v,d)),times(d,f)]
  function cmp(a,b){
    const [p,m]=add(a,neg(b))
    return ask(p,m)
  }
  function solve(){
    const {output,order}=run()
    return {order,tests:signs(order),value:t=>normalize(t.map(g=>output.get(g)))}
  }
  return {input,add,mul,neg,cmp,solve}
}

export function outward(x,k){
  if(!positive(k))throw Error('grille invalide')
  const c=exact()
  const t=c.mul(c.input(x),c.input([k,'1']))
  const [s,d]=c.solve().value(t), negative=s.startsWith('-'), n=s.replace(/^-/,'')
  const w=Math.max(n.length,d.length)+1
  const f=division({...band(w),Input:bits(n.padStart(w,'0')),Divisor:bits(d.padStart(w,'0')),
    Negative:negative?[[]]:[],Positive:negative?[]:[[]]})
  return ['Down','Up'].map(op=>[read(f(op),negative),k])
}
