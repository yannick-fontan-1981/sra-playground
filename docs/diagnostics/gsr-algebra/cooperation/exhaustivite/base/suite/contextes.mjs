// B57. Un cube (p,f) fixe les bits de p à 1 et laisse f libres.
// Les autres commandes, sauf celle étudiée, sont fixées à 0.
import {program} from './strates.mjs'

const compute=program([[
  'Cube e x s p z,Rise e x p,Up s,Zero z',
  'Cube e x s p z,Fall e x p,Down s,Zero z',
  'Cube e x s p g,Cube e x s p f,Add p q y,Add f g y,Cube e x s q f',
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
