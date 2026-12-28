// The role describes the whole proposition, not one of its arguments.
// This deliberately coarse human vocabulary suggests questions. It
// NEVER entails a logical equivalence or converts a value on its own.
import {ports} from './relation-signatures.mjs';

const vocabulary={
  access:'bloqué nouvelAccès libérable franchissement praticable impraticable admisAprès admisAvant',
  attribute:'variable mesuré valeurConservée forme inchangé',
  command:'commande intervention impulsionPossible peutAgir',
  effect:'changement effet produit transformation interaction déclenchement effetLocal effetUtile transmission réponseLiée transition',
  evidence:'prévoit recommande indiceLien origine compatibleAvec départage dépendDeSource effetsÉquivalents',
  goal:'vise critère crédit',
  group:'partie répétition motifRétabli résultatConjoint',
  mode:'actif actifSousAppui inactifSousAppui désactivation maintien étatRestauré fonctionMaintenue fonctionPerdue',
  occupancy:'vide occupe occupationExclusive',
  offer:'offre disponible',
  order:'succession opposé suitePossible',
  phase:'phase',
  pose:'place axe horsAxe bout départ contact contactOrienté correspondantRéfléchi',
  progress:'acquis reste satisfaite insatisfaite acquisMaintenu préserve',
  resource:'ressourceDélimitée borne manque compensation',
  role:'interface utilisation compatible',
  signal:'marque',
  support:'requiert condition contribue'
};
const senses=new Map();
for(const [role,atoms] of Object.entries(vocabulary)){
  if(!ports.includes(role))throw Error('Unknown semantic role');
  for(const word of atoms.split(' ')){
    if(senses.has(word))throw Error('Conflicting semantic role');
    senses.set(word,role);
  }
}
export function sense(word){
  if(!senses.has(word))throw Error('Unreviewed predicate '+word);
  return senses.get(word);
}
