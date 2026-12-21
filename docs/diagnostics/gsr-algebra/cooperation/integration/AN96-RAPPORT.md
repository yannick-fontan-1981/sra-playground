# AN57 à AN96 · GSA autonome sur les 137 jeux

**134 niveaux gagnés sur 923 (14,5 %), soit 11 de plus qu’AN56 et aucune victoire perdue sur ce panel.** GSA gagne au moins un niveau dans 43 jeux et termine 14 jeux. Les 789 niveaux restants comprennent 123 arrêts observés et 666 niveaux jamais atteints. Aucune commande de SIC dans les trois variantes. Le bilan porte sur le banc natif autonome.

La priorité d'activation demeure ouverte. **16 contrats sur 443 ont une trace d'exécution dans le nouveau raccordement.** Le gain propre du classement est de **1 niveau** face aux mêmes générateurs sans classement. Les 11 gains étaient déjà accessibles au système mixte I16b. SS14 L1 reste la seule victoire au-delà de ce repère historique et elle existait avant AN57.

## D’où viennent les gains

| Variante finale | Gagnés | Tentés | Jeux terminés | Commandes |
|---|---:|---:|---:|---:|
| AN56 rejoué | 123 | 247 | 13 | 8 265 |
| AN96c, premier plan admissible | 133 | 256 | 14 | 8 358 |
| AN96c, classement actif | 134 | 257 | 14 | 8 387 |

Les cinq victoires sur un niveau tenté depuis un état initial commun avec AN56 sont MEMO L1, DAME L1, TICT L2, EVAS L2 et UPST L1. Elles ouvrent l'accès à six victoires supplémentaires, MEMO L2–L6 et DAME L2. Aucun niveau individuel n'est joué directement depuis une sauvegarde.

| Jeu | AN56 → AN96c | Observation |
|---|---:|---|
| MEMO | 0 → 6 | Les six niveaux se terminent chacun en dix gestes. La sélection réutilise une correspondance apprise, avec variantes de taille et de rotation. Le témoin sans classement réussit les six. |
| DAME | 0 → 2 | Au niveau 2, divergence au quatrième geste. Le classement réussit en huit gestes, le premier admissible épuise ses seize gestes. |
| TICT | 1 → 2 | Le deuxième niveau passe en 19 commandes, dont quatre sondes induites. |
| EVAS | 1 → 2 | Les deux variantes gagnent le deuxième niveau. Le classement coûte 77 gestes contre 56. |
| UPST | 0 → 1 | Le premier niveau passe en 20 gestes, dont quatre sondes induites. |

Sur 12 niveaux avec divergence de commande entre les variantes à génération identique, DAME L2 change de résultat. EVAS L2 et DAME L1 ont deux trajectoires gagnantes différentes. Sur les 123 niveaux déjà gagnés par AN56, aucune nouvelle trajectoire gagnante distincte du témoin n’est attestée. Les six jeux DIMS, DIM2, DIM3, DIM4, DIM5, DIM6 sont inclus, sans gain, respectivement 1, 2, 1, 0, 1 et 3 niveaux gagnés.

## Ce qui fonctionne, ce qui reste partiel

| Statut prioritaire d'un contrat | Nombre | Interprétation |
|---|---:|---|
| Calcul ou aide à la décision | 10 | G02, M01, E3-03, F08, G03, L01, Q01, R01, U03, E5-14. Un calcul peut aboutir à une abstention. |
| Prévision ou examen uniquement avant action | 3 | E05, K03, V02 |
| Vérification après retour uniquement | 3 | D02, K01, V07 |
| Étiquette seule | 21 | Référence dans la justification sans appel du contrat associé observé |
| Signature compatible seule | 30 | Correspondance de champs, interprétation non établie |
| Aucune trace dans ces catégories | 376 | Aucun constat de mobilisation sur cette campagne |

Sur 137 jeux, 24 411 appels avant commande et 15 175 après retour. Le comptage vient des routes exécutées et des compteurs différentiels du flux. Une même capacité peut agir plusieurs fois. Le classement par statut évite le double comptage. Les 23 étiquettes de stratégies historiques chevauchent ces appels pour seulement deux identifiants. Les compteurs de fonctions suivent 34 fonctions de 8 des 57 modules partagés. Aucun de ces chiffres ne prouve la nécessité individuelle d'une capacité.

Le banc historique I3C attribuait un routage individuel à 232 contrats, un routage partagé à 131 et un besoin d'intention supplémentaire à 80. En partie, respectivement 9, 1 et 6 ont effectivement été appelés. Les 427 absences d'appel recouvrent des contrats disponibles isolément et des problèmes de représentation, de pertinence ou de raccordement. L'universalité opérationnelle reste à démontrer.

**Apprentissage.** Sur 3 386 prévisions binaires non terminales, 3 069 concordent avec le changement ou l'immobilité de l'image (90,6 %). Toujours prédire un changement donnerait 2 668 réponses correctes sur ces occasions. Les 68 prévisions terminant sur un crédit sont exclues. Les sondes induites donnent 153 changements confirmés, 98 réfutations et deux crédits terminaux. Deviner un changement ne permet pas de conclure à un progrès vers le but.

**Cohérences.** C15 intervient sur 252 commandes, C24 sur 188. C13 apparaît en test isolé. Les autres cohérences restent à alimenter avec des faits publics et à relier à une expérience. Le moteur a généré des procédures dans une grammaire bornée. L’invention générale de mécanismes et la construction autonome d’un modèle causal complet restent ouvertes. Aucun effet propre supplémentaire de l’analogie inter-jeux n'a été isolé ici.

**Arrêts.** Des 83 arrêts auparavant purement exploratoires, 61 le restent, 17 réfutent désormais une proposition, un revient à l’exploration et quatre deviennent des victoires. Sur l'ensemble final, 61 arrêts purement exploratoires, 37 avec réfutation et 25 retours à l'exploration. Le premier besoin demeure de formuler des hypothèses de but et de tester leurs conséquences au-delà d’une réponse visuelle immédiate.

## Contrôles et coûts

| Campagne | SHA mesuré | Gagnés | Ajouts / pertes face à AN56 | Temps réel | Secondes de tâches cumulées |
|---|---|---:|---:|---:|---:|
| [AN96](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/50796614949) | [f8c0d2231](https://github.com/yannick-fontan-1981/sra-playground/commit/f8c0d22319c050c5463735d748405d5b71f9f99a) | 127 | 11 / 7 | 4 min 27 s | 4 058 |
| [AN96b](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/50797873317) | [59baf473a](https://github.com/yannick-fontan-1981/sra-playground/commit/59baf473af69134eee917dd4fa5999e33c647628) | 131 | 10 / 2 | 5 min 04 s | 4 463 |
| [AN96c](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/50799108636) | [16da03b8c](https://github.com/yannick-fontan-1981/sra-playground/commit/16da03b8c9bf6c606bad6a048b1fbaf78ac6b49b) | 134 | 11 / 0 | 4 min 35 s | 4 364 |

Chaque campagne utilise 24 lots par variante et un travailleur par lot, pic de 20 tâches simultanées. Total de 216 lots de jeu, trois tâches de préparation, 1 233 parties, 12 885 secondes de tâches de jeu cumulées, 14 min 06 s de campagnes et 18 min 56 s du premier départ à la dernière fin, corrections comprises entre les campagnes. Le réglage a utilisé ce même panel. Il faut confirmer le transfert sur des familles réservées.

AN96b a récupéré LOGI L2–L6. AN96c a récupéré REWI L1–L2 et maintenu le gain de TICT L2 en tenant compte des commandes sans pointage et en évitant de bloquer une procédure pendant son essai. [Journal technique et limites](AN96-LOTS.md).

Les 69 tests automatisés et TypeScript réussissent. Le contrôle de continuité porte sur 35 journaux historiques archivés. Les trois audits se reconstruisent depuis les archives. Les rejeux natifs ciblés des trois variantes sur MEMO, DAME, LOGI, REWI, TICT, EVAS et UPST ont reproduit les 1 898 commandes, les retours publics et les crédits. Aucun déploiement, aucune fusion sur main.

## Reproduire et reprendre

Exécuter depuis la racine de la branche avec Node 24 et les dépendances du dépôt. Le contrôle hors ligne crée un dossier temporaire par campagne, vérifie les archives, les tableaux et les résultats, puis génère un tableau de bord HTML. Les parcours natifs ciblés utilisent la préparation Python du projet.

```powershell
$lab = 'docs/diagnostics/gsr-algebra/cooperation/integration'
foreach ($phase in 'AN96','AN96b','AN96c') {
  node "$lab/an96-verify.mjs" $phase
  if ($LASTEXITCODE) { throw $phase }
}
node "$lab/an96-view.mjs" AN96.html AN96c
node --test --test-concurrency=1 "$lab/an96.test.mjs" "$lab/i3-library.test.mjs" "$lab/i3b-routing.test.mjs" "$lab/i3c.test.mjs" "$lab/an-night.test.mjs" "$lab/an.test.mjs" "$lab/a12.test.mjs" "$lab/a11.test.mjs" "$lab/i16.test.mjs" "$lab/i9.test.mjs"
```

Les trois archives sont versionnées. En leur absence, le vérificateur peut récupérer les reçus via GitHub CLI pendant leur durée de rétention. Les SHA et identifiants de campagne sont dans [an96-versions.mjs](an96-versions.mjs). Pour contrôler les commandes avec le moteur natif, fournir le sous-dossier AN96c du dossier temporaire annoncé par le vérificateur à `node "$lab/an-replay.mjs" <dossier> DAME AN96c active observe base`.

## Prompt de reprise autonome

> Reprends sur feat/gsa-world-models après AN96c. Lis AGENTS.md, AN96-RAPPORT.md et AN96-LOTS.md dans le dossier d’intégration. Vérifie la tête distante et conserve les modifications étrangères. Reproduis AN96c avec an96-verify.mjs. Fais de la version active AN96c le témoin. Commence par les capacités déjà étiquetées sans appel vérifié dans AN96c-impact.json. Donne à R02 et P04 les transitions et objectifs publics réellement disponibles. Vérifie que le retrait de la capacité change le plan, puis mesure la progression jusqu’au crédit. Consigne aussi les conditions manquantes et les abstentions. Sépare les familles de validation avant de régler l’arbitrage. Teste sans décision de SIC, sans identifiants de jeu ou de niveau dans le solveur, avec les mêmes budgets depuis L1 sur les 137 jeux. Compare les gains et pertes bruts et vérifie les commandes depuis les archives. Aucune fusion sur main ni publication.
