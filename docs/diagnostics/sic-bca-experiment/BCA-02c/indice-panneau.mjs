// Only public grids and dispatched points enter this diagnostic.
import {observe} from '../BCA-02b/observateur.mjs';

function externalChange(previous,current,port) {
  if(!previous || !port) return null;
  const {rows,xy:[x,y]}=previous;
  if(port.hits.some(([l,t,r,b])=>l<=x && x<=r && t<=y && y<=b)) return null;
  const [l,t,r,b]=port.hits[0];
  let count=0;
  for(let j=t;j<=b;j++) for(let i=l;i<=r;i++) if(rows[j][i]!==current[j][i]) count++;
  return count;
}

export function monitor(initial) {
  const o=observe(initial);
  let previous,rows=initial;
  function proposal() {
    const {decision:raw,board,frame}=o.consider();
    if(raw?.kind!=='measure') return {frame,raw};
    const port=board.ports.find(p=>p.control===raw.control);
    const external=externalChange(previous,rows,port);
    const [l,t,r,b]=board.subjects.find(s=>s.source===raw.source).emblem;
    const target=[Math.floor((l+r)/2),Math.floor((t+b)/2)];
    return {frame,raw,external,conservative:external>0?null:raw.control,
      why:`Le panneau en (${raw.control}) partage une couleur avec le signe en (${target}). `+
        (external>0?`${external} pixels du panneau ont changé après le clic en (${previous.xy}). Un affichage seul reste plausible.`:
          'Une liaison visuelle seule ne prouve aucune commande.'),
      check:'Au prochain retour, chercher une nouvelle copie du sujet avec un motif. Si la grille reste identique, suspendre ce centre sur cette vue.'};
  }
  function predict(xy) {
    const prediction=o.predict(xy);
    previous={rows,xy:[...xy]};
    return prediction;
  }
  function update(next) {
    const result=o.update(next);
    rows=next;
    return result;
  }
  return {proposal,predict,update};
}
