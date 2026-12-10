# Analyse effective DICO–LP85 : composition, expérimentation et limite d’applicabilité

## Résultat principal

**DICO–LP85 ne constitue pas, dans les témoins examinés, une paire de réussites d’une même stratégie de recherche par groupes.** DICO fournit des enchaînements effectifs d’acquisition, de changement de vue, de partition et de confirmation. Dans LP85 L8, les deux producteurs de portée effectuent successivement les mêmes 35 essais sur la même vue, sans acquérir d’effet ni réduire leurs 12 candidats. Le reçu natif F confirme 70 actions sans changement de pixels, puis une résolution par un autre producteur, celui des permutations de positions.

Cette comparaison a donc un résultat exploitable : elle révèle une frontière d’applicabilité insuffisamment contrôlée et une répétition entre producteurs. Elle ne doit plus être présentée comme un témoin positif de généralisation commune. La construction dynamique des phrases a donné accès aux critères à examiner ; la conclusion repose sur les observations, les mémoires, le code et les reçus.

## 1. Sources et portée de la vérification

| Élément | Identité | Usage dans cette analyse |
| --- | --- | --- |
| État du code lu | `6f7c4cda8648ab2e91ac9b6a4273764de80da0fc` | Lecture des producteurs, mesures, gardes et compositeur linguistique. |
| Fixture publique historique C | Source `71ad8b32e1f0f18529e4221438ab02c45392f625`, run `48314867800` | 141 observations antérieures aux commandes, mémoires, choix natifs et références d’archives. |
| Sources C des deux producteurs | Blobs `c0f0219216a02b219ac5c66a16e3349d73f93b67` et `0b5d31fd2f19d0c881dadb4d131ace7c74c37ab4` | Reprise isolée exacte des 141 décisions, sans moteur de jeu. |
| Reçu natif F LP85 | Source `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`, empreinte `27c8a9cb42c9cf3ce60cabf6d2b2a971bfa94d062b6e56ac9c84398cbdfb3f16` | Confirmation indépendante des effets physiques et du producteur terminant L8. |
| Corpus explicatif C | Même source/run C ; SHA-256 `e52b8211c1be530a106c206560f7cb370285353b0ef4f5e437b83845555a7e92` | Faits et certificat de l’action gagnante 189, échantillon de l’action 108. |

Sources publiques du dépôt : [fixture C][fixture], [revue de portée E][review], [reçu F LP85][receipt-f], [corpus C][corpus-c]. La revue E est utilisée comme point d’entrée ; ses nombres et son interprétation ont été confrontés aux données. Aucun résultat G n’est déduit de C ou de F. Aucun niveau SS10–SS25 n’a été lu ou exécuté.

La reprise isolée charge les producteurs **C** et leurs dépendances effectivement appelées. Les blobs des mesures géométriques, de l’observateur, des partitions, des priorités et des identités employés ont été vérifiés identiques à C. Les 141 commandes, les 141 objets de choix et les 141 références d’observation sont identiques à la fixture. Ce contrôle vérifie la sélection à partir d’états antérieurs conservés ; il ne reconstitue pas un parcours natif ni ses animations manquantes.

Les corps `record` des deux producteurs sont textuellement identiques entre C et `6f7c4cda`. Le diff lu ajoute notamment la construction des certificats, la conservation des offres classées et des métadonnées typées. Les seuils, priorités, gardes et mises à jour de mémoire examinés sont inchangés. Cela borne la pertinence de l’analyse de code actuelle ; cela ne constitue pas une campagne du moteur actuel.

## 2. Ce que fait réellement la stratégie de portée

### 2.1 Reconnaître une scène : une condition géométrique, encore sans effet acquis

`measureSubsetScene` recherche une grille régulière d’au moins quatre composants carrés pleins de même taille et de même couleur, comprenant au moins deux lignes et deux colonnes. Il choisit la grille d’étendue maximale, sauf égalité ambiguë. Les étendues de couleurs voisines définissent des sous-ensembles de cellules. Des composants de ces couleurs situés **au-dessus** de la grille sont proposés comme contrôles. Le lien contrôle–groupe est donc d’abord une hypothèse de lecture fondée sur couleur et géométrie.

Cette reconnaissance est indépendante de l’identifiant du jeu et des valeurs absolues de couleur. Elle reste dépendante d’une organisation visuelle précise : carrés pleins, grille régulière, contrôles au-dessus et correspondance par étendue colorée. Elle n’établit pas qu’un composant est cliquable, qu’il commande le groupe supposé, ni qu’une cellule unique détermine une réponse globale. [Mesure de scène et retours][measurement].

### 2.2 Règle conditionnelle de réduction

Soit `C` l’ensemble des candidats et `T` le groupe ayant réagi en premier. Sous l’hypothèse « un membre fixe unique cause la propagation globale » :

- une réponse globale conserve `C ∩ T` ;
- une réponse locale conserve `C \ T` ;
- un changement de vue conserve `C` ;
- une propagation partielle ou un retour non interprétable conserve les candidats ouverts.

Le modèle de membre unique est inscrit dans la politique. La présente reprise ne montre pas son acquisition à partir de plusieurs modèles causaux concurrents. Le rôle d’une **forme de contrôle** est, lui, acquis après un retour de test ou un changement de vue. Les associations de formes survivent au changement de niveau ; les candidats, essais et références de réduction sont réinitialisés avec le nouvel univers.

### 2.3 Composition exécutée par priorités

`subset-experiment.ts` construit un graphe `FALLBACK` à quatre choix ; `learn-scope-effects.ts` reproduit pratiquement le même ordre dans `choose` :

1. Réutiliser un test connu qui partage les candidats. Choisir la partition minimisant `max(|C ∩ T|, |C \ T|)`.
2. Si aucun effet de test n’a encore été appris, essayer un contrôle inconnu dont le groupe partage les candidats. Le classement utilise la densité de pixels par colonne, puis l’ordre des offres.
3. S’il reste plus de deux candidats, essayer le premier contrôle admissible non connu comme test : navigation apprise ou accès encore inconnu.
4. À défaut, essayer la première cellule candidate non testée ; la confirmer directement lorsqu’elle est seule.

Le choix effectif dépend de relations et de retours, pas d’une route enregistrée. Cependant, l’ordre entre ces quatre stratégies est fixé par le programme. L’accès ne projette pas un futur test déterminé : il prend le premier contrôle admissible, sans comparaison explicite entre le coût d’accès et le gain du test qui serait exposé. La densité classe un essai ; elle ne prouve pas son pouvoir discriminant.

Chaque proposition contient une seule commande. La garde vérifie l’observation liée ; le retour clôt la série pour acquérir l’information avant la prochaine décision. Les listes `tried` sont internes à chaque producteur. [Producteur subset][subset], [producteur learn scope][learn], [arbitrage de priorités][agenda].

## 3. Épisode DICO : acquisition et réemploi vérifiables

Les coordonnées ci-dessous sont les coordonnées natives en base zéro. Les références intégrales, choix, candidats et emplacements d’archives sont conservés dans `episodes.json`.

### 3.1 Niveau 1, actions 1 à 5

| Action | État connu avant le choix | Commande et critère réel | Ce qu’établit l’état public suivant conservé |
| ---: | --- | --- | --- |
| 1 | 8 candidats ; aucun effet de contrôle acquis. | Clic `(16,3)`, `dense_probe`, groupe `{0,1,4,5}`. | Avant 2 : 8 candidats conservés ; la forme du contrôle figure dans `navigation`. |
| 2 | La forme précédente est connue comme navigation ; aucun test de groupe acquis. | Clic `(6,3)`, `dense_probe`, groupe `{0,4}`. | Avant 3 : réponse mémorisée `LOCAL`, 6 candidats ; la forme pleine du contrôle figure dans `press`. |
| 3 | 6 candidats ; test de groupe acquis par la même forme. | Clic `(27,3)`, `known_split`, groupe `{1,5}`. Le pire résultat garde 4 candidats. | Avant 4 : réponse mémorisée `GLOBAL`, seuls `{1,5}` restent. |
| 4 | 2 candidats ; aucun test connu disponible ne les partage. | Clic `(25,26)`, `first_candidate`, cellule 1. | Avant 5 : réponse mémorisée `LOCAL`, seule la cellule 5 reste. |
| 5 | Un candidat, cellule 5. | Clic `(25,38)`, `single_candidate`. | L’observation suivante est en niveau 2 : le niveau 1 a été franchi. La fixture ne contient pas l’animation finale permettant de la réexaminer ici. |

Références antérieures déterminantes :

- action 1 : `epoch:1:revision:1:frame:4c66a07b55379fb4` ;
- rôle navigation acquis avant 2 : `epoch:1:revision:2:frame:9e2ffdc8dbb22e33` ;
- test et réduction avant 3 : `epoch:1:revision:3:frame:2a7497df8cc93d94` ;
- réduction à deux avant 4 : `epoch:1:revision:4:frame:fa0bdd2c27cb9a90` ;
- réduction à un avant 5 : `epoch:1:revision:5:frame:517d8b9c898d6752`.

Les références partagent le préfixe de session complet présent dans `episodes.json`. La chaîne reconstruite est : **essai d’un rôle → navigation constatée → essai d’une autre forme → test acquis → partition → essai individuel → confirmation officielle**. Les diminutions de candidats sont établies ici par les mémoires antérieures suivantes et leur référence de retour ; les animations originales ne sont pas reconstruites.

### 3.2 Niveau 2, actions 6 à 11 : l’accès prépare réellement une expérience

Les effets de formes acquis au L1 sont réutilisés immédiatement. Les actions 6, 8 et 10 utilisent un test connu ; 7 et 9 changent la vue ; 11 teste une cellule parmi les deux dernières.

| Action | Candidats avant | Critère | Dépendance observée |
| ---: | ---: | --- | --- |
| 6 | 16 | `known_split` | Le retour global laisse 8 candidats. |
| 7 | 8 | `known_navigation` | Aucun test connu visible ne partage les candidats ; le changement de vue conserve les 8. |
| 8 | 8 | `known_split` | La nouvelle vue expose un groupe `{2,3,6,7}` ; le retour global en conserve 4. |
| 9 | 4 | `known_navigation` | Nouvelle préparation d’accès, sans réduire les 4 candidats. |
| 10 | 4 | `known_split` | Le groupe `{2,3}` devient testable ; le retour global conserve 2 candidats. |
| 11 | 2 | `first_candidate` | Confirmation de la cellule 2 ; le préfixe suivant est en L3. |

Le maintien pertinent est **épistémique** : conserver le résultat des expériences pendant les changements de vue. Il ne s’agit pas d’un appui physique tenu par un acteur. La nécessité des navigations 7 et 9 pour les tests 8 et 10 apparaît dans les scènes successives ; le producteur ne représente toutefois pas une obligation explicite « ouvrir cette vue pour rendre ce test précis disponible ».

## 4. LP85 : la ressemblance des producteurs cachait une différence décisive

### 4.1 Soixante-dix essais sans acquisition de portée

La fixture conserve toutes les actions 108–177 de L8 :

- 108–142 : `sic_subset_experiment`, 23 essais de marques puis 12 essais individuels ;
- 143–177 : `sic_learn_scope_effects`, les mêmes 23 marques puis les mêmes 12 cellules.

Les 70 observations ont le même cadre public `d99131cd6f7e95e0`. Les deux mémoires gardent 12 candidats et aucun effet de test ou de navigation acquis. Les 35 paires `k` / `k+35` ont été vérifiées égales sur commande, image, niveau/état, univers, groupe visible, candidats, groupe sélectionné, forme, critère, rôles acquis et liste relative des essais précédents. Les identifiants d’observation et le dernier essai diffèrent chronologiquement, ce qui est normal.

Exemple : le clic `(6,6)` à 108 et 143 essaie la même forme carrée, liée au même groupe `{3,4}`, avec 12 candidats et aucun effet acquis. Dans les deux producteurs, le modèle pertinent est celui du membre unique et le critère est `dense_probe`. Aucun champ du choix examiné ne définit une seconde propriété à tester lors de la répétition.

Le code explique le mécanisme local : les deux producteurs possèdent leur propre liste `tried`, le même lecteur de scène et des priorités de choix équivalentes. Le second reprend avec une mémoire vide de ses essais. Le reçu F confirme que chacune des 70 actions correspondantes change zéro pixel et qu’aucune n’achève le niveau.

**Constat : répétition équivalente sans nouvelle discrimination documentée.** Attribuer toute la causalité à l’arbitre global demanderait encore sa trace de sélection et de refus à la frontière 142→143. Cette analyse n’a pas exécuté l’arbitre ni testé une correction.

### 4.2 Ce qui termine réellement LP85 L8

Le reçu F compte 82 actions au L8, dont 70 de portée puis 12 de `sic_verify_slot_permutation` :

| Actions | Producteur et démarche | Retours utiles observés dans le reçu F |
| --- | --- | --- |
| 178–180 | Mesurer trois contrôles de permutation, P05. | 141, 141 puis 8 pixels changés. |
| 181–182 | Commencer une route projetée de 17 gestes, P07. | Deux effets exécutés ; le corpus C classe 182 parmi les retours défavorables. Le reçu F seul ne donne pas son certificat de contradiction. |
| 183–184 | Mesurer deux autres contrôles, P05. | 25 puis 29 pixels changés. |
| 185–189 | Exécuter une nouvelle route de cinq gestes, P07. | Le dernier retour passe de 7 à 8 niveaux terminés. |

À l’action C 189, le certificat conservé porte `slots.route`, `routeLength:1`, `targetCount:3`, `matchesBefore:0`, `matchesAfter:3` et une projection de mouvement vers une marque. C’est le dernier geste restant dans le plan ; le libellé de situation F décrit la route de cinq gestes engagée à 185. Ces deux granularités ne sont pas contradictoires.

Le reçu F n’expose pas le certificat de choix détaillé de 178 ; il donne P05, le producteur, la commande `(31,57)` et le but « tester le réarrangement des positions ». La correspondance à la branche de mesure est vérifiable dans le code, mais le présent rapport ne rebaptise pas cette information en certificat F `slots.measure` directement relu.

Le producteur de permutations retient des transformations compatibles avec les observations, privilégie une route lorsque des opérateurs uniques sont disponibles, peut tester un contrôle sur un arrangement qui distingue ses transformations encore possibles et interrompt une série si le retour contredit la projection. C’est une autre structure opérationnelle que l’élimination d’un membre influent. [Source des permutations][slots]. Les 189 raisons du reçu F restent `unreviewed`, aucune n’est déclarée qualifiée.

## 5. Vérification ciblée : deux politiques différentes face à la même contradiction

Un diagnostic a été exécuté sur les fonctions originales C, avec la scène publique antérieure à DICO L6 action 36. Elle contient 180 candidats. Le retour **construit pour ce diagnostic** est une animation locale touchant les 180 candidats, suivie de la vue stable initiale. Sous le modèle de membre unique, conserver l’extérieur donne l’ensemble vide.

| Producteur isolé | Résultat du traitement | Proposition suivante |
| --- | --- | --- |
| `sic_subset_experiment` | Émet `modelRefuted:true`, conserve les 180 candidats et ne mémorise aucun drapeau de réfutation du modèle. | Une nouvelle commande est proposée. |
| `sic_learn_scope_effects` | Conserve l’ensemble vide et `hypothesisRefuted:true`. | Aucune proposition tant que ce domaine reste réfuté. |

Ce résultat démontre une différence locale de traitement de contradiction. Il ne prouve pas que cette contradiction s’est produite dans un jeu, ni que le premier moteur aurait exécuté le geste suivant après l’arbitrage général. Le corps de traitement correspondant est identique entre C et l’état du code lu. Le diagnostic est enregistré comme synthétique dans `metrics.json` ; aucun score de jeu ne lui est attribué.

## 6. Conditions relationnelles obtenues et limites trouvées

| Condition du principe de partition | Ce qui est présent | Limite démontrée ou ouverte |
| --- | --- | --- |
| Un univers de candidats stable peut être reconnu entre vues. | Univers identifié par les boîtes, candidats conservés pendant la navigation. | Changer l’apparence ou déplacer les boîtes peut changer l’univers et réinitialiser les candidats ; ce n’est pas une identité générale d’objets. |
| Un contrôle est associé à un groupe. | Association mesurée par couleur et étendue, puis forme liée à un effet observé. | La reconnaissance visuelle seule déclenche aussi LP85 ; elle ne prouve pas le rôle causal. |
| Les issues du test séparent les hypothèses. | Calcul minimax exact de deux parties conditionnelles. | La loi de membre unique est présupposée ; pas de compétition explicite avec un modèle de permutation ou de réponse retardée dans ces producteurs. |
| Une expérience utile peut nécessiter un changement de vue. | DICO L2, navigations 7/9 puis tests 8/10. | Le futur test visé et la condition qui le rend accessible ne sont pas représentés comme dépendance planifiée. |
| Les acquis restent utilisables pendant la préparation. | Candidats conservés ; formes de contrôle réutilisées entre niveaux. | Mémoires distinctes entre producteurs ; les essais sans effet ne sont pas mutualisés par ces modules. |
| Une contradiction doit rendre inadmissible la conclusion qui en dépend. | Arrêt explicite dans `learn-scope-effects`. | `subset-experiment` conserve les candidats précédents et peut reproposer sous l’hypothèse réfutée. |
| Une répétition doit avoir une nouvelle condition informative. | Exclusion des essais déjà faits dans le producteur courant. | Deux inventaires équivalents sont exécutés successivement dans LP85. |

La factorisation justifiée aujourd’hui est un **noyau conditionnel de partition et d’expérience**, avec des adaptateurs de scène et des obligations d’acquisition/révision. L’exécution observée ne justifie pas encore un composeur capable d’inventer toute combinaison de ces obligations. La paire doit servir de cas positif/négatif sur le domaine d’application, et non de preuve que la même stratégie gagne les deux jeux.

## 7. Gardes et conditions de révision directement suggérées par les faits

La première expérience exploratoire n’exige pas de connaître l’effet d’avance. En revanche, après un essai, le moteur doit conserver ce qu’il a effectivement pu distinguer.

Une garde proposée pour la répétition doit comparer **commande, contexte public pertinent, question testée, hypothèses et couverture du retour observé**. Si ces éléments sont équivalents, la proposition doit fournir une raison nouvelle de répéter : état modifié, délai attendu, observation précédemment incomplète, bruit supposé ou autre issue maintenant discriminante. L’absence de raison est un motif pour rendre la priorité à une autre expérience ou représentation. Une égalité de pixels seule ne suffit pas à conclure qu’un monde n’a aucun état caché.

Une garde d’applicabilité du modèle doit distinguer : géométrie compatible, effet causal acquis, loi conditionnelle encore ouverte, loi contredite. Un clic sans effet ne réfute pas à lui seul le modèle ; il peut viser un décor, manquer un prérequis ou demander un délai. Il doit néanmoins diminuer l’intérêt d’une répétition identique non justifiée et ouvrir une expérience qui départage ces possibilités.

Une contradiction de la partition ne doit pas laisser le même modèle produire silencieusement une nouvelle réduction. Il faut conserver le retour, suspendre les conclusions dépendantes, puis revoir l’association, la loi ou l’observation. Les autres effets indépendamment établis peuvent rester disponibles.

Ces propositions ciblent les lacunes observées. Elles ne sont pas des corrections déjà implémentées ou validées.

## 8. Première épreuve issue de l’analyse, non construite ici

Un premier vrai jeu pourrait demander **préparer un accès, acquérir un test de groupe, puis réutiliser ce test pour identifier et confirmer une cible**. Des marques décoratives seraient visuellement compatibles avec le détecteur actuel, tandis qu’un contrôle effectif ne fonctionnerait qu’après l’ouverture observable d’un panneau. La même commande serait donc injustifiée à répéter avant cette ouverture et informative après elle.

Le parcours comporterait une acquisition initiale lisible, puis une recomposition où l’accès au test doit être préparé avant la partition. Une variante changerait le rôle d’un contrôle sous une condition visible ; une contre-épreuve ferait disparaître l’obligation d’accès. Cette épreuve viserait la coordination de l’expérience et ses préconditions, plutôt que l’ajout d’un troisième producteur qui réessaie les mêmes coordonnées.

Contrôles nécessaires : objectif officiel indépendant du moteur, absence de fuite de la cible dans les pixels, possibilité d’observer le prérequis, budget fixé avant comparaison, permutations graphiques et de commandes, recherche de solutions par clics répétés ou tests individuels, réserve de combinaisons non utilisée pour corriger. Une victoire par autre voie reste valide mais peut rendre l’épreuve insuffisante. L’absence de raccourci ne sera annoncée qu’avec sa borne de recherche ; aucun de ces contrôles n’a encore été exécuté pour ce jeu proposé.

## 9. Cinq informations à exposer dans les phrases dynamiques

Les données actuelles suffisent à une analyse manuelle de ces cas. Elles ne suffisent pas à une boucle automatique qui extrairait une règle sûre de la seule phrase. Le complément utile est ciblé :

1. **Statut du lien causal.** Distinguer « cette couleur suggère ce groupe » de « un retour a établi que cette forme teste ce groupe ». Dans LP85, le premier est présent et le second absent. Une phrase ne doit pas transformer la géométrie compatible en fonction acquise.
2. **Question réellement discriminée et portée du modèle.** Nommer les hypothèses, les issues attendues et les conséquences conditionnelles ; distinguer la loi du membre unique d’un modèle de réarrangement. La densité détermine l’ordre d’un essai, pas la validité de la loi.
3. **Dépendance préparatoire et acquis préservé.** Pour DICO 7→8, exprimer que les 8 candidats sont conservés pendant l’accès et préciser quel test devient disponible. La conservation est attestée ; la représentation explicite du test futur demandé reste à ajouter ou retrouver.
4. **Identité d’une expérience et raison d’une répétition.** Relier LP85 143 à 108 et les autres paires : même question, mêmes conditions connues, même retour déjà disponible. Il manque une mémoire commune opérationnelle permettant d’énoncer ce qui a changé, ou pourquoi aucun nouveau gain d’information n’est attendu.
5. **Conséquence opérationnelle d’une contradiction.** Dire quelle hypothèse est suspendue, quels faits restent acquis et quelle nouvelle expérience devient nécessaire. Le diagnostic 180/180 montre que l’annonce `modelRefuted` n’a pas la même conséquence dans les deux producteurs.

Il est possible de construire immédiatement des formulations plus fidèles pour les faits déjà présents, notamment l’absence d’effet acquis et la conservation des candidats. Produire honnêtement les formulations concernant une expérience commune, un besoin d’accès explicite ou une révision partagée nécessite d’abord que ces relations existent et soient consommées dans le moteur. Une phrase manquante ne prouve pas automatiquement l’absence de capacité ; ici, la lecture du code et la reprise des états ont permis de nommer des manques précis.

## 10. Livrables et reproduction

- `metrics.json` : comptages, 35 paires comparées, reprise 141/141, diagnostic synthétique, comparaison des corps de traitement et suffixe natif F.
- `episodes.json` : épisodes sélectionnés DICO et LP85, références intégrales, états antérieurs et emplacements des preuves historiques.
- `completion-evidence.json` : échantillons C 108/189 conservés avec leurs identités et champs de certificat.
- `source-manifest.json` : 22 blobs sources/archives vérifiés et identités des dépendances communes à C.
- `analyze.mjs` : analyse isolée reproductible, sans accès à un moteur de jeu ou aux niveaux réservés.

Le script dépend de fichiers sources matérialisés à leur SHA, pas du checkout courant. Préparer le répertoire `cache` selon `source-manifest.json` : les fichiers C sont placés sous `source-c/`, les autres selon leur chemin indiqué. Fournir la fixture `tests/fixtures/sic-scope-choice-public.json.gz` citée. Les empreintes des blobs sont vérifiées avant l’analyse.

```bash
node --disable-warning=ExperimentalWarning analyze.mjs /chemin/sic-scope-choice-public.json.gz /chemin/cache /chemin/sortie
```

Le manifeste doit accompagner le script ; le répertoire de sortie doit exister. `completion-evidence.json` est un extrait du corpus C préparé séparément, pas une sortie reconstruite à partir des seules observations de la fixture. Aucun moteur n’a été modifié, aucune campagne complète n’a été lancée et aucune nouvelle victoire n’est revendiquée.

[fixture]: https://github.com/yannick-fontan-1981/sra-playground/blob/6f7c4cda8648ab2e91ac9b6a4273764de80da0fc/tests/fixtures/sic-scope-choice-public.json.gz
[review]: https://github.com/yannick-fontan-1981/sra-playground/blob/6f7c4cda8648ab2e91ac9b6a4273764de80da0fc/docs/diagnostics/sic-choice-rationale-109/candidate-e-scope-source-review.md
[receipt-f]: https://github.com/yannick-fontan-1981/sra-playground/blob/6f7c4cda8648ab2e91ac9b6a4273764de80da0fc/docs/diagnostics/sic-choice-rationale-109/candidate-f-native-receipts/LP85.json
[corpus-c]: https://github.com/yannick-fontan-1981/sra-playground/blob/6f7c4cda8648ab2e91ac9b6a4273764de80da0fc/docs/diagnostics/sic-choice-rationale-109/candidate-c-explainability-corpus.json.gz
[measurement]: https://github.com/yannick-fontan-1981/sra-playground/blob/6f7c4cda8648ab2e91ac9b6a4273764de80da0fc/src/logos-engine/v6-subset-diagnosis.ts
[subset]: https://github.com/yannick-fontan-1981/sra-playground/blob/6f7c4cda8648ab2e91ac9b6a4273764de80da0fc/src/sic/subset-experiment.ts
[learn]: https://github.com/yannick-fontan-1981/sra-playground/blob/6f7c4cda8648ab2e91ac9b6a4273764de80da0fc/src/sic/learn-scope-effects.ts
[agenda]: https://github.com/yannick-fontan-1981/sra-playground/blob/6f7c4cda8648ab2e91ac9b6a4273764de80da0fc/src/sic/strategy-agenda.ts
[slots]: https://github.com/yannick-fontan-1981/sra-playground/blob/6f7c4cda8648ab2e91ac9b6a4273764de80da0fc/src/sic/slot-permutation.ts
