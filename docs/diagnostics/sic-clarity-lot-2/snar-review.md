# SNAR — revue native chronologique du lot 2

## Périmètre figé

Source **a7382ae96a4e05159326c5b18dd4a37d1b59ea7c**, [run 48487009279](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48487009279), job 148948287316. Les **163 actions / 6 niveaux / 489 champs** ont été relus dans l’ordre, anglais composé et hérité de la même action séparément. Décompte des niveaux : **16 / 24 / 23 / 36 / 35 / 29**, fins A16 / A40 / A63 / A99 / A134 / A163.

Le rejeu part du niveau 1. La trace d’actions **40b06f85374db265048d2038dc306694100f2092255abc2059fea4e09f79169b** et les préfixes correspondent à F ; aucune raison absente, choix invalide, preuve future ou introuvable. Ce résultat de parcours ne qualifie aucun texte.

Archive : **sha256:1e96b406a0e73f671c03045e3f517ca878cbd78105c714409e3e25e29709e954**. Le JSON [snar-field-review-a7382ae9.json](./snar-field-review-a7382ae9.json) conserve chaque fait, décision, texte, verdict séparé, hash de clause, référence et offset natif. La note F reste historique ; son dénominateur 42 n’est pas réutilisé.

## Verdicts séparés

| Champ | Proposition favorable | Orange conservé |
| --- | ---: | ---: |
| Why | 60 | 103 |
| Check | 82 | 81 |
| Observed | 0 | 163 |

Une proposition favorable reste soumise à l’intégration commune. Aucun registre n’est modifié. Le texte orange n’est pas une approbation de toute formulation héritée. Les alternatives Observed sont **exclusives** : Playground en choisit une ; les doublons du reçu ne sont pas une répétition du viewer.

## Premier lien que le novice doit deviner

**A8 → A11, niveau 1.** A8 attend avant la traversée [4,2] alors que l’obstacle est en [4,3]. A9 et A10 attendent quand cette traversée est occupée. A11 entre finalement en [4,2], avec l’obstacle de nouveau en [4,3]. Les coordonnées courantes de l’obstacle ne suffisent donc pas à expliquer pourquoi passer maintenant.

L’hérité d’A11 dit : « The known opening at row 3, column 5 brings the piece closer to the exit. » Le composé ajoute une ouverture mesurée et le suffixe de route, mais ne nomme toujours pas le garde levé. Le décideur `choose` teste exactement l’occupation du prochain point **ou** le prolongement du dernier mouvement retenu. Le mouvement antérieur, son orientation et sa référence doivent être capturés ; le nombre d’attentes ne prouve pas la libération. Même lacune A29, A51, A70 et A72.

## Lecture dans l’ordre

- **L1, A1–16.** Les pulses A1/A7 ont une réserve et un voisinage explicites ; A1 révèle 25 cellules et laisse une pulse, information perdue par Observed « 927 pixels changed ». A8–11 expose le garde de traversée manquant. A15 teste une entrée inconnue ; A16 distingue correctement arrivée visée et avancement officiel dans le Check.
- **L2, A17–40.** Nouvelle exploration puis A25–29 attente/passage. A33 échoue à entrer en [4,1] ; A34 prend le détour [5,2] sans relier cette décision à la carte modifiée par l’essai.
- **L3, A41–63.** Même séparation pulse/route/traversée. A57 puis A59 rejettent deux entrées ; A58 puis A60 réorientent le trajet. La phrase a besoin du retour réellement acquis, pas d’une règle inventée sur les murs.
- **L4, A64–99.** A67 et A68 sont des attentes avec Space et consomment la réserve 2→1→0. Why n’affiche la réserve que quand elle est vide. A80, A84, A85 et A87 échouent ; la route révisée doit reprendre le dernier refus. A85 présente en outre un motif déplacé dans Observed malgré une pièce contrôlée restée en place.
- **L5, A100–134.** A102/A111 testent une flèche ; le Check perd le « stays there **or** continues » hérité en deux questions séparées. A104/A112/A113/A114 appellent « projected » une menace qui provient de l’occupation courante, absente de `nextHazards`. A123 évite une cellule par le garde réunissant obstacles, patrouilles courantes et prévisions ; les seules prévisions ne justifient pas son étiquette. A103 a aussi un motif déplacé alors que l’entrée de la pièce a échoué.
- **L6, A135–163.** Le trajet vise d’abord le passage fermé [4,7], ce qui explique garder trois pulses. A139 teste son ouverture, puis A140 entre. A141 essaie la flèche. A142 révèle la suite mais dit préparer l’entrée de [8,7], cellule déjà occupée : le but doit venir du premier segment conservé, pas de la cible sentinelle de la pulse. A143 et A148 expliquent la direction vers un mur qui préserve la réserve. A144–146 utilisent un intervalle de déplacement retenu, sans garantir un cycle spatial complet. A149/A158 changent de route ; A159 doit continuer d’attribuer l’évitement au **mouvement initial**. A163 utilise bien le suffixe restant, avec zéro cellule inconnue malgré le compteur initial encore à un.

## Exemples par champ et preuve

**Why A104.** L’hérité dit attendre le passage de l’obstacle. Le composé : « The projected obstacle threatens the next crossing at row 7, column 6. » Pourtant [5,6] est dans `obstacles` et `nextHazards=[]`. Le garde a utilisé une position observée, pas une projection. Le correctif propre doit conserver les deux sources séparément ; il ne modifie pas le mouvement choisi.

**Check A111.** L’hérité demande si la pièce reste sur la flèche **ou** continue. Le composé demande séparément qu’elle entre, reste et continue. La preuve native montre la glissade vers [11,5] ; elle ne rend pas cohérente une attente demandant les deux résultats. La grammaire existante possède déjà le lien `or`.

**Why A142.** Composé : « Space can reveal the nearby layout of the piece at row 8, column 9 to prepare the entry of the cell at row 8, column 9. » `from=target=[8,7]`, mais `remainingRoute[0].target=[9,7]` et huit cellules du suffixe sont inconnues. Le prochain segment doit expliquer l’usage de la pulse.

**Observed A163.** Le composé ne garde que « SIC completed level 6. » L’hérité conserve aussi l’arrivée de la pièce sur la sortie. L’animation réelle montre la pièce sur la sortie aux frames 2–3, puis la bordure officielle à partir de la frame 4. Ces deux constats ne doivent pas être fusionnés en une inférence à partir du score.

## Preuves visuelles effectivement inspectées

Export de reçus [run 48489912881](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48489912881), job 148957994007 ; cet export ne rejoue pas le jeu.

Les plateaux avant/après et paires de preuve ont été inspectés pour **A1, A2, A8, A16, A64, A100, A104, A110, A111, A134, A135, A139, A142, A143, A144, A148, A149, A158, A159, A163**. Les 23 frames d’A110, 34 d’A139 et 29 d’A163 ont toutes été vues, soit **86 frames réelles**. A110 montre l’expansion de la pulse et la carte révélée, sans démontrer encore l’arrivée de la flèche. A139 montre la pulse, la réserve réduite et le plateau stabilisé ; ce n’est pas un déplacement du joueur. A143/A144/A148 distinguent maintien du joueur et changement de la scène. Les crops d’arrivée A16/A134/A163 appartiennent à l’animation gagnante ; le plateau de niveau suivant n’est pas une preuve de l’arrivée précédente.

Les autres actions ont fait l’objet d’une lecture des textes, faits et métadonnées ; aucune inspection visuelle n’est prétendue pour elles.

## Note du périmètre a738 : 3,3 / 5

| Axe | Note | Motif |
| --- | ---: | --- |
| Clarté | 3 | Entrées, sortie, flèches, réserve et suffixe visibles ; relations nominales lourdes et alternative de flèche perdue. |
| Fidélité | 3 | Suffixe et réserve corrects ; occupation/prédiction confondues, but d’A142 erroné, intervalle d’A144 trop général. |
| Enchaînement | 2 | Les passages après attente et les détours après refus nécessitent encore un lien deviné ; Observed perd le retour physique. |
| Preuves | 3,5 | Références et offsets disponibles, vingt paires réellement vues ; le mouvement antérieur n’est pas capturé et les pixels n’identifient pas la pièce. |
| Couverture décisive | 5 | **79/79** candidats complets : 51 moments du sélecteur exact et 28 transitions éditoriales nommées dans le JSON. |

Calcul : (3 + 3 + 2 + 3,5 + 5) / 5 = **3,3**. La couverture mesure la présence de contenu candidat avec faits et référence, pas son admission sémantique. Les correctifs à venir ne sont pas crédités à cette note.

## Intégration commune et prochaine action exacte

Le producteur Observed commun reste intact. Cas proposés : réserve/cellules révélées d’A1 ; identité de la pièce et échec d’entrée A85/A103 ; entrée de flèche et arrivée A111 ; arrivée physique et complétion officielle A163. Les tests doivent distinguer la cible du garde, le motif pixel suivi et le déplacement du joueur. Aucun texte propre au jeu ne doit être ajouté à un routeur commun.

**Prochaine action :** publier séparément les producteurs/tests SNAR qui capturent les gardes, puis rejouer **SNAR depuis L1 jusqu’à A163**. Relire le delta aux actions A8–11, A33–34, A57–60, A67–72, A80–88, A102–104, A112–127, A139–149 et A158–163. Conserver ce SHA et cette note comme bilan antérieur ; admission commune après confrontation aux nouveaux reçus.
