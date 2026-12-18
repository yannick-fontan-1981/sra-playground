// B259. Une réponse vraie retirée par extension exclut E07 positif,
// même avec S. Dans une extension de domaine, toutes les polarités des
// anciens tuples doivent en plus rester identiques.
import assert from 'node:assert/strict'
import {model} from '../noyau.mjs'
import {build} from './requetes.mjs'
import {exactReview} from './eta-gt01.mjs'
import {queue} from './juge-gt01.mjs'

const original=build(),positive='A04 C05 D02 E01 E02 E03 F08 H05 I04 J03 Q01 R01 S01 Y04 E4-05 E5-09 E25-03'.split(' ')
const signed=[],extended=[],rows=[]
const a=[[0]],b=[[1]],aa=[[0,0]],ab=[[0,1]],ba=[[1,0]],bb=[[1,1]],aaa=[[0,0,0]]
const diag=[...aa,...bb],cross=[...ab,...ba],full=[...diag,...cross]

// Sans extension on autorise un ajout de faits, donc le complément change.
// Avec extension, chaque tuple ajouté contient une valeur nouvelle.
function loss(id,n,before,added,answer=0,tuple,extend=true){
  const {inputs,outputs}=queue.inventory.find(x=>x.id===id)
  const vars=outputs[answer],key=tuple??vars.map(()=>0)
  assert.equal(vars.length,key.length)
  assert(key.every(x=>x<n))
  const env=new Map(vars.map((v,i)=>[v,key[i]]))
  for(const name of Object.keys({...before,...added}))assert(Object.hasOwn(inputs,name),name)
  if(extend)for(const row of Object.values(added).flat())assert(row.includes(n),id)
  function evaluate(after){
    const tables=Object.fromEntries(Object.entries(inputs).map(([name,arity])=>{
      const rows=[...(before[name]??[]),...(after?added[name]??[]:[])]
      return [name,{arity,rows}]
    }))
    const domain=Array.from({length:n+Number(after&&extend)},(_,i)=>i)
    return model(domain,tables)(original[id][answer],env)
  }
  assert.equal(evaluate(false),true,id)
  assert.equal(evaluate(true),false,id)
  if(extend)extended.push(id)
  else signed.push(id)
  rows.push({id,answer,tuple:key})
}

loss('E04',1,{Ouvre:aa},{})
loss('E06',1,{},{P:b})
loss('H07',1,{},{A:b})
loss('I01',2,{Contact:a,Avant:ab},{Contact:[[2]],Avant:[[0,2],[2,1]]},0,[0,1])
loss('I07',1,{B:aa},{A:ba})
for(const id of ['K01','L01','U04','V02']){
  const old=id==='U04'?{Modèle:a,Appel:a}:{Modèle:a}
  loss(id,1,old,{Défini:ab,Permis:[[0,1,1]],Observé:ba})
}
loss('K03',1,{B:a,T:aaa,G:a},{T:[[0,0,1]]})
loss('P03',1,{T:aaa,G:a,Besoin:a},{T:[[1,0,0]]})
loss('U03',1,{Appel:a},{Requis:ab})
loss('U07',1,{T1:aa,Garde:a,T2:aaa,G:a},{T2:[[0,0,1]]})
loss('V07',2,{Modèle:a,Observé:aa,Défini:aa,Permis:[[0,0,1]]},{Modèle:[[2]]})
loss('E2-04',1,{Acc:aa,P:a},{Acc:[...cross,...bb]},1)
loss('E2-08',1,{Acc1:aa,Acc2:aa,P:a},{Acc1:[...cross,...bb],Acc2:[...cross,...bb]})
loss('E3-07',1,{},{R:ba})
loss('E5-14',1,{C:a,Gain1:aa,Gain2:aa},{C:b,Gain1:[...ba,...bb],Gain2:[...ba,...bb]})
loss('E6-04',1,{Fid:aa,Ff:aa,Fg:aa,Fgf:aa},{Fid:bb,Ff:bb,Fg:bb,Fgf:ba})
loss('E6-12',1,{Commun:a,AB:aa,BC:aa,AC:aa},{Commun:b,AB:bb,BC:bb,AC:ba})
loss('E14-03',1,{},{Reçu:b})
loss('E14-04',1,{},{Actif:b})
loss('E15-13',1,{},{Haut:b,Danger:b},1)
loss('E21-01',1,{C:aa,D:aa,F:aa},{C:[...cross,...bb],D:bb,F:bb})

// Sur domaine fixe, les six retraits suivants sont réparés par un atome
// négatif fourni en entrée, sans ordre ni test de clôture supplémentaire.
loss('E05',1,{},{Pos:a},2,[0],false)
loss('G03',1,{A:a},{B:a},0,[0],false)
loss('K02',1,{Observé:aa},{Défini:aa,Permis:aaa},0,[0,0,0],false)
loss('M02',2,{Pos:a,Neg:b,MêmeContexte:full,MêmeFacteur:diag},{MêmeFacteur:cross},0,[0,1],false)
loss('M04',1,{Domaine:a,Condition:a},{Conclusion:a},0,[0],false)
loss('E14-12',3,{I:[...a,...b],Fusion:[[0,1,2],[1,0,2]]},{I:[[2]]},0,[],false)

const all=[...positive,...signed,...extended]
assert.equal(all.length,47)
assert.deepEqual(new Set(all),new Set(queue.batches.flat()))
assert.deepEqual(new Set(all),new Set(Object.keys(original)))
assert.deepEqual([positive.length,signed.length,extended.length],[17,6,24])
// Le verrou de relecture refuse un compte correct avec la mauvaise liste.
const fixture={total:47,remaining:0,unreviewed:0,reopened:[],validated:all}
assert(exactReview(fixture,all))
assert(!exactReview({...fixture,reopened:[all[0]]},all))
assert(!exactReview({...fixture,validated:[all[0],...all.slice(0,-1)]},all))
assert(!exactReview(fixture,all.slice(1)))
assert(!exactReview(fixture,['invalid',...all.slice(1)]))
console.log(JSON.stringify({positive,signed,extended,withdrawals:rows.length}))
