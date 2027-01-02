// The report contains two views of one evidence set. Neither is an
// admissible input to a solver. Rows stay attributable to their own gel.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {digest,read,save,sum} from '../harness.mjs';
import {startup} from './cross-origin.mjs';
import {ledger,inverse} from './cross-ledger.mjs';
import {integrate} from './cross-contrasts.mjs';

const dir='docs/unified/';
export const path=dir+'evidence/U878b-cross.json.gz',doc=dir+'U878-audit.md';
const table=(title,rows)=>['| '+title.join(' | ')+' |','|'+title.map(()=>'---|').join(''),
  ...rows.map(t=>{
    assert.equal(t.length,title.length);
    return '| '+t.map(s=>String(s).replaceAll('|',' / ')).join(' | ')+' |';
  })].join('\n');
const uniq=a=>[...new Set(a)].sort();
const gates=(list,k)=>list.filter(t=>t.attribution===k);
export function analyse(input){
  const {seed}=startup();
  const points=ledger(seed,input),openings=inverse(input.baseline);
  const native=gates(points,'development');
  const evidence=native.filter(t=>t.nativeBenefitOutsideSource);
  const totals={
    directional:native.map(t=>t.id),
    shared:gates(points,'joint').map(t=>t.id),
    internal:gates(points,'C').map(t=>t.id),
    distinctOrigins:uniq(points.flatMap(t=>t.sources)),
    targets:uniq(points.filter(t=>t.attribution!=='C').map(t=>t.target)),
    demonstrated:uniq(evidence.map(t=>t.target)),
    demonstratedFamilies:uniq(evidence.map(t=>seed.jeux.find(q=>q.jeu===t.target).famille)),
    freeBenefitRate:null,eligibleRate:null};
  const methods=input.baseline.starts.flatMap(t=>t.rows.flatMap(r=>r.methods));
  const reach={calls:sum(methods,t=>t.uses),methods:uniq(methods.map(t=>t.id)).length,
    options:uniq(methods.flatMap(t=>t.degree)),selected:sum(methods,t=>t.issued)};
  assert.deepEqual(reach,{calls:727,methods:11,options:[1],selected:678});
  return {version:1,points,openings,totals,reach,input};
}
export function render(q){
  const {input:p,points:links,openings:open,reach}=q;
  const {starts,totals:t}=p.baseline;
  const first=[...links].sort((a,b)=>a.id.localeCompare(b.id));
  const lines=['# U878b · Ce qui a servi dans un autre problème','',
    '[Mandat et gel](U878-fecondite.md) · [Mesures détaillées](evidence/U878b-cross.json.gz) · [Calcul](../../scripts/unified/transmission/cross-report.mjs) · [Registre](distillation/registre.md)','',
    '**CATL aide HOLE à reconnaître la classe à régler. HOLE aide MIND à réserver la deuxième mesure d’une même enquête.** Dans THER, la préférence pour une action informative issue de HOLE épargne trois sondes et 9 260 transitions. Ces trois services ont un effet local vérifié sur des cibles de développement. Leur liaison explicite constitue un apport utile. Leur accès sans indication n’a pas été éprouvé. La contribution séparée des coefficients transmis de MIND à THER reste ouverte. Aucune attribution transitive de CATL à THER.','',
    'Le contrôle de chaque lien distingue l’occasion, la liaison, son influence et sa limite. Les quatre dossiers inter-familles portent sur trois cibles, avec deux effets sur les crédits et un sur la dépense d’enquête. Les trois dossiers LS sont de conception commune. Trois autres concernent une opération interne sur données construites. Il serait injustifié de diviser ces résultats par les 1 560 paires du tableau ou d’y voir un taux de réussite prospective.','',
    '## Vue orientée, une preuve par identifiant','',
    table(['Lien','Origine de la piste','Bénéficiaire','Principe','Gel','Niveau','Conclusion locale'],first.map(t=>
      ['['+t.id+'](#'+t.id.toLowerCase()+')',t.origin,t.target,t.stable,t.tag,t.category+' / '+t.level,t.verdict])),'',
    'V1 porte sur le service employé dans le dispositif indiqué. Il ne certifie ni acquisition durable ni supériorité de la méthode. L05 à L07 conservent la direction du relevé de départ. Les deux membres de cette famille ont contribué au développement. Une même preuve ne peut augmenter le nombre de bénéficiaires en changeant de vue.','',
    '## Les dix attributions',''];
  for(const r of first){
    const where=r.witnesses.map(w=>p.batches.find(t=>t.tag===w.tag).pairs[w.index]);
    lines.push('### '+r.id,'','**'+r.origin+' → '+r.target+'** · '+r.instant+' · ['+r.from+' → '+r.tag+']('+r.report+')','',
      r.need+' '+r.path,'',r.limit,'',r.change+' '+r.boundary,'');
    if(where.length){
      lines.push('Dans ces retraits, le coût local en transitions inclut le retour quand il existe. Les totaux comprennent toute la partie, même après divergence. La première valeur est celle du lecteur complet.','',
        table(['Variante','Niveaux','Premier écart','Même solde avant','Coût local','Coût total','Pic branches'],
        where.map(v=>[v.arm,v.full.won+' / '+v.control.won,v.start?.at??'aucun',
          v.start?v.comparableBefore?'oui':'non':'—',
          v.start?[v.fullCharge?.edges??'—',v.controlCharge?.edges??'—'].join(' / '):'—',
          v.full.spent.edges+' / '+v.control.spent.edges,v.full.peak+' / '+v.control.peak])),'');
    }
    lines.push('**Épreuve suivante.** '+r.next,'');
  }
  lines.push('## Compositions et retour aux applications antérieures','',
    table(['Cible','A','B','Sans','A seul','B seul','Ensemble','Interaction','Crédits en aval'],
      p.summary.map(s=>[s.name,s.x,s.y,...s.arms,s.interaction,s.later])),'',
    'Ces comparaisons retirent des déclarations nécessaires à la mobilisation conjointe. Chaque ligne compte un déblocage initial et ses suites. Leur somme ne constitue aucun gain de campagne. Sur les six comparaisons de trajectoires publiées ci-dessous, une suite identique permet de localiser des choix communs. Une ablation historique doit être réexécutée pour attribuer le même effet à une version ultérieure.','',
    table(['Gel','Application','Anciens crédits','U876','Même empreinte de gestes'],
      p.evolution.map(t=>[t.tag,t.code,t.old,t.current,t.equal?'oui':'non'])),'',
    '**Retour au parent.** THER motive une extension du calcul de MIND aux contributions multiples. Réemploi logiciel établi, maintien de la source mesuré, bénéfice de cette extension seule sur un troisième utilisateur encore inconnu. La prochaine vérification gardera les deux contraintes et interdira seulement de compter plusieurs fois une valeur.','');
  lines.push('## Recherche inverse sur les seize premières ruptures','',
    'Sur les 270 niveaux des 40 départs autorisés, 171 crédits, 15 essais ouverts, une observation sans commande et 83 niveaux inaccessibles à cette mesure. Le dernier solde publié dans le tableau porte sur les transitions et les recherches. Les autres compteurs, les demandes et les coûts de réception sont dans la donnée détaillée.','',
    table(['Cas','Gestes','Projets initiaux','Consultations du cours','Décision du cours','Solde','Rupture à examiner'],open.map(x=>{
      const a=x.observed,l=a.left;
      return [x.code+' L'+x.level,x.gestures,a.choices,a.registered,a.issued,l.edges+' / '+l.walks,
        x.inference.resource??x.inference.why];
    })),'',
    '**Limite de mesure.** Le canal enseigné n’enregistre aucune consultation sur 15 de ces ruptures. D’autres programmes et l’atlas peuvent être actifs. Ce relevé ne déclare aucune absence de besoin sur cette seule base. Les libellés suivants sont des pistes de l’examinateur. Les requêtes horodatées de K et les éventuels retraits à effectuer restent séparés.','',
    '**SS09 L2.** K dispose d’une demande de correspondance et d’une question d’effet conjoint. Le premier calcul consomme 37 023 développements, deux recherches et les 300 000 transitions. Le calcul d’activation rapporte une coupure. Ses dépenses sont imbriquées dans les appels, elles ne se somment pas. Aucun candidat ne parvient à l’arbitre. Sur SS06 et SS18 le solde de transitions s’épuise aussi. Sur SS08 et SS10, la limite atteinte porte sur les recherches.','',
    '**LS19 L2.** Le lecteur formule 31 besoins. Treize restent sans influence observée. Les 18 liaisons calculées sont écartées faute de transformation compatible. Le contrôle du groupe reste pertinent, tandis que l’effectif des positions occupées exclut la simple permutation. Pour les causes compatibles, il manque une prévision qui les départage sur un retour accessible.','',
    table(['Cas','Service plausible','Besoin reformulé après examen','Épreuve ou raison de suspendre'],
      open.map(x=>[x.code,x.inference.service,x.inference.need,x.inference.challenge])),'',
    '## Une liaison unique et des réussites à revoir','',
    'Les 28 déclarations et les 900 formes ont des identités et des fonctions distinctes. Sur U876, '+t.forms+' identifiants de formes figurent dans les appels enregistrés et '+t.terms+' catégories de propositions dans les feuilles des consultations abouties. Un effet dans le code peut échapper à ces journaux. Une catégorie peut regrouper plusieurs déclarations. Une occurrence ne suffit pas à établir la nécessité d’une forme.','',
    table(['Jeu','Besoins','Consultations reliées','Choix du cours','Gestes de crédit du cours','Termes attestés'],
      starts.filter(r=>r.plans.needs).map(r=>[r.code,r.plans.needs,r.plans.connected,
        r.plans.selected,r.plans.selectedCredits,r.course.join(', ')||'—'])),'',
    'Les '+reach.calls+' consultations reliées suivent '+reach.methods+' graphes. Chaque requête interne de ces graphes dispose d’un seul fournisseur enregistré. CATL au niveau 1 utilise la même liaison sur huit gestes, mais la première décision compare neuf candidats de jeu. Fournisseurs intellectuels et gestes possibles répondent à deux questions distinctes. Le rendement conditionnel et l’accessibilité sans suggestion restent non estimables.','',
    '**Recherche de retour proposée.** L’apport de RLAI consiste à préparer une suite révisable pour une commande consommable. Son rapprochement avec THER déjà résolu est recevable si une action de lecture réduit les choix futurs et si deux retours exigent des suites différentes. Une tâche interne analogue est de choisir des mesures non répétables avant de trancher entre deux méthodes. Si toutes les suites restantes coïncident, conserver la voie linéaire. Il faut tester la nécessité d’une bifurcation et sa dépense avant de parler d’un autre bénéficiaire.','',
    '## Vue C séparée et contrôles','',
    'U877 fournit un contrôle négatif pour la portée du rappel. L’ancienne recomposition perd 96 des 128 décisions après la correction, sans gain en sens inverse. La configuration corrigée gagne 14 cas et en perd deux sur 32. L’apparence seule ne suffit pas pour choisir la bonne règle. Ne pas attribuer cette perte à une seule cause. [Détail des deux composantes](U877-resultats.md).','',
    'Les matrices internes U863, U866 et U875 conservent leurs propres domaines. La transcription de l’interaction U863 est rectifiée en vérifiant les quatre conditions. 448 − 448 − 239 + 28 = −211. Le résultat archivé ne change pas. L’utilité d’une vérification quand la voie littérale manque coexiste avec un surcoût quand elle reste disponible.','',
    'Les entrées de la matrice, le diagnostic des enseignants et les résultats restent hors du lecteur. Aucune activation, aucun droit de lecture ni budget supplémentaire. Le calcul ci-dessous reconstruit les dossiers sur les archives de développement et les contrôles C déjà publiés.','',
    '```powershell','node --max-old-space-size=5120 scripts/unified/transmission/cross-report.mjs','```','');
  return lines.join('\n');
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const q=analyse(integrate()),s=render(q);
  if(process.argv[2]==='--write'){
    assert(!existsSync(path)&&!existsSync(doc));
    save(path,q);writeFileSync(doc,s);
  }
  assert.deepEqual(read(path),JSON.parse(JSON.stringify(q)));
  assert.equal(readFileSync(doc,'utf8').replaceAll('\r\n','\n'),s);
  console.log(q.totals,q.reach,digest(q));
}
