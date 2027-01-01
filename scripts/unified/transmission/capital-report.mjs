// Render only numbers checked against the two frozen archives.
const table=(headers,rows)=>[
  '| '+headers.join(' | ')+' |',
  '|'+headers.map(()=> '---').join('|')+'|',
  ...rows.map(r=>'| '+r.join(' | ')+' |')
].join('\n');
const command=c=>c?.p?'clic ('+c.p.join(', ')+')':c?.d??'aucune';
const block=b=>b?'L'+b.level+' · '+b.reason:'terminé';
const n=(obj,k)=>obj[k]??0;
export function render(record){
  const {pictures:{U858b:a,U859b:b},register:course}=record;
  const t=a.summary.active,summary=t.usage,base=a.summary.empty;
  const forms=t.atlas.rows.filter(r=>r.logged).sort((x,y)=>y.found-x.found);
  const rows=Object.entries(record.pictures).flatMap(([k,p])=>Object.entries(p.summary).map(([arm,s])=>{
    const c=s.cost;
    return [k,arm,c.complete,c.won,c.gestures,s.delta.losses,c.spent.search,c.spent.edges,c.spent.probes,
      c.spent.tests,c.branches,Math.round(c.cpuMs)];
  }));
  return [
    '# U860b · Que sait faire K et de quelles preuves dispose-t-on ?',
    '[Mandat](GSA-distillation-apprentissage-autonome.md) · [Annexe historique inchangée](GSA-capital-intellectuel-U858b.md) · [Index](U860-apprentissage.md) · [Données](evidence/U860b-capital.json.gz) · [Vérificateur](../../scripts/unified/transmission/capital-results.mjs)',
    '## Conclusion et portée',
    'K instruit gagne '+t.delta.gained+' niveaux sur les mêmes départs, conserve les '+base.cost.won+' anciens crédits et modifie trois trajectoires. Le retrait de la liaison entre le cours et la décision restitue les '+a.summary.unlinked.delta.unchanged+' trajectoires sans cours. L’effet est causal pour le dispositif de transmission dans ce gel de développement. Les données ne permettent pas de l’attribuer à chacune des quinze déclarations isolément.',
    'Le principal obstacle apparaît dans la structure des preuves. Les '+summary.activation.connected+' consultations abouties suivent '+summary.compositions.length+' graphes. Dans chacun, chaque étape n’a qu’un seul producteur enregistré. Le programme reconstruit la preuve sur des rôles locaux, avec les dépendances fournies. Aucune de ces consultations ne départage deux raccordements concurrents. Il reste possible de choisir entre plusieurs actions physiques. Les deux formes de choix sont comptées séparément.',
    'La prochaine question pour M et l’enrichissement relationnel est de chercher une capacité à partir d’un effet souhaité, puis de déterminer quand ses propriétés permettent une nouvelle composition. Le nombre de consultations passées ne renseigne pas sur cette possibilité pour les formes encore silencieuses.',
    '## Retraits, coûts et transfert',
    table(['Gel','Bras','Fins sur 40','Crédits sur 270','Gestes','Pertes','Développements','Transitions','Sondes','Vérifications','Branches max','CPU ms'],rows),
    '« empty » désigne le même noyau sans cours, « passive » la lecture sans prise de décision par le cours, « unlinked » le retrait du raccordement et « restart » une nouvelle exécution à cours chargé. La répétition vérifie les '+a.games.length+' empreintes de gestes et les '+a.games.length+' journaux de décision dans chaque gel. Elle ne forme pas un nouvel échantillon, ni une preuve de rétention après apprentissage.',
    'Les 5 jeux officiels exposés passent de '+base.official.finished+' fins et '+base.official.won+' crédits à '+t.official.finished+' fins et '+t.official.won+' crédits sur '+t.official.levels+'. Les 35 créations passent de '+base.domestic.finished+' et '+base.domestic.won+' à '+t.domestic.finished+' et '+t.domestic.won+' sur '+t.domestic.levels+'. Ces sous-ensembles sont tous deux de développement. Aucune mesure sur le jury.',
    'Coût sur les '+a.matchedLevels+' couples départ–niveau atteints des deux côtés, depuis l’ouverture du niveau jusqu’à sa fin ou son premier blocage. La durée et les choix peuvent différer au sein de chaque couple. Il ne s’agit donc pas de préfixes imposés. Les CPU des tableaux complets proviennent des sessions historiques, sans attribution de vitesse entre deux passages.',
    table(['Gel','Bras','Branches cumulées','Recherches','Développements','Transitions','Enquêtes','Sondes','Vérifications'],
      Object.entries(record.pictures).flatMap(([tag,p])=>Object.entries(p.shared).map(([k,v])=>
        [tag,k,v.branches,v.walks,v.search,v.edges,v.investigations,v.probes,v.tests]))),
    'Entre U858b et U859b le cours est identique. Les '+b.summary.active.delta.unchanged+' parcours déjà identiques à K vide restent inchangés et les trois parcours améliorés aussi. Seule une trajectoire passive change entre les deux gels ('+record.delta.changes.passive.join(', ')+'). La réserve de réception rétablit deux crédits. Le passif de U859b termine encore LS20 en sept gestes de moins que son K vide. Voir le [contrôle croisé](U859-resultats.md).',
    '## Ce que le changement de décision démontre',
    table(['Jeu','Premier geste différent','Sans cours','Avec cours','Crédits avant','Après','Écart gestes'],
      t.delta.detail.map(d=>[d.code,d.first.at,command(d.first.reference.command),command(d.first.tested.command),
        d.before,d.won,d.extra])),
    '- [CATR](U853-resultats.md) associe des contributions à des commandes et confronte deux formes d’agrégation fournies. Le réglage local et le choix entre conventions ne démontrent pas l’invention de leur langage.',
    '- [LS20](U857-resultats.md) révise une règle de déplacement quand une longueur de cinq échoue à expliquer une longueur de huit. La généralisation à la place libre fait partie du langage fourni. La mesure, la restriction et le réemploi sont locaux.',
    '- [LOGI](distillation/LOGI.md) révise les connexions et peut apprendre en observant un autre projet. L’équivalence par décompte est fournie. Les quatre conditions de [U858](U858-resultats.md) donnent 3, 5, 3, 6 crédits, soit une interaction de +1. Le gain face au contemporain est de quatre crédits. L’oubli inter-niveau fait tomber le résultat de 6 à 4. Un transfert hors lignée demeure à éprouver.',
    'Le dispositif explicite atteint V1 sur les emplois vérifiés. Les trois jeux ont été étudiés pendant la conception. La mémoire native peut durer une partie. Les descendants V2 après redémarrage, le transfert V3 et la rétention V4 restent hors preuve pour ces trois gains. Les expériences [U845](U845-resultats.md) et [U847](U847-resultats.md) restent des lignées C séparées.',
    '## Patrimoine explicite et rattachements',
    'Les cinq éditions contiennent '+course.occurrences.length+' occurrences pour '+course.rows.length+' définitions distinctes, '+course.needs.length+' besoins et '+course.parents.length+' libellés de parents. Le parent est une relation déclarée. Son nom n’atteste ni la lecture d’un parent exécutable distinct ni un transfert. Les variantes de changement d’attribut et d’agrégation coexistent. Leur fusion reste injustifiée.',
    table(['Édition','Taille','Ajouts','Retraits'],course.editions.map(e=>[e.edition,e.size,e.added.length,e.removed.length])),
    table(['Famille requise','Propositions actives','Besoin','Parent','Preuves liées','Projets retenus','Niveaux distincts'],
      summary.relations.map(x=>[x.kind,course.rows.filter(r=>r.definition.proposition.kind===x.kind).map(r=>r.definition.proposition.proposal).join(', '),
        x.needs.join(', '),x.parents.join(', '),x.bindings,x.retained,x.episodes])),
    'Une liaison est une feuille de la preuve sélectionnée avant décision. Un projet retenu inclut la requête de cette preuve dans sa portée et émet une commande. Plusieurs relations participent à la même décision. Les colonnes ne s’additionnent pas. Le champ eligible fournit les familles chargées, pas leur applicabilité. Certaines opérations interviennent plus tard. Par exemple continuation ne figure dans aucune feuille de cette recherche mais predictSite peut consulter la proposition free-space lors de la projection. Les journaux historiques ne mesurent pas séparément tous ces appels.',
    table(['Feuilles du cours','Étapes','Consultations','Projets retenus','Ouvertures','Un seul raccord par étape'],
      summary.compositions.map(c=>[c.terms.join(' · '),c.steps.length,c.usage.asked,c.usage.selected,c.sites.join(', '),c.unique?'oui':'non'])),
    '## Occasions, révisions et atlas',
    table(['Départ','Demandes locales','Consultations','Liaisons','Projets retenus','Concordances','Démentis','Sans mesure','Sans retour'],
      [...summary.byGame,{code:'Ensemble',...summary.activation}].map(x=>[x.code,x.needs,x.asked,x.connected,x.selected,
        ...['confirmed','contradicted','unmeasured','absent'].map(k=>n(x.reception,k))])),
    'L’unité est un tour portant un besoin local de changement, en incluant les décisions d’abstention. Une même condition peut persister. Un retour peut porter sur le geste d’autrui. Les réponses terminales sans image restent sans mesure. Une concordance vérifie une prévision locale et ne compte pas comme une règle acquise. Sur LS19, 15 tours manquent d’influence observée et les 18 autres ne trouvent aucune transformation compatible.',
    'L’atlas est relié au [catalogue vérifié U836b](U836-carte.md). La reprise du dernier relevé de chaque tour évite de compter plusieurs fois les mêmes consultations au choix, à l’engagement et au retour. '+t.atlas.calls+' consultations donnent '+t.atlas.overall.responses+' mentions de formes dans une réponse. Une réponse peut mobiliser plusieurs formes. Les '+t.atlas.overall.responded+' identités sont celles déjà observées lors de la campagne historique. L’applicabilité des autres formes, l’influence propre sur le choix et la nécessité de chaque calcul sont inconnues.',
    table(['Famille','Catalogue','U835','U858b','Mentions'],
      Object.entries(t.atlas.groups).map(([k,x])=>[k,x.total,x.prior,x.responded,x.responses])),
    table(['Forme','Réponses','Tours distincts','Départs','Avant choix','Engagement','Réception'],forms.map(r=>[
      r.id,r.found,r.decisions,r.openings.length,...['before','commit','return'].map(k=>n(r.phases,k))])),
    '## Premier blocage des 40 parties',
    'Les '+a.claims.attribution['first-addition']+' premiers blocages levés donnent accès à '+a.claims.attribution['later-enabled']+' crédits ultérieurs. Il reste '+a.claims.attribution.open+' premiers niveaux ouverts et '+a.claims.attribution.unseen+' niveaux non atteints. Le motif décrit le dernier arrêt constaté et peut être en aval de la cause. La colonne H reprend le professeur isolé de U850. Le nombre de gestes retenus décrit le projet issu de la demande enseignée.',
    table(['Départ','Lot','H','K vide','K instruit','Arrêt initial','Arrêt actuel','Suite gagnée','Gestes retenus'],
      a.games.map(g=>[g.code+(g.official?' *':''),g.group,g.h.won,
        g.paths.find(p=>p.arm==='empty').won,g.paths.find(p=>p.arm==='active').won,
        block(g.before),block(g.after),g.opened.join(', ')||'—',g.used])),
    'L’astérisque distingue les cinq jeux officiels locaux. Les données par niveau sont celles de [U858b](evidence/U858b-levels.json.gz) et [U859b](evidence/U859b-levels.json.gz).',
    '## Coûts d’ingénierie et méthode de reproduction',
    table(['Intervalle','Poste','Fichiers','Ajouts','Retraits','Binaires'],record.engineering.flatMap(e=>
      Object.entries(e.groups).map(([k,z])=>[e.a.slice(0,9)+' → '+e.b.slice(0,9),k,z.files,z.added,z.removed,z.binary]))),
    'Le premier intervalle de '+record.engineering[0].seconds+' secondes entre commits confirme les 32 fichiers de src/gsa, +3 385 et −13 lignes. Le classement par chemin distingue contrats des cours, mécanismes du lecteur, fichiers de déclarations, instrumentation hors décision, tests, archives et documents. Les réglages et adaptateurs mêlés aux mécanismes ne sont pas isolés. La durée de travail humain et son attribution à une règle sont inconnues.',
    'Depuis la racine, sous Node 24 avec les révisions Git indiquées, exécuter `node --max-old-space-size=6212 scripts/unified/transmission/capital-results.mjs`. L’option `--write` régénère les deux fichiers. La vérification contrôle les objets Git des sources, les sous-ensembles de développement, les signatures de résultats, les limites et suites de coûts, l’ordre des preuves et le rendu. Aucun simulateur de jeu ne démarre.',
    'Schéma v1 du [relevé](evidence/U860b-capital.json.gz) · register contient l’identité sémantique de chaque déclaration close, sa version, ses éditions et ses occurrences. pictures conserve par gel les références Git, le graphe, les bras, les coûts, les parcours et les preuves. Dans summary, usage.occasions renvoie au départ et au tour numéroté depuis un de l’archive, usage.compositions sépare les graphes et leurs emplois, atlas.rows conserve les 900 lignes. games.paths relie l’empreinte de chaque exécution à la preuve. Les valeurs nulles d’influence ou de rétention signifient non mesuré. delta compare les parcours et la seule évolution du cours. engineering donne les fichiers et la méthode de ventilation.',
    'Les clés des objets sont triées. Les déclarations sans variables conservent l’ordre des rôles, exceptions et portées. Les références locales de sujet sont unifiées après vérification. Seules les conjonctions de prémisses sont triées, l’ordre causal des étapes est conservé. Une définition modifiée sous un même libellé demande examen avant fusion. Les empreintes techniques ne constituent pas un décompte de concepts indépendants.'
  ].join('\n\n')+'\n';
}
