// B73. E07 sur deux listes ordonnées non vides et une matrice complète.
// Les rangs de recherche réutilisent les positions des acteurs.
import {program} from './strates.mjs'

const solve=program([[
  'Lt u v,NextY u v',
  'Lt u w,Lt u v,NextY v w',
  'Other u v,Lt u v',
  'Other v u,Lt u v',
  'Round q,FirstX q',
  'Free q y,FirstX q,Y y',
  'Round r,Round q,NextX q r',

  // Un déplacement utilise une cible libre ou déloge un acteur
  // capable de trouver une place avec un déplacement de moins.
  'Can q d x y,Free q y,Edge x y,X d',
  'Can q d x y,Own q y z,Edge x y,NextX p d,Pick q p z u',
  'No q d x y,Round q,Block x y,X d',
  'No q d x y,Own q y z,Edge x y,FirstX d',
  'No q d x y,Own q y z,Edge x y,NextX p d,None q p z',
  'Skip q d x y,No q d x y,FirstY y',
  'Skip q d x y,Skip q d x u,NextY u y,No q d x y',
  'None q d x,Skip q d x y,LastY y',
  'Pick q d x y,Can q d x y,FirstY y',
  'Pick q d x y,Skip q d x u,NextY u y,Can q d x y',

  // Choisir la première profondeur qui suffit, puis suivre un seul chemin.
  'Start q d,Pick q d q y,FirstX d',
  'Start q d,Pick q d q y,NextX p d,None q p q',
  'Fail q,None q d q,LastX d',
  'Walk q d q,Start q d',
  'Step q d x y,Walk q d x,Pick q d x y',
  'Walk q p z,Step q d x y,Own q y z,NextX p d',
  'Untouched q d y,Start q d,Y y',
  'Left q d y,Untouched q d y,Step q d x u,Other u y',
  'Untouched q p y,Left q d y,NextX p d',
  'Stay q y,Left q d y,FirstX d',
  'Stay q y,Fail q,Y y',
  'Put q y x,Step q d x y',
  'Put q y x,Stay q y,Own q y x',
  'Vacant q y,Stay q y,Free q y',
  'Own r y x,Put q y x,NextX q r',
  'Free r y,Vacant q y,NextX q r',

  // Les acteurs refusés restent libres. Leur clôture alternée certifie
  // le déficit. Son complément côté acteurs avec les voisins couvre les arêtes.
  'Pair x y,Put q y x,LastX q',
  'Deficit x,Fail x',
  'Neighbor y,Deficit x,Edge x y',
  'Deficit x,Neighbor y,Pair x y',
  'All q,FirstX q,Start q d',
  'All q,All p,NextX p q,Start q d',
  'Injection,All q,LastX q',
  'Impossible,Fail q',
  'Full y,FirstY y,Pair x y',
  'Full y,Full u,NextY u y,Pair x y',
  'Bijection,Injection,LastY y,Full y',
  'NotBijective,Fail q',
  'NotBijective,Vacant q y,LastX q',

  // Une deuxième injection existe s'il reste un choix vers une cible
  // libre, ou un cycle de réaffectations entre les acteurs appariés.
  'Exchange x z,Pair x u,Edge x y,Other u y,Pair z y',
  'Path x z,Exchange x z',
  'Path x w,Path x z,Exchange z w',
  'Change x y,Injection,Edge x y,Vacant q y,LastX q',
  'Change x y,Injection,Exchange x z,Path z x,Pair z y',
  'Ambiguous,Change x y',

  // B115. Toutes les arêtes appartenant à au moins une injection.
  // Un déplacement peut aussi amorcer une chaîne vers une place libre.
  'Exit x,Edge x y,Vacant q y,LastX q',
  'Exit x,Exchange x z,Exit z',
  'Support x y,Injection,Pair x y',
  'Support x y,Change x y',
  'Support x y,Injection,Exchange x z,Exit z,Pair z y'
]])

export function matching(actors,targets,allowed){
  function chain(xs){
    if(!xs.length||new Set(xs).size!==xs.length)throw Error('liste vide ou doublon')
    return [xs.map(x=>[x]),[[xs[0]]],[[xs.at(-1)]],xs.slice(1).map((x,i)=>[xs[i],x])]
  }
  const [X,FirstX,LastX,NextX]=chain(actors),[Y,FirstY,LastY,NextY]=chain(targets)
  const Edge=[],Block=[]
  for(const x of actors)for(const y of targets){
    const v=allowed(x,y)
    if(typeof v!=='boolean')throw Error('case inconnue')
    if(v)Edge.push([x,y])
    else Block.push([x,y])
  }
  return solve({X,FirstX,LastX,NextX,Y,FirstY,LastY,NextY,Edge,Block})
}
