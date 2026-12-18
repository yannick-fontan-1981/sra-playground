// B252. Entrées closes. Les strates calculent aussi tous les verdicts négatifs.
import {program} from './strates.mjs'

// P03 et K03. Une propriété p est donnée par ses incidences Holds(p,s).
// Le vocabulaire peut être vide. Les états B ne sont jamais supposés exhaustifs de T.
export const goals=program([
  [
    'Possible s a,T s a t,G t',
    'Unsafe s a,T s a t,!G t',
    'Producer s,Possible s a',
    'AnyProducer,Producer s',
    'World,B s'
  ],[
    'Works s a,Possible s a,!Unsafe s a',
    'Exception p s,Property p,Producer s,!Holds p s',
    'Rejected p,Exception p s',
    'Candidate a,B s,Works s a',
    'Local s,Works s a'
  ],[
    'Necessary p,Property p,AnyProducer,!Rejected p',
    'Miss a s,Candidate a,B s,!Works s a',
    'Fails a,Miss a s',
    'Missing p s,Necessary p,B s,!Holds p s',
    'Stuck s,B s,!Local s',
    'Dead,Stuck s'
  ],[
    'Common a,Candidate a,!Fails a',
    'Solution,Common a'
  ],[
    'Disagreement,World,!Dead,!Solution'
  ]
])

// H07. Les murs sont A. Les issues sont des sommets du même graphe.
// Un B vide ou en conflit avec les murs ne certifie aucun enfermement.
export const enclosure=program([
  [
    'Outside x,Exit x,!A x',
    'Outside y,Outside x,Voisin x y,!A y',
    'Target,B x',
    'Invalid,B x,A x',
    'Escape,B x,Outside x',
    'Boundary x,A x,Voisin x y,!A y'
  ],[
    'Enclosed,Target,!Invalid,!Escape'
  ]
])

// I04. Avant est un ordre strict TOTAL. Les deux relations B11 sont
// conservées pour tout quadruplet, les relations temporelles sont gardées.
export const intervals=program([[
  'Le x y,Avant x y',
  'Le x x,Domain x',
  'Sep b c d a,Avant b c,Domain d,Domain a',
  'Sep b c d a,Avant d a,Domain b,Domain c',
  'Meet b c d a,Le c b,Le a d',
  'Valid a b c d,Le a b,Le c d',
  'Before a b c d,Valid a b c d,Avant b c',
  'During a b c d,Valid a b c d,Le c a,Le b d',
  'Equal a b a b,Le a b',
  'Touch a b b d,Le a b,Le b d',
  'Cross a b c d,Valid a b c d,Avant a c,Avant c b,Avant b d'
]])

// I07. Égalité des images finales et, séparément, sûreté des deux ordres.
export const orders=program([
  [
    'AB x z,A x y,B y z',
    'BA x z,B x y,A y z',
    'FirstA x,A x y',
    'FirstB x,B x y'
  ],[
    'Different x,AB x z,!BA x z',
    'Different x,BA x z,!AB x z',
    'Blocked x,A x y,!FirstB y',
    'Blocked x,B x y,!FirstA y',
    'Mismatch,Different x'
  ],[
    'Commute,!Mismatch',
    'Swappable x,FirstA x,FirstB x,!Different x,!Blocked x'
  ]
])
