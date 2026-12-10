# Série 05 — producteurs propres PORT, S5I5, SC25

## État de reprise

Branche de destination : `codex/sic-clarity-lot-4`. Les huit blobs sont listés dans `series5-corrective-checkpoint.json` ; aucune référence Git n’a été déplacée par le sous-agent. Les quatre appelants proviennent du gel `822f7bb72ed008baf0704e9d6761283b1546147c`, avec identité de leurs fonctions pertinentes vérifiée contre F. Les revues historiques `PORT-review`, `S5I5-review`, `SC25-review` restent liées à F (`4f9d2632957dfafcb9752a870435ca91d6ac4bc4`).

Résultat vérifié localement : contrôle TypeScript ciblé réussi ; 12 tests causaux réussis. Aucun parcours natif de ces nouveaux blobs n’est encore attesté. Aucun verdict blanc ni aucune nouvelle note n’est attribué par ces tests. Prochaine action exacte : geler ces blobs sur la branche, rejouer les trois jeux depuis le niveau 1, comparer commandes publiques, images, préfixes et budgets à F, puis relire les nouveaux textes dans l’ordre en séparant Why, Check et Observed.

## Propriété et périmètre

Le scan des 109 fichiers compacts F attribue `pairedPassageChoice` à 110 actions PORT, `gaugeChoice` et `gaugeChoiceRationale` à 252 actions S5I5, et `cuePreparationChoice` à 151 actions SC25. Leur présence antérieure dans des fichiers multi-producteurs ne rendait pas ces fonctions communes. Les appels actifs passent désormais par trois modules dédiés. Les anciennes exportations restent disponibles pour les autres tests et importations ; elles ne sont plus les producteurs actifs de ces jeux.

Les actions PORT 61/62, 80/81, 99/100 et SC25 152/153 viennent réellement du producteur préparé partagé. Elles ne reçoivent aucun texte rétroactivement attribué au plan de passage ou de reproduction. Les cas et leurs preuves restent dans les revues F.

## Corrections

### PORT

`choice-paired-passage-rationale.ts` rattache le choix au carré mobile, à l’ouverture d’entrée, à son partenaire et à la sortie capturés par `paired-passage.ts`. Le prochain passage et la route complète ont deux distances explicitement nommées. Lorsque `remainingVisits=0`, le but de la route devient la sortie ; la phrase qui annonçait encore une visite ou un passage restant disparaît. Le contact d’une tuile de reconfiguration reste un test, avec la tuile et la barre de statut localisées. Le Check distingue le débarquement, les indicateurs, le changement de paire et le dernier contact de sortie.

Les faits de retour `sic.paired-passage-return.v1` séparent le résultat sur le plateau stable, l’arrivée effectivement trouvée dans une image de l’animation et la progression officielle. `animationArrivalFrame` vient du témoin `passageArrival`, jamais de la seule progression de niveau. Un changement de plateau laisse `landed=null`. Le composeur propre `pairedPassageReturnClause` est prêt et testé ; son raccordement nécessite le lecteur commun décrit plus bas.

Cas de contrôle : L1 A1 ; L2 A17 ; L6 A99 (préparé partagé, garde orange), A104–105 (reconfiguration puis nouvelle paire), A110–111 (franchissement puis réutilisation), A114–116 (zéro visite restante puis sortie).

### S5I5

`choice-gauge-rationale.ts` utilise les coordonnées des boutons, les barres colorées et leurs empreintes avant/après. La première mesure, l’autre bouton après absence d’effet et le test inverse ont des raisons et des contrôles distincts. La croissance simple reçoit `expectedLength` directement de l’étape réellement calculée : une dernière croissance de 23 à 24 ne devient pas une prédiction de 26 au motif que le pas mesuré vaut 3.

Les contrôles partagés décrivent l’allongement ou le raccourcissement des récepteurs réels. Une rotation non mesurée conserve ses deux projections opposées. Le retrait temporaire d’un marqueur aligné ne se confond pas avec sa restauration. Quand le retrait d’une barre libère le trajet d’un autre marqueur, les deux identités restent distinctes. Le contrefactuel d’omission nomme l’obstacle ou le chevauchement et le nombre de pressions avant blocage ; les vecteurs signés sans repère ne servent plus de texte de raison.

Cas de contrôle : L1 A7 et A13 (croissance bornée) ; L2 A14–17 et A25–27 (acquisition puis réutilisation) ; L5 A124–127 et A144–146 (retrait, dégagement, restauration) ; L6 A147–149 (rotation encore inconnue puis mesurée) ; L7 A181–183 ; L8 A217–222 et A247–252 (contrôles partagés et arrivée du marqueur).

### SC25

`choice-cue-rationale.ts` relie la petite marque à sa position correspondante dans le grand panneau. La première case de démonstration est choisie parmi les centres des quatre bords ; les cases suivantes sont celles du motif encore à leur couleur initiale. La dernière case complète le motif et ouvre le contrôle de son effet, sans affirmer que toutes les cases étaient déjà entrées avant le clic.

Le rétrécissement ou l’agrandissement prépare la route en cours. Il n’invente plus une règle générale imposant une petite pièce à tout transfert : L6 utilise aussi le transfert de la grande pièce. La sélection du motif de tir ne produit plus une subordonnée « because check whether ». L’inset, sa marque intérieure et le passage distant sont localisés ; leur lien de couleur n’est exprimé que lorsqu’il est retenu dans les faits. Le tir reste un test : le Check demande le trajet animé jusqu’à l’inset, puis l’ouverture sur le plateau après l’animation. La position d’alignement future, la position attendue après ce geste et la sortie finale sont séparées. Les positions de déplacement sont explicitement des centres, pour ne pas les confondre avec l’ancre utilisée par une traduction générique.

Cas de contrôle : L1 A1–5 ; L2 A18–20 ; L3 A23–26 ; L4 A35–40 et A46–50 ; L6 A107–116, A119–123, A136–147. A152–153 restent des cas du producteur préparé commun.

## Vrais raccordements communs encore nécessaires

1. `resolution-reasoning.ts` n’accepte actuellement un Observed typé propre que pour ses schémas explicitement lus. Une nouvelle propriété n’est pas affichée automatiquement. Intégrer le schéma de retour PORT en validant `beforeRef`, `afterRef`, la cohérence du plateau et les témoins ; reprendre le composeur propre déjà fourni. Tests : progression sans arrivée visible ne dit pas « reached » ; arrivée dans l’animation ne devient pas une position finale stable ; passage avec indicateurs non confirmés conserve cette incertitude.
2. Les retours détaillés natifs de S5I5 et SC25 existent déjà dans les mesures, motifs de contrôle et textes hérités des producteurs. Leur projection Observed nécessite un adaptateur commun approprié, lié aux refs et aux constats réellement acceptés. Tests : S5I5 A14 sans mouvement et A16 retour exact ; A125 marqueur libéré différent du marqueur à avancer ; SC25 A1 démonstration temporaire, A26/A122/A139 tir puis ouverture, A17/A22/A34/A61 contact final non établi. Un attendu seul ne doit jamais devenir un constat.
3. Le producteur préparé partagé conserve les six actions PORT de repositionnement et SC25 A152/A153. Les coordonnées, images et incertitudes sont consignées dans les revues ; le nouveau producteur propre n’en change pas l’attribution.
4. Le nommage partagé des couleurs peut donner le même mot à deux entrées distinctes de palette. Une identité localisable ne suffit pas à admettre une couleur erronée. Ces champs restent soumis à revue indépendante.

## Validation et portée de note

Le test `tests/sic-choice-lot4-series5.test.ts` couvre les branches causales et la capture immuable des faits. Il n’attribue aucune admission éditoriale et n’est pas un golden de textes. Commandes locales : `node --test tests/sic-choice-lot4-series5.test.ts` et `node node_modules/typescript/bin/tsc -p tsconfig.series5.json`. Les journaux restent dans `series5-tests.log` et `series5-typecheck.log`.

Le périmètre historique relu reste 39 actions PORT, 61 S5I5 et 62 SC25, avec les séquences, les trois jugements et les notes détaillées dans les dossiers correspondants. Le futur reçu doit conserver ce périmètre comme histoire, identifier le SHA exécuté et attribuer toute note nouvelle aux seules actions réellement relues sur ce SHA.
