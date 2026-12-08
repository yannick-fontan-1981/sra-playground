# Remplacer les phrases à trous de SIC

Le chantier porte sur les explications des jeux existants. Il transforme une chaîne de preuves et de décisions en phrases dont le sujet, le verbe et les compléments sont construits séparément. La même preuve peut alors servir à expliquer une action, à poser la question qui reste ouverte ou à comparer deux hypothèses.

## Organisation du vocabulaire

**Le DRM porte le vocabulaire des concepts. Un lexique de réalisation porte le vocabulaire de la langue. Un identifiant stable relie les deux.**

| Composant | Responsabilité | Exemple |
| --- | --- | --- |
| DRM et acquisition | Donner un sens au prédicat, typer ses arguments, fixer son domaine et les preuves qui autorisent sa réutilisation. Les instances et leurs preuves vivent dans l’état symbolique acquis. | `maintains_activation(holder, control)` exprime un rôle fonctionnel dans une configuration donnée. |
| Graphe d’explication | Représenter la proposition, sa modalité, ses références de preuve, ses conditions et sa relation avec la décision. | La tenue du repère par le miroir est une hypothèse qui justifie un essai. Après la commande, le retour peut la soutenir localement. |
| Lexique par langue | Lier chaque prédicat descriptible à une construction de phrase et à des termes. Préciser les arguments qui deviennent sujet, objet ou complément prépositionnel. | `maintains_activation` → sujet `holder`, verbe `maintain`, objet `activation(control)`. Une autre réalisation anglaise peut employer `keep` avec un attribut de l’objet. |
| Grammaire | Réaliser le temps, l’accord, la négation, les pronoms, les enchâssements et les connecteurs à partir de la proposition et de son contexte. | « Le miroir pourrait maintenir la plaque active. » Puis « Le miroir a maintenu la plaque active pendant le départ des deux pièces. » |

Le DRM manipule déjà des projections, des contraintes sur des faits et des critères de sélection. Le catalogue sémantique proposé prolonge cette frontière. Un prédicat peut être produit par une famille native et obéir au même contrat de preuve. Le chantier commence par raccorder les représentations existantes. Les règles de généralisation pourront rejoindre le DRM à mesure que leur sens et leur preuve deviennent suffisamment explicites. Les règles, verdicts et commandes dépendent des prédicats et de leurs arguments. [Projection DRM](../../src/logos-engine/v6-drm-projector.ts) · [Sélection DRM](../../src/logos-engine/v6-drm-selection.ts) · [Preuves de mécanismes](../../src/sic/mechanism-evidence.ts)

Le mot **poids** illustre la liaison. Le même objet peut exercer un rôle dans un transfert et un autre sur un repère. SIC peut d’abord le désigner par son apparence ou par sa fonction déjà établie de réflecteur. L’hypothèse de maintien autorise « pourrait servir de poids ». Le retour du niveau 5 observe ensuite le miroir sur le repère, les pièces contrôlées ailleurs et le passage ouvert. La formulation du rôle se limite à cet arrangement et à cet intervalle. Une affirmation plus large, comme une loi sur tous les objets ou une causalité établie indépendamment du contexte, exige d’autres preuves. Le lexique réalise ces différences de formulation à partir du statut de l’assertion et des rôles attestés.

## Inventaire de départ

Le relevé porte sur l’arbre de `main` à `7522679518d577ac43da300e35b626fc7f1432ab`. Il couvre **810 fichiers TypeScript de production** dans `src/sic`, `src/logos-engine`, `src/runtime` et `src/main.ts`. Le TSV donne **2 243 emplacements candidats prioritaires dans 140 fichiers**, avec fichier, ligne, colonne, contexte et expression.

| Forme repérée | Emplacements | Ce qu’il faut examiner |
| --- | ---: | --- |
| Interpolation | 2 100 | Phrase ou fragment préécrit rempli avec une position, une couleur, un nombre ou un autre fragment. |
| Concaténation | 52 | Raison ou résultat assemblé avec `+`, souvent en ajoutant une justification à une phrase existante. |
| Assemblage de fragments | 87 | Morceaux de raison, preuve ou verdict réunis avec `join`. |
| Relation dont les arguments sont du texte | 4 | Le sujet, le verbe ou le complément contient déjà une expression rédigée. |

Le filtre `reasoning` s’appuie sur les champs d’explication et les fonctions de description identifiables dans l’arbre syntaxique. C’est une liste de travail, avec des fragments à confirmer lors de la migration. Le scan signale aussi **1 704 formulations fixes** dans ces contextes et **1 447 assemblages dynamiques** à vérifier manuellement. Certaines formulations fixes sont des libellés d’interface. D’autres expriment un fait et doivent être raccordées à une proposition. Le relevé cible le code TypeScript et le texte statiquement repérable. Les chaînes alimentées par configuration ou par un intermédiaire dynamique demandent la lecture de leur provenance.

```sh
node scripts/inventory-reasoning-text.mjs --summary
node scripts/inventory-reasoning-text.mjs --reasoning-assemblies --output docs/architecture/sic-reasoning-text-inventory.tsv
```

Le second mode reproduit le TSV. Le mode par défaut inclut les formulations fixes et les candidats moins certains. [Inventaire TSV](sic-reasoning-text-inventory.tsv) · [Script de relevé](../../scripts/inventory-reasoning-text.mjs)

### Où intervenir

| Source | Assemblages prioritaires | Rôle dans le chantier |
| --- | ---: | --- |
| Composition d’acteurs observés | 221 | Premier pilote SS10. La méthode `describeRiskExperiment` compose déjà des conditions et des causes, mais ses feuilles contiennent encore des sujets et des verbes rédigés. `describeActorStep` et `describeCalibrationReturn` produisent aussi directement des raisons et des retours. [Source](../../src/sic/observed-actor-composition.ts) |
| Préparation d’effets | 91 | Séparer déplacement prévu, cause du choix et effet à vérifier. [Source](../../src/sic/test-prepared-effects.ts) |
| Accès à distance et livraison orientée | 68 et 63 | Construire des compléments de lieu, de trajet, de but et de temps avec les mêmes règles. [Accès](../../src/sic/remote-support-route.ts) · [Livraison](../../src/sic/oriented-delivery.ts) |
| Contact et reproduction d’un indice | 52 et 48 | Faire exprimer une comparaison, une absence d’effet ou une alternative encore admissible avec la grammaire commune. [Contact](../../src/sic/framed-contact.ts) · [Indice](../../src/sic/reproduce-cue.ts) |
| Projections et interface | 2 dans la résolution native, 10 dans le résumé et 6 dans le panneau | Éliminer les réécritures et les dépendances à l’anglais distribuées entre ces couches. Ces chiffres concernent les assemblages prioritaires du TSV. [Résolution native](../../src/sic/native-resolution.ts) · [Résumé](../../src/sic/resolution-summary.ts) · [Panneau](../../src/sic/panel.ts) |

Deux dépendances à traiter dès le pilote. Le résumé reconnaît certains réemplois de rôle via un libellé qui commence par `Hold`. Il reconnaît un début d’alignement en recherchant `reposition the sprite` dans l’explication. Des événements typés doivent fournir ces deux informations pour que le choix des mots et la sélection des moments importants puissent évoluer indépendamment. [Règles actuelles du résumé](../../src/sic/resolution-summary.ts#L316)

## Contrat minimal de phrase

La proposition doit rester lisible et vérifiable indépendamment de sa réalisation. Une structure minimale peut exprimer l’occupation d’un repère comme objectif d’essai, puis distinguer sa réalisation et les observations qui l’étayent.

```text
Proposition
  prédicat           maintain_activation
  arguments          support = objet observé 12, contrôle = repère observé 7
  statut et portée   hypothèse pour la configuration courante
  preuve             action 276 du niveau 4 pour un autre objet
  essai              action de placement et comparaison après le départ de l’acteur

Construction de départ
  sujet              référence à l’objet observé 12
  verbe              maintenir, mode hypothétique
  objet              référence au repère observé 7
  attribut           actif
  complément de temps  après le départ de la pièce contrôlée
```

Le sujet se construit à partir de la référence, de l’apparence connue et des rôles déjà attestés. Le verbe se conjugue selon le statut et le moment. Les compléments portent la direction, la position, la condition, le résultat attendu ou la preuve. Les opérateurs `et`, `parce que` et `si` combinent des propositions entières. Le réalisateur peut ainsi construire une nouvelle phrase à partir d’une nouvelle combinaison de preuves.

La différence entre une hypothèse, une prévision et une observation doit faire partie du contrat. Une action rejetée, une absence de changement observée et un objet devenu illisible produisent trois propositions distinctes. Cette distinction est utile au moteur autant qu’à la formulation. Elle détermine si le prochain essai doit comparer les mêmes conditions, modifier les conditions ou reprendre la perception.

## Ordre de migration

1. **Contrat et pilote SS10.** Partir de l’action 295 du niveau 5 et des preuves des niveaux 1, 3 et 4. Migrer les explications du passage de l’objet vu au rôle hypothétique puis confirmé. Couvrir le transfert prévu, le retour observé, la réutilisation d’une preuve antérieure et le cas où le prochain essai reste ouvert.
2. **Transport du sens jusqu’à l’interface.** Exposer une proposition structurée dans les reçus de décision et de retour. Réutiliser cette donnée dans *Current decision*, *Resolution summary* et les comparaisons. Remplacer les heuristiques qui lisent l’anglais par des événements ou catégories. Garder une voie de lecture pour les traces historiques.
3. **Migration par relation.** Réutiliser les mêmes prédicats et constructions dans les familles qui décrivent déplacement, contact, occupation, maintien, ouvertures et comparaisons. Regrouper les doublons du TSV par signification. Le nombre de lignes à modifier sert à mesurer l’effort, le nombre de nouvelles constructions sert à vérifier la généralité.
4. **Vérification sur les jeux existants.** Rejouer SS10 et des parcours existants de familles distinctes. Choisir des cas qui partagent une relation avec des apparences, des arguments et des résultats différents. Réserver des traces existantes à l’évaluation des combinaisons inédites et mesurer la réutilisation du prédicat. L’élargissement ultérieur du raisonnement pourra s’appuyer sur les relations qui survivent à ce transfert.

### Critères de fermeture du pilote

- Les explications migrées arrivent au panneau en propositions et en références. Les règles de réalisation construisent le sujet, le verbe, ses compléments et leur ordre.
- Les faits visibles, hypothèses, prédictions et verdicts gardent leur modalité et un lien avec la bonne action, y compris après un changement de niveau ou un reset.
- Le même prédicat produit des phrases avec d’autres objets, un autre ordre ou une négation attestée. Les tests comprennent une preuve contradictoire, une preuve insuffisante et un rôle encore hypothétique.
- Le navigateur affiche les raisons et les preuves de SS10. Les contrôles natifs comparent les commandes, les retours et les budgets au témoin. Changer une réalisation lexicale ou une tournure conserve le trajet et la priorité des preuves.
- Les sources migrées cessent d’assembler des phrases de raisonnement. Un contrôle statique signale leur réintroduction. Les textes d’interface, unités et coordonnées restent des éléments de réalisation.
