import assert from 'node:assert/strict';
import {writeFileSync,readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {verdict} from './historical-verdict.mjs';
import {openCode} from './discovery-roster.mjs';

// Human interpretation lives on the examiner's side of the boundary.
// These are candidate abstractions to refute, never inputs to a player.
export const lexicon={
  itinerary:['cours conditionnel','courses','Vérifier la validité du prochain pas et la ressource à préserver, y compris quand le plus court trajet la consomme'],
  field:['loi de déplacement','field-study','Confronter deux causes du même déplacement à une immobilisation prédite par une seule'],
  induction:['induction par contexte','examples','Éprouver une même géométrie sous deux conventions de lecture distinctes'],
  contributions:['effet conjoint de réglages','superposition','Faire varier une contribution avec et sans dépendance à un autre réglage'],
  contact:['contact projeté','relations','Comparer le même contact comme but, moyen et empêchement avec des coûts de détour distincts'],
  occupation:['prolongement d’une disposition','occupation','Distinguer la condition minimale et la répétition déjà présente avant toute action'],
  lineContact:['sélection et portée','contact-study','Comparer une sélection qui révèle les adresses avec une sélection qui déplace aussi un porteur'],
  diagnosis:['réponse transitoire','diagnosis','Opposer une réponse provisoire informative à un changement sans conséquence stable'],
  access:['accès après arbitrage','relations','Isoler l’origine réelle du secours et retirer sa faculté de nomination après le filtre ordinaire'],
  response:['sonde de déplacement','relations','Comparer une sonde qui sépare les lois encore utiles à une sonde qui ne change aucun projet'],
  transformation:['changement de propriété','accord','Inverser la dépendance entre accès à une opération et propriété nécessaire à la suite'],
  registration:['alignement récurrent','alignment','Vérifier la stabilité du repère lorsque deux axes ont le même appui'],
  relative:['mouvement relatif','relational-motion','Chercher si la fonction exige le même porteur ou seulement une position relative préservée'],
  reconciliation:['contraintes de correspondance','insets','Dissocier une valeur absolue d’une relation à un exemple et isoler le secours'],
  endurance:['danger en mouvement','survival','Comparer l’attente et le départ à durée égale avec une menace autonome'],
  assignment:['séparation topologique','topology','Opposer une frontière nécessaire à deux régions seulement contiguës'],
  discovery:['nouveau point de vue','survey','Comparer le détour informatif au retour direct quand l’indice est déjà acquis'],
  correspondence:['atteinte d’une cible liée','relations','Séparer l’atteinte géométrique de la satisfaction d’une contrainte à distance'],
  responseTo:['sonde adressée','relations','Opposer une réponse purement locale à la transformation d’une permission future'],
  binding:['liaison d’une commande','inferences','Éprouver la stabilité du lien après permutation des destinataires'],
  distribute:['distribution sous contraintes','commitments','Comparer une distribution commune à plusieurs interprétations et un choix local irréversible'],
  diagram:['signe et intervention','writing','Comparer deux signes de même forme dont l’un réagit après un délai'],
  completeValue:['valeur manquante','missing','Comparer une édition à distance et une édition sous le foyer actif'],
  dependent:['placement conjoint','companion','Tester la dissociation temporaire de deux participants et la reprise de leur relation'],
  orderedResponses:['ordre des effets','register-study','Vérifier si permuter les interventions commute ou modifie la prochaine commande utile'],
  coincidence:['coïncidence de positions','relations','Tester si la rencontre doit être simultanée ou si un passage suffit']
};
export function entry(code,pairs){
  const xs=pairs.filter(t=>t.code===code);
  const lost=xs.filter(t=>t.lost&&!t.remaining);
  const leaders=lost.length?lost:xs.filter(t=>!t.remaining);
  const best=leaders.toSorted((a,b)=>b.lost-a.lost||b.times-a.times)[0]??xs[0];
  const [label,,next]=lexicon[best.relation];
  return {
    page:'../U769-attribution.md#'+code.toLowerCase(),
    method:lost.length?lost.map(t=>lexicon[t.relation][0]).join(', '):label+' à isoler',
    up:lost.length?'Dépendance sur source, parent à tester':'Hypothèse, secours à distinguer',
    down:'Réemploi à tester',next
  };
}

const target='docs/unified/U769-attribution.md';
const show=s=>s==null?'arrêt':s[0]===6?'('+s.slice(1).join(',')+')':String(s[0]);
const seconds=us=>(us/1e6).toFixed(2).replace('.',',');
export function render({refs,pairs,info}){
  const lines=[
    '# U769b · Quelles propositions ont fait la différence sur les 40 réussites historiques ?','',
    '[Mandat](GSA-distillation-bidirectionnelle.md) · [Protocole gelé](U769-protocole.md) · [Registre par jeu](distillation/registre.md) · [Preuves](evidence/U769b-authority.json.gz) · [Vérificateur](../../scripts/unified/historical-verdict.mjs)','',
    'H reproduit les 40 victoires, les 270 niveaux, les 7 078 gestes et chaque dossier de décision U722b. Sur 67 retraits fixés avant expérience, 61 font disparaître la relation élue. Parmi eux 39 coûtent au moins un niveau, sur 31 jeux et 21 relations. Dans les 22 autres, huit réduisent le nombre de gestes, sept le maintiennent et sept l’augmentent. Les six cas restants sont des témoins négatifs. Une perte mesure ici la dépendance à un droit de proposition dans cette politique et avec ce budget. Elle ne prouve ni que tout solveur en a besoin, ni qu’un calcul de cette famille a disparu.','',
    '| Développement | Jeux | Paires | Relation disparue | Geste ou arrêt différent | Perte de niveau | Jeux affectés |',
    '|---|---:|---:|---:|---:|---:|---:|'];
  for(const population of ['A','B']){
    const xs=pairs.filter(t=>openCode(t.code).population===population),lost=xs.filter(t=>t.lost);
    lines.push('| '+[population,new Set(xs.map(t=>t.code)).size,xs.length,xs.filter(t=>!t.remaining).length,
      xs.filter(t=>t.motion).length,lost.length,new Set(lost.map(t=>t.code)).size].join(' | ')+' |');
  }
  lines.push('','Le groupe 42 est présent en A et en B. Il ne s’agit pas de deux échantillons indépendants. Aucun cas du jury. Dans 16 paires le premier changement de relation précède la première différence de commande. Dans trois autres, le décideur change avec des gestes et des retours identiques. Six fois le dossier entier est identique. Aucun score n’est additionné entre retraits du même jeu.','',
    '## Ce que le retrait établit','',
    '- Le mouvement relatif manque dans huit des onze essais qui le privent de nomination. Sur SS07 il reste deux niveaux, sur SS10 aucun. Sur DIM6 la relation ne gouvernait que deux gestes et son retrait ne change aucune commande. Le contact, lui, change le niveau atteint dès le premier départ. Il faut distinguer la fonction, son porteur et le moment où ce porteur peut changer. [Retour dans K et contre-exemple](distillation/DIM6.md).',
    '- Sur LS20, le retrait du changement de propriété agit sur le raisonnement au geste 17 et sur la commande au geste 21. Il reste un niveau sur sept. Priver la découverte de nomination économise 18 gestes au dernier niveau, alors que la même intervention coûte un niveau sur LS19. Chercher ce qu’une exploration peut encore départager avant de payer le détour.',
    '- La perte de vitesse peut être substantielle à score égal. Sur LOGI le recours aux itinéraires fait passer le coût de 239 à 16 gestes. Sur CATL et HOLE son retrait économise quatre et un gestes. Cette famille ne peut pas bénéficier d’une priorité inconditionnelle.',
    '- Dans les quatre retraits de la mise en correspondance, les 75 commandes de FT09 deviennent 74 décisions d’accès et une sonde. Sur DNOI, RLAI et SYME, le même mécanisme prend 54, 16 et 72 décisions. Les quatre jeux sont encore terminés. Le [filtre ordinaire](../../src/gsa/factors/relations.mjs#L245) précède des [décisions de secours](../../src/gsa/factors/agent.mjs#L1431). Les six retraits nommés access laissent leurs 211 décisions et tous leurs dossiers identiques. Ces retraits ne testent donc pas une suppression effective de ce secours.',
    '','## Comment lire chaque fiche','',
    'Les numéros de gestes partent de 1 au début du jeu. La colonne Relation donne le premier changement de relation sur le préfixe commun. La suivante donne le premier geste ou arrêt différent avec la substitution à cet instant. Avant ce geste, chaque action et chaque image publique sont vérifiées identiques. Le nom lié renvoie à un producteur ou à la fonction commune, plusieurs producteurs pouvant partager le même nom. Les commandes chiffrées désignent une action native, les couples une position de clic. CPU en secondes par processus. Les écarts de temps sur un seul passage concurrent ne sont pas une mesure de vitesse robuste.','',
    'Les fiches désignent la première condition à éprouver. Pour la montée, conserver la version H, séparer les calculs de l’élection, isoler la condition identifiée et la tester sur une autre situation. Pour la descente, faire produire le projet à partir des seuls faits et des besoins, puis retirer le lien effectif et tester le cas où il faut s’abstenir. Le calcul direct et la règle simple restent nécessaires. Les autres versions ont leurs propres verdicts dans le registre. Aucun parent n’a été modifié par cet audit.','');
  for(const [code,{r}]of refs){
    const cases=pairs.filter(t=>t.code===code);
    const {population,fold}=openCode(code),summary=entry(code,pairs);
    lines.push('## '+code,'',
      population+' · groupe '+fold+' · H '+r.won+'/'+r.levels+' en '+r.steps.length+' gestes · '+seconds(r.cpuUs)+' s CPU.','',
      '| Retrait | Élections avant → après | Relation | Geste ou arrêt | Niveaux | Gestes | CPU |',
      '|---|---:|---|---|---:|---:|---:|');
    for(const t of cases){
      const {role:h,motion:m}=t;
      const [meaning,module]=lexicon[t.relation];
      const a=h?h.at+' · '+h.from+' → '+h.to:'identique';
      const b=m?m.at+' (N'+m.level+') · '+show(m.before)+' → '+show(m.after)+' · '+m.from+' → '+m.to:'aucun écart';
      const link='['+t.relation+'](../../src/gsa/factors/'+module+'.mjs) · '+meaning;
      lines.push('| '+[link,t.times+' → '+t.remaining,a,b,t.won+'/'+t.levels,t.steps,seconds(t.cpu[1])].join(' | ')+' |');
    }
    lines.push('','**Vers le parent.** '+summary.up+'. **Vers un descendant.** '+summary.down+'. '+summary.next+'.','');
  }
  lines.push('## Reproduction et limites','',
    'Sous Node 24.22.1, la campagne utilise quatre processus de travail, avec un processus neuf par parcours. Révision de calcul `'+info.source+'`. Les 107 rejeux contrôlent les 18 368 gestes dont 29 annulations et neuf remises à zéro. Le coût CPU cumulé des pilotes atteint '+seconds(info.total.cpuMs*1000)+' s, dont '+seconds(info.controls.cpuMs*1000)+' s pour H. Le maximum d’un processus atteint '+(info.total.peakKiB/1024).toFixed(1).replace('.',',')+' Mio. Les durées par geste et les branches du solveur historique ne sont pas disponibles dans cette projection. Les preuves conservent coûts, empreintes des déclarations complètes, gestes, retours, origine élue par geste et références des rejeux physiques. Les déclarations intégrales des variantes requièrent la réexécution de la campagne.','',
    '```sh',
    '# Dans une copie propre du gel U769a, vers un nouveau dossier',
    'node scripts/unified/historical-withdrawals.mjs ../u-lab/U769-historical 4',
    '# Depuis la version des preuves, si les originaux locaux sont disponibles',
    'node scripts/unified/historical-verdict.mjs ../u-lab/U769-historical',
    '# Vérifications sur les preuves distribuées',
    'node scripts/unified/historical-verdict.mjs',
    'node scripts/unified/historical-report.mjs',
    'node --test tests/unified/common-historical-verdict.test.mjs',
    '```','',
    'Une nouvelle campagne a ses propres coûts et empreintes brutes. Lui donner un autre fichier de sortie en deuxième argument du vérificateur. Les gestes doivent concorder avec le témoin. Pour relancer séparément les rejeux physiques de l’archive, passer `--replay` au vérificateur.');
  return lines.join('\n')+'\n';
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const report=render(verdict());
  if(process.argv[2]==='--write')writeFileSync(target,report);
  assert.equal(readFileSync(target,'utf8').replaceAll('\r\n','\n'),report);
  console.log('checked',target);
}
