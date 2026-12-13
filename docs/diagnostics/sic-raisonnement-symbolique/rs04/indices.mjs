export const cell=n=>'case('+n%64+','+Math.floor(n/64)+')';
export function indices({scene,input}){
  const {model,access,start}=scene;
  const contexte=input.evidence;
  const faits=[];
  const ajouter=(...fait)=>faits.push({fait,instant:1,fin:2,ref:contexte,contexte});
  const corps=[...start.actors,...start.loads].map(n=>[n,(start.actors.includes(n)?'acteur':'charge')+'@'+cell(n)]);
  for(const [site,pigment] of Object.entries(access.switches)){
    const c=cell(+site);
    ajouter('commande',c);
    ajouter('contact',c);
    ajouter('marque',c,'indice-'+pigment);
    for(const [n,objet] of corps){
      if(+site===n)ajouter('occupe',objet,c);
      // Compatibilité géométrique faible. Le corps occupe une seule case
      // du même pavage. Son trajet et sa capacité à activer restent inconnus.
      else ajouter('compatible',objet,c);
    }
  }
  for(const g of model.gates){
    // Aucune marque visible sous le corps qui masque cette porte.
    if(g.cell===access.covered)continue;
    ajouter('variable',cell(g.cell));
    ajouter('marque',cell(g.cell),'indice-'+access.links[g.cell]);
  }
  for(const p of access.platforms){
    ajouter('variable',cell(p.cell));
    ajouter('marque',cell(p.cell),'indice-'+access.switches[p.control]);
    ajouter('indiceLien',cell(p.control),cell(p.cell));
    if(!corps.some(([n])=>n===p.control))ajouter('bloqué',cell(p.cell));
  }
  return {faits,contexte};
}
