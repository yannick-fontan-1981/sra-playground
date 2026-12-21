# AN316–348 · Ce que GSA sait inventer et réviser

**Décision AN348. Maintenir le mécanisme en observation.** Sur les 35 jeux réservés, la spécialisation locale ajoute 12 positions exactes sur 8 385. Le concept proposé n’ajoute aucun gain net à cette spécialisation. Onze prévisions justes de mouvement sont perdues. Le joueur reste inchangé. Aucune nouvelle victoire ni solution alternative démontrée. Le repère de 147/923 vient d’AN228c.

[Protocole AN313](AN313.json) · [Diagnostic initial](AN315-RAPPORT.md) · [Mesures par jeu, groupe et niveau](AN348.json) · [Suite proposée](#suite)

## AN346–348 · Résultat principal

Rejeu en observation de 137 jeux, 80 groupes, 269 couples jeu-niveau, 36 809 réponses individuelles comparables. L’unité est la position d’un composant après une action. Les 2 899 prévisions de déplacement dans le champ concernent 88 jeux. Les autres réponses conservent la référence. Parmi les positions ayant déjà une réponse mémorisée, 1 006 retours sont illisibles et exclus. Les nouvelles identités sans antécédent sont hors périmètre. L’ordre inverse des jeux donne les mêmes résultats, avec mémoire locale isolée.

| Positions exactes | A · répétition avec bord | B · concept seul | C · réorganisation seule | D · ensemble |
|---|---:|---:|---:|---:|
| Développement, 102 jeux | 27 568 | 27 579 | 27 580 | 27 594 |
| Validation, 19 jeux | 5 070 | 5 070 | 5 071 | 5 071 |
| Confirmation historique, 16 jeux | 2 915 | 2 915 | 2 926 | 2 926 |
| Total, développement inclus | 35 553 | 35 564 | 35 577 | 35 591 |
| Parmi les 2 893 mouvements réels | 2 047 | 2 043 | 2 016 | 2 018 |
| Somme des distances en cases | 14 552 | 14 408 | 14 328 | 14 180 |

A réutilise la dernière réponse à la commande, sauf sortie de grille. B applique à titre expérimental la meilleure exception candidate. C spécialise A localement. D spécialise B. Le composant et son historique sont accessibles de la même façon aux quatre variantes. La comparaison comprend une proposition rejetée pour mesurer ce qu’elle aurait changé. Aucune promotion implicite.

Sur la réserve, B − A = 0, C − A = +12, D − B = +12, D − C = 0 et interaction = 0. Trois groupes concentrent les gains. FUIT gagne 1, ETAG 2 et SNAR 9. Sur ETAG, 12 corrections et 10 dégradations. Les 36 prévisions modifiées sur la réserve comprennent 23 corrections, 11 pertes et 2 changements sans effet sur l’exactitude. Sur les 668 objets réellement mobiles de cette réserve, A en prévoit 380 exactement, D en prévoit 369. Le retrait des huit répétitions de préfixe repérées dans les jeux laisse les différences inchangées. La confirmation historique repose sur des archives déjà étudiées au cours du projet.

Sur l’ensemble, D modifie 131 prévisions dans 24 jeux, avec 67 corrections et 29 pertes. LP85 perd une position nette en développement. Le score de Brier sur l’immobilité passe de 0,02211 à 0,02203. Les sorties sont binaires et déterministes. La nouvelle politique favorise les arrêts. Une meilleure moyenne masque des erreurs sur les mouvements utiles à la planification.

Les seuils consignés dans [AN345](AN345.json) avant la comparaison exigent notamment que D dépasse les trois témoins sur chaque réserve et préserve les mouvements. Ils échouent. **AN347 n’autorise donc pas de campagne active du nouveau pilote.** Le test physique AN342 ci-dessous porte sur le retour à un état connu. Les victoires, les nouveaux départs et la redondance sur niveaux résolus restent non mesurés.

## AN316–324 · Invention et mémoire

- **AN316–318.** [Mesures publiques](an316.mjs), [langage exécutable](../../../../../src/gsa/observable-properties.mjs) et [expressions, coûts, équivalences et témoins](AN318.json). Les signatures suivies viennent de Logos et MotionTree. Avant le retour, on mesure géométrie, déplacement passé, commande, âge de la réponse, couleurs à des points translatés et voisin unique. Les points hors cadre, identités ambiguës et champs absents donnent une inconnue. La grammaire finie assemble 2 182 prédicats typés, dont quatre lectures témoins, sous le plafond de 4 096 et profondeur 4. Les 1 926 classes empiriques conservent leurs rivales. Le choix des mesures et de la grammaire est programmé. Le classement est appris. Cette recherche ne couvre pas toutes les expressions mathématiquement possibles.
- **Branches AN314.** Le banc construit les propriétés de tous les candidats visibles depuis les préfixes aveugles. Le juge rattache ensuite la cible par position. Le meilleur partage binaire sur place donne 6/7 sur DIM2, 9/10 sur SKBN et 4/9 sur SS18. Sur ces neuf scènes, quatre déplacements distincts existent. Un partage à deux feuilles ne suffit pas. La loi AN312 n’a pas été redécouverte.
- **AN319–321.** [Transducteurs](../../../../../src/gsa/event-state.mjs) et [résultats](AN321.json). Les deux passés SS11 admettent vingt ajustements exacts dans la famille testée. Même la dernière commande distingue les deux histoires. Aucune cause identifiée. Dans un univers témoin séparé où un événement bascule l’état invisible, six exemples sélectionnent une transition de parité. Sur huit séquences inédites, 8/8 contre 4/8 pour la dernière commande ou une constante et 2/8 après permutation des histoires. Le premier désaccord concerne la suite 1,0,0. Une observation perdue peut imposer l’abstention. La réutilisation du bit par `inventRelation` donne 8/8 sur ce banc construit.
- **AN322–324.** [Classement et retraits](AN324.json). La recherche apprend à prédire une immobilité exceptionnelle plutôt que le déplacement mémorisé. Les 2 036 exemples d’ajustement et les 266 exemples internes réservés viennent uniquement du développement, selon la partition par groupe d’AN303. Seize exceptions passent le filtre d’apprentissage. La première teste `abs(dx) = abs(dy)` quand la réponse prévue est non nulle. Gain de 11 en ajustement, zéro sur la réserve interne, zéro après permutation. Aucun candidat ne franchit le seuil interne. La formule résiste aux translations, recolorations et renommages de commandes sur le test construit. Le transfert prédictif reste non établi. Le témoin de bord proposé en AN301 gagne huit positions sur cette réserve interne. Les deux autres propositions LLM demandent une paire. Aucun texte humain neuf fourni.

## AN325–336 · Réorganisation réversible

[Graphe et spécialisation](../../../../../src/gsa/revisable-world.mjs) · [Arbre avant et après, preuves, retraits, résultats](AN336.json)

**AN325–327.** Le journal sépare sens, justifications alternatives et prémisses conjointes. Sur AS66, index 7, deux contradictions antérieures sur la piste 7 soutiennent une exception locale. Le déplacement attendu devient une immobilité correctement prévue. Le rejeu après sérialisation retrouve cette prévision. Retirer une des deux preuves rétablit le parent. Les tests couvrent les cycles et la survie d’une preuve indépendante. La projection de cet exemple utilise WorldGraph. Le suivi de toutes les pistes utilise une mémoire de branches compacte. Le journal explicatif complet est reconstruit pour un cas, sans migration globale de l’ontologie.

**AN328–330.** La comparaison statique en validation interne conserve le parent. L’exception et le parent alternatif font jeu égal avec lui, la scission à trois tests perd dix positions. L’état caché reste indécidable sur SS11. L’autre voie, la spécialisation en ligne, sépare les contextes par piste persistante, immobilité antérieure et réponse du parent. Elle exige deux contradictions nettes sur les trois derniers témoins décisifs et retire la branche après deux preuves nettes en sens inverse. Une observation isolée ne suffit pas. D effectue 26 modifications locales.

**AN331–333.** L’égalité à arguments permutés autorise un alias réversible. Deux autres propriétés indiscernables en apprentissage divergent sur une grille construite de 8 × 8 avec deux objets. La fusion est alors refusée. Fusion, suspension et restauration sont éprouvées sur ces exemples. La recherche générale d’équivalences reste ouverte.

**AN334–336.** La séquence contrôlée A, B, A conserve l’acquis de A après B. Après inversion de la loi, trois observations sont nécessaires pour revenir à la bonne réponse. Reprise et duplication des preuves sont contrôlées. Sur les jeux, la mémoire s’arrête à la frontière d’épisode. Le partage inter-univers durable des branches n’est pas démontré.

## AN337–342 · Enquêter sans restaurer le monde

[Planificateur](../../../../../src/gsa/inquiry-map.mjs) · [Préfixes et branches](AN339.json) · [Effets retardés](AN341.json) · [Trajectoires natives](AN342.json)

AN337–339 construit à partir des transitions déjà vues un chemin direct vers une grille connue, puis cherche un détour qui laisse un chemin sous deux hypothèses, répétition ou absence d’effet. Le budget maximal vaut quatre actions après le préfixe. Une issue plausible sans retour exclut le détour. Les autres changements non modélisés restent possibles.

AN340–342 rejoue les 24 préfixes admissibles du développement dans les moteurs, avec un chargement initial par bras et uniquement des actions en avant. Les deux bras commencent au même paquet public. Direct et détour retrouvent chacun 24/24 grilles, en 24 contre 73 actions, sans crédit gagné. Les six DIM font partie du corpus, cinq ont ici un détour admissible. Aucun retour inattendu pendant ces essais. Le changement de plan et la suspension après surprise sont donc vérifiés sur un cas contrôlé. Aucune économie démontrée pour la résolution.

Sans inventer d’attente ni de relâchement, C12 retrouve trois phases à un pas et quatre à deux pas avec commande changée. C25 relève 25 changements à deux pas et cinq à trois pas, également après une autre commande. C18 reste indécidable deux fois. Ces observations ne permettent pas d’attribuer une cause différée.

## AN343–345 · Composition

[Chaîne typée](../../../../../src/gsa/model-arbitration.mjs) · [Audit des 443 contrats](AN345.json)

Le but U04 requiert l’applicabilité U03 et la comparaison V02. La chaîne est exécutée sur les 57 occasions déjà sélectionnées par la spécialisation D en développement. Elle produit 32 arbitrages et 25 abstentions. Par rapport au parent, 21 corrections et 4 pertes. Les suppressions strictes bloquent la chaîne. Le remplacement séparé de chaque étape par un passage neutre conserve toutes les sorties. Ces résultats établissent une redondance sur les cas observés. Ils ne prouvent aucune contribution marginale unique des trois opérations, ni de la relecture du concept après sélection des contextes.

L’audit de compatibilité vérifie les noms de ports puis sollicite le routeur sur les trois opérations exercées. Parmi les 333 anciens problèmes d’entrée, U04 reçoit ici des faits valides, un contrat demande encore une vérification sémantique et 331 manquent de données. Les 54 anciens problèmes de routage restent ouverts. Le compteur historique de 56 capacités utilisées en partie reste inchangé. Aucun appel de laboratoire n’est ajouté au score du joueur.

## Reproduire

Depuis la racine, PowerShell et Node 24, avec moteurs natifs et Python embarqué disponibles pour AN342. Les scripts comparent les fichiers aux résultats recalculés. AN316 reconstruit les observations depuis les reçus AN289. Les autres bancs lisent les résultats intermédiaires vérifiés.

```powershell
$lab = 'docs/diagnostics/gsr-algebra/cooperation/integration'
foreach ($n in 316,318,321,324,336,339,341,342,345,348) {
  node "$lab/an$n.mjs"
  if ($LASTEXITCODE) { throw "Échec AN$n" }
}
node --test --test-concurrency=2 "$lab/*.test.mjs"
```

## Suite

**[Plan AN349–396](AN349-396-PLAN.md)** · Invention de modèles explicatifs et arbre persistant entre univers. [Lancer AN349–360](AN349-396-PLAN.md#premier-lancement).

> Reprendre sur feat/gsa-world-models après contrôle des AGENTS.md et de la tête distante. Partir d’AN348-RAPPORT.md. Priorité à l’invention de plusieurs déplacements concurrents et aux branches persistantes du modèle. Séparer arrêt, rotation, translation et changement d’identité. Geler une nouvelle confirmation indépendante, préserver les résultats historiques. Utiliser SS18 et SS11 en développement. Exiger un gain sur les mouvements réels avec témoins de coût égal avant toute activation. Tester la valeur d’une enquête sur un objectif encore incertain. Aucun code spécifique à un jeu, aucune fusion ni publication.
