// B110. Les deux versions sont des étiquettes fixes, jamais des noms frais.
import {program} from './strates.mjs'
import {positions,different} from './termes.mjs'

// Oubli d'un atome propositionnel. Les termes d'entrée emploient
// and, or, imp, not, les constantes 0 et 1 et des variables.
const grammar=new Set([['and',2],['or',2],['imp',2],['not',1],['0',0],['1',0]].map(x=>JSON.stringify(x)))
const eliminate=program([[
  'Either r,Root k r',
  'Op b i f,Bit b,Fun i f',
  'Child b i k j,Bit b,Edge i k j',
  'Name b i v,Bit b,Var i v,Forget u,Ne u v',
  'Value b i b,Bit b,Var i v,Forget v'
]])
export function forget(term,name){
  const {Fun,Var,Bind,Edge,Root}=positions(term)
  if(typeof name!=='string'||Bind.length||Fun.some(([,f])=>!grammar.has(f)))throw Error('formule')
  return eliminate({Fun,Var,Edge,Root,Forget:[[name]],Bit:[[0],[1]],
    Ne:different([name,...Var.map(r=>r[1])])})
}

// Une règle citée est une donnée. Une version permutée porte le même
// identifiant de racine dans une autre colonne. Seul Run autorise le tir.
const interpret=program([[
  'Quoted r p q x y u v,Root n r,Fun r f,Rule f,Edge r i a,Edge r j b,Order i j,Fun a p,Fun b q,Edge a i l,Edge a j m,Edge b i s,Edge b j t,Var l x,Var m y,Var s u,Var t v',
  'Version i r p q x y u v,Quoted r p q x y u v,Order i j',
  'Version j r p q y x u v,Quoted r p q x y u v,Order i j',
  'Match k r p a b x y,Run k,Version k r p q x y u v,Fact p a b,Ne x y',
  'Match k r p a a x x,Run k,Version k r p q x x u v,Fact p a a',
  'Env k r a b x a,Match k r p a b x y',
  'Env k r a b y b,Match k r p a b x y',
  'Result k r q c d,Version k r p q x y u v,Env k r a b u c,Env k r a b v d'
]])
export function quote(rules,facts,run=[]){
  const {Fun,Var,Edge,Root}=positions(...rules)
  for(const rule of rules){
    const [tag,a,b]=rule
    if(tag!=='rule'||rule.length!==3||![a,b].every(t=>Array.isArray(t)&&t.length===3&&
      t.slice(1).every(x=>typeof x.variable==='string'))||
      b.slice(1).some(x=>!a.slice(1).some(y=>x.variable===y.variable)))throw Error('règle')
  }
  const Fact=facts.map(([p,a,b])=>[JSON.stringify([p,2]),a,b])
  return interpret({Fun,Var,Edge,Root,Fact,Order:[[0,1]],Rule:[[JSON.stringify(['rule',2])]],
    Ne:different(Var.map(r=>r[1])),Run:run.map(k=>[k])})
}
