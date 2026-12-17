// B75. Même fermeture positive pour une requête et pour tout le treillis.
// q est l'adresse de départ, c le pivot de la graine candidate.
import {program} from './strates.mjs'
import {range} from './reductions.mjs'

const closure=[
  'Fits q c i a,In q c a,Has i a',
  'Fits q c i a,Out q c a,Object i',
  'Pass q c i a,Fits q c i a,First a',
  'Pass q c i b,Pass q c i a,Next a b,Fits q c i b',
  'Yes q c i,Pass q c i a,Last a',
  'No q c i,In q c a,Lacks i a',
  'Agrees q c a i,Yes q c i,Has i a',
  'Agrees q c a i,No q c i,Attribute a',
  'Check q c a i,Agrees q c a i,Begin i',
  'Check q c a j,Check q c a i,After i j,Agrees q c a j',
  'Closed q c a,Check q c a i,End i',
  'Absent q c a,Yes q c i,Lacks i a'
]
const single=program([closure])
const lattice=program([[
  ...closure,
  // Premier fermé, celui de la graine vide.
  'Out q c a,Initial q c,Attribute a',
  'Emit q c q,Initial q c',
  'HasKey r a,Emit q c r,Closed q c a',
  'Missing r a,Emit q c r,Absent q c a',
  'Extent r i,Emit q c r,Yes q c i',

  // Successeur lexicographique. Garder le préfixe, ajouter le pivot
  // absent, vider la fin et refermer. Rejeter tout ajout plus à gauche.
  'Lt a b,Next a b',
  'Lt a d,Lt a b,Next b d',
  'In q c c,Missing q c',
  'In q c a,Missing q c,Lt a c,HasKey q a',
  'Out q c a,Missing q c,Lt a c,Missing q a',
  'Out q c a,Missing q c,Lt c a',
  'Same q c a,Closed q c a,HasKey q a',
  'Same q c a,Absent q c a,Missing q a',
  'Prefix q c a,Same q c a,First a',
  'Prefix q c b,Prefix q c a,Next a b,Same q c b',
  'Valid q c,Missing q c,First c',
  'Valid q c,Missing q c,Prefix q c a,Next a c',
  'Invalid q c,HasKey q c',
  'Invalid q c,Missing q c,Lt a c,Closed q c a,Missing q a',
  'Skip q c,Invalid q c,Last c',
  'Skip q a,Invalid q a,Next a c,Skip q c',
  'Select q c,Valid q c,Last c',
  'Select q a,Valid q a,Next a c,Skip q c',
  'Emit q c +q,Select q c',
  'Done q,Skip q a,First a',

  // Ordre par inclusion des intentions, distinct de l'ordre d'émission.
  'FitsIn r s a,Missing r a,Emit q c s',
  'FitsIn r s a,HasKey r a,HasKey s a',
  'Below r s a,FitsIn r s a,First a',
  'Below r s b,Below r s a,Next a b,FitsIn r s b',
  'Subset r s,Below r s a,Last a'
]],{successor:true})

export function context(n,m,cell){
  if(![n,m].every(x=>Number.isSafeInteger(x)&&x>0))throw Error('contexte non vide requis')
  const Has=[],Lacks=[]
  for(const i of range(n))for(const a of range(m)){
    const b=cell(i,a)
    if(typeof b!=='boolean')throw Error('observation manquante')
    if(b)Has.push([i,a])
    else Lacks.push([i,a])
  }
  const list=n=>range(n).map(i=>[i])
  const chain=n=>range(n-1).map(i=>[i,i+1])
  const facts={Has,Lacks,Object:list(n),Attribute:list(m),First:[[0]],Last:[[m-1]],
    Next:chain(m),Begin:[[0]],End:[[n-1]],After:chain(n)}
  return {
    close(seed){
      const attrs=new Set(seed),In=[],Out=[]
      for(const a of attrs)if(!Number.isInteger(a)||a<0||a>=m)throw Error('attribut inconnu')
      for(const a of range(m)){
        if(attrs.has(a))In.push([0,-1,a])
        else Out.push([0,-1,a])
      }
      return single({...facts,In,Out})('Closed').map(row=>row[2]).sort((a,b)=>a-b)
    },
    all(maxConcepts){
      if(!Number.isSafeInteger(maxConcepts)||maxConcepts<1)throw Error('budget')
      const r=lattice({...facts,Initial:[[0,-1]]},maxConcepts-1)
      const count=r('Emit').length
      if(!r.interrupted&&r('Done')[0]?.[0]!==count-1)throw Error('fin non prouvée')
      return {complete:!r.interrupted,count,keys:r('HasKey'),objects:r('Extent'),order:r('Subset')}
    }
  }
}
