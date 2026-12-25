// A winning translation can provide an example of the site to enter.
// Retain only the marks and relative resolution of the participants.
// Credit records an association and not the mechanism of the encounter.
import {at,unit,move} from './scene.mjs';
import {tiles} from './tiling.mjs';
import {emblems,unique,signature} from './marks.mjs';
import {encode,predict,checkTree} from './induction.mjs';

export const distinctions=['seenAtCredit','sameActor','identifiable','single','composite','severalLayers'];
export const checkEntry=model=>checkTree(model,distinctions);
export function reading(m,a,cell,previous){
  const {tag,d}=a;
  const symbol=cell.copies===1?signature(m,[cell]):undefined;
  const lesson=symbol?{d,tag,symbol}:undefined;
  const mask=encode({seenAtCredit:symbol&&previous?.symbol===symbol&&previous.d===d,
    sameActor:tag===previous?.tag&&previous.d===d,identifiable:!!symbol,
    single:cell.copies===1,composite:cell.fragments.length>1,severalLayers:cell.fragments.length>2},distinctions);
  return {mask,lesson};
}
export function faced(s,a,c,previous){
  if(!a||!move(c.d))return;
  const grid=tiles(s,a.d,a.phase);
  if(!grid)return;
  const m=emblems(grid),who=unique(m,a.tag),cell=who&&m.at(at(who.p,unit[c.d]));
  if(cell)return reading(m,a,cell,previous);
}
export function rank(tree,mask,guards){return predict(tree,mask,guards,distinctions)}
export function proposeEntry(s,memory,tree){
  const note=memory.entry;
  if(!note||!tree)return;
  const grid=tiles(s,note.d);
  if(!grid)return;
  // Adjacent shapes may join, misleading the segmentation cost. An
  // earlier phase is a second hypothesis, only if both identities fit.
  const grids=[grid];
  if(note.phase&&String(note.phase)!==String(grid.phase))grids.push(tiles(s,note.d,note.phase));
  const fits=grids.map(m=>match(emblems(m),note,tree)).filter(Boolean);
  if(fits.length===1)return fits[0];
}
function match(m,note,tree){
  const actor=unique(m,note.tag),destination=unique(m,note.symbol);
  if(!actor||!destination||actor===destination)return;
  const {mask,lesson}=reading(m,note,destination,note);
  if(!lesson||lesson.symbol!==note.symbol)return;
  const guards=[],prior=rank(tree,mask,guards);
  if(prior<=.5||prior<=tree.belief)return;
  return {m,actor,destination,note,comparison:{mask,guards,prior}};
}
