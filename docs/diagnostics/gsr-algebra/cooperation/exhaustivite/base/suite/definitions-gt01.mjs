// B246. Critère exact de conservation simultanée, sur tables closes.
// Les règles lisent D même lorsque le verdict autorise ensuite sa projection.
import {program} from './strates.mjs'

export const checkDefinition=program([
  [
    'T m e,Permis m e v',
    'Vu e,Observé e v',
    'Refute m,Observé e v,Défini m e,!Permis m e v'
  ],[
    'Ecart m e,Défini m e,!T m e',
    'Ecart m e,T m e,!Défini m e',
    'Bon m,Modèle m,!Refute m'
  ],[
    'Observe m e,Ecart m e,Vu e',
    // Orienter vers le modèle qui autorise v suffit pour détecter un désaccord.
    'Sep m n e v,Bon m,Bon n,Permis m e v,!Permis n e v'
  ],[
    'Perdu m n e v,Sep m n e v,Défini m e,Défini n e,!T n e',
    'Ajoute m n e v,Sep m n e v,T n e,!Défini m e',
    'Ajoute m n e v,Sep m n e v,T n e,!Défini n e'
  ],[
    'Risque,Ecart m e',
    'Change,Observe m e',
    'Change,Perdu m n e v',
    'Change,Ajoute m n e v'
  ],[
    'ToutesObservations,!Risque',
    'Ici,!Change'
  ]
])
