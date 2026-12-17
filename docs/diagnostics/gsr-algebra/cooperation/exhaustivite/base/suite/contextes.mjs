// B57. Un cube (p,f) fixe les bits de p à 1 et laisse f libres.
// Les autres commandes, sauf celle étudiée, sont fixées à 0.
import {program} from './strates.mjs'

const cubes=[
  'Cube e x s p z,Rise e x p,Up s,Zero z',
  'Cube e x s p z,Fall e x p,Down s,Zero z',
  'Cube e x s p g,Cube e x s p f,Add p q y,Add f g y,Cube e x s q f',
]
const compute=program([[
  ...cubes,
  'Covered e x s p f,Cube e x s p g,Add f g y',
  'Covered e x s q f,Cube e x s p g,Add f g y,Add p q y'
],[
  'Prime e x s p f,Cube e x s p f,!Covered e x s p f'
]])

export function contexts(grid,report){
  if(!report.facts||report.monotone!==false)throw Error('observations brutes requises')
  const f=report.facts
  return compute({Rise:f('Rise'),Fall:f('Fall'),Add:grid.Add,Zero:[[0]],Up:[['+']],Down:[['-']]})('Prime')
}

// B60. Les deux rails On et Off sont complets. Réfuter un élargissement
// exige maintenant un témoin concret, sans test d'absence.
const positive=program([[
  'Rise e x p,Add p q x,Off e p,On e q',
  'Fall e x p,Add p q x,On e p,Off e q',
  ...cubes,
  'Bad e x s p z,Add p q x,On e p,Up s,Zero z',
  'Bad e x s p z,Add p q x,Off e q,Up s,Zero z',
  'Bad e x s p z,Add p q x,Off e p,Down s,Zero z',
  'Bad e x s p z,Add p q x,On e q,Down s,Zero z',
  'Bad e x s p g,Bad e x s p f,Add p q y,Add f g y,Add g t x',
  'Bad e x s p g,Bad e x s q f,Add p q y,Add f g y,Add g t x',
  'Need e x s p f y,Bad e x s p g,Add f g y,Cube e x s p f',
  'Need e x s q f y,Bad e x s p g,Add f g y,Add p q y,Cube e x s q f',
  'Done e x s p f i,Cube e x s p f,Add f i x',
  'Done e x s p f j,Done e x s p f i,Add i j y,Need e x s p f y',
  'Prime e x s p f,Done e x s p f t,Top t'
]])

export function positiveContexts(grid,report){
  if(!report.facts||report.monotone!==false||report.facts('Open').length)
    throw Error('table complète requise')
  return positive({On:report.facts('On'),Off:report.facts('Off'),Add:grid.Add,
    Zero:[[0]],Top:[[grid.Mask.length-1]],Up:[['+']],Down:[['-']]})('Prime')
}
