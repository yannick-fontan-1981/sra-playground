// B11. Instanciations de FORMULES.md. Chaque lettre est une variable.
// La liste des tables requises est extraite après dépliage des définitions.
import {atom,eq,and,or,not,implies as imp,some,all} from '../noyau.mjs'
const R=(name,args)=>atom(name,...args)
const A=(...args)=>args.reduce(and)
const ex=(vars,p)=>[...vars].reduceRight((q,x)=>some(x,q),p)
const ax=(vars,p)=>[...vars].reduceRight((q,x)=>all(x,q),p)
const iff=(a,b)=>and(imp(a,b),imp(b,a))
const comp=(a,b)=>some('y',and(R(a,'xy'),R(b,'yz')))
const join=(a,b)=>ax('xz',iff(a,b))
const max=(C,dom=(a,b)=>R('Mieux',a+b))=>and(C('m'),not(some('n',and(C('n'),dom('n','m')))))
export function build(normalized=false){
const obs=R('Observé','ev'), permits=m=>R('Permis',m+'ev')
const def=m=>normalized?some('z',R('Permis',m+'ez')):R('Défini',m+'e')
const good=m=>and(R('Modèle',m),ax('ev',imp(and(obs,def(m)),permits(m))))
const use=p=>and(R('Appel',p),all('r',imp(R('Requis',p+'r'),R('Fourni',p+'r'))))
const safe=(t,g)=>and(some('u',t),all('u',imp(t,g)))
const pre=ex('at',and(R('T','sat'),R('G','t')))
const pos=R('Pos','x'),neg=R('Neg','x'),P=R('P','x'),Q=R('Q','x')
const a=R('A','x'),b=R('B','x'),acc=R('Acc','wv'),pv=R('P','v')
const sep=or(R('Avant','bc'),R('Avant','da'))
const pareto=(i,j)=>{
  const better=(x,y)=>and(R('Gain1',x+y),R('Gain2',x+y))
  return and(better(i,j),not(better(j,i)))
}
return {
 A04:[and(R('Présent','xc'),R('Usage','xacr'))],
 C05:[some('x',and(R('Instance','xr'),R('Effet','xe')))],
 D02:[some('i',A(R('Épisode','io'),R('Geste','ia'),R('Résultat','ir')))],
 E01:[A(R('R','xu'),R('S','vz'),eq('u','v'))],
 E02:[and(or(P,Q),R('R','x'))],
 E03:[comp('R','S')],
 E04:[all('p',some('b',R('Ouvre','bp'))),some('b',all('p',R('Ouvre','bp')))],
 E05:[pos,neg,and(not(pos),not(neg))],
 E06:[all('x',imp(P,Q)),all('x',iff(P,Q)),all('v',imp(acc,pv))],
 F08:[and(pos,neg),R('Pos','y'),R('Neg','y')],
 G03:[and(a,not(b)),and(a,b)],
 H05:[ex('pq',A(R('Occupe','xp'),R('Occupe','yq'),R('Voisin','pq')))],
 H07:[all('x',imp(a,b)),some('x',and(a,b)),and(a,some('y',and(R('Voisin','xy'),not(R('A','y')))))],
 I01:[max(i=>and(R('Contact',i),R('Avant',i+'o')),(i,j)=>R('Avant',j+i))],
 I04:[sep,not(sep)],
 I07:[join(comp('A','B'),comp('B','A'))],
 J03:[ex('rs',A(R('Rôle','oar'),R('Départ','s'),R('Transition','rsgt')))],
 K01:[good('m')],
 K02:[and(obs,not(def('m'))),A(obs,def('m'),not(permits('m')))],
 K03:[and(some('s',R('B','s')),all('s',imp(R('B','s'),safe(R('T','sau'),R('G','u')))))],
 L01:[max(good)],
 M02:[A(pos,R('Neg','y'),R('MêmeContexte','xy'),not(R('MêmeFacteur','xy')))],
 M04:[A(R('Domaine','x'),R('Condition','x'),not(R('Conclusion','x')))],
 P03:[and(some('s',pre),all('s',imp(pre,R('Besoin','s'))))],
 Q01:[A(R('Affecte','xu'),R('Affecte','yv'),eq('u','v'))],
 R01:[some('t',and(R('T','sat'),R('G','t')))],
 S01:[some('t',A(R('T1','st'),R('Garde','t'),R('T2','tu')))],
 U03:[use('p')],
 U04:[max(i=>and(use(i),good(i)))],
 U07:[and(some('t',R('T1','st')),all('t',imp(R('T1','st'),and(R('Garde','t'),safe(R('T2','tau'),R('G','u'))))))],
 V02:[good('m'),good('n'),A(good('m'),good('n'),def('m'),def('n'),not(iff(permits('m'),permits('n'))))],
 V07:[and(some('m',R('Modèle','m')),all('m',imp(R('Modèle','m'),not(good('m')))))],
 Y04:[A(acc,R('P','w'),pv)],
 'E2-04':[some('v',and(acc,pv)),all('v',imp(acc,pv))],
 'E2-08':[all('v',imp(and(R('Acc1','wv'),R('Acc2','wv')),pv))],
 'E3-07':[all('x',imp(R('R','xy'),R('S','xz')))],
 'E4-05':[and(R('B','x'),P),some('x',and(R('B','x'),R('T','xy')))],
 'E5-09':[and(R('A','xyu'),R('B','xyv')),and(R('A','xyu'),R('B','uyv'))],
 'E5-14':[max(i=>R('C',i),pareto)],
 'E6-04':[join(R('Fgf','xz'),comp('Ff','Fg')),join(R('Fid','xz'),eq('x','z'))],
 'E6-12':[all('x',imp(R('Commun','x'),all('z',iff(comp('AB','BC'),R('AC','xz')))))],
 'E14-03':[all('m',imp(R('Reçu','m'),R('Envoyé','m'))),and(R('Envoyé','m'),not(R('Reçu','m')))],
 'E14-04':[and(not(some('p',R('Actif','p'))),not(some('m',R('EnTransit','m'))))],
 'E14-12':[ex('xyz',A(R('I','x'),R('I','y'),R('Fusion','xyz'),not(R('I','z'))))],
 'E15-13':[all('x',imp(R('Réel','x'),R('Haut','x'))),not(some('x',and(R('Haut','x'),R('Danger','x'))))],
 'E21-01':[ax('xyuv',imp(A(R('C','xy'),R('F','xu'),R('F','yv')),R('D','uv')))],
 'E25-03':[ex('xyz',A(R('R','ixy'),R('R','jyz'),R('R','kxz')))]
}
}
