# AN673–684 · Distinguer le choix du geste du passage d’un tour

**22 premiers niveaux franchis sur 137 contre 18 pour AN672. Hors développement, 10 sur 35 contre 8.** La politique conjointe gagne PIPE, HANO, DNOI et RLAI sans perdre de niveau. Ces quatre gains passent par le pilote général de GSA. Aucune nouvelle victoire hors développement exclusivement attribuable à l’analogie. Le transfert offre deux solutions de rechange mesurables hors développement, AMZE et RSRV.

[Protocole AN673](AN673-PLAN.md) · [Choix figés AN679](AN679-PLAN.md) · [Mesures AN682](AN682.json) · [Relectures AN683](AN683.json) · [Synthèse AN684](AN684.json)

## Les effets et leur utilité

AN674–676. Pour un état public et un rang donnés, chaque action produit un ensemble de changements (x, y, valeur initiale, valeur finale). [Le fond](../../../../../src/gsa/common-effects.mjs) est l’intersection de ces ensembles pour au moins deux commandes distinctes. Le résidu contient les changements propres à la réponse étudiée par rapport à ce fond. Une transition commune manquante contredit la prévision. Les états terminaux et les géométries incompatibles restent en dehors de cette comparaison.

| Vérification indépendante à l’ouverture | Série A | Série B |
|---|---:|---:|
| Jeux avec un fond non vide sur les commandes comparables | 27 | 27 |
| Commandes retirées et évaluables | 876 | 877 |
| Fonds non vides prédits sur les autres commandes | 141 | 142 |
| Fonds retrouvés en entier / contredits | 130 / 11 | 131 / 11 |
| Commandes avec changements supplémentaires | 360 | 364 |
| Même nombre de changements qu’un témoin, contenu différent | 202 | 205 |

Les contrôles hors partie consomment 2 702 puis 2 703 actions, réinsertions comprises. Sur les 46 gestes évités par AN672, 40 correspondent exactement au fond prédit à préfixe identique. Les trois suppressions d’AMZE retrouvent les quatre changements communs. Une horloge et plusieurs commandes ayant le même effet restent compatibles avec cette observation. Aucune commande neutre garantie, aucune observation directe des états invisibles.

AN677. En partie, [le contrôleur](an677-world.mjs) utilise uniquement les deux essais payés. Il exige deux premiers gestes distincts et deux transitions initiales égales, puis vérifie les valeurs de départ du fond à chaque rang comparable. Il retire les transitions anticipées pour estimer un effet à distance. Une contradiction suspend la compression. Après une suppression, une réponse réduite au fond peut faire réessayer un geste écarté. La politique conjointe fait neuf prévisions de fond non vide, sans transition manquante, saute 34 gestes et en réessaie sept. Le déclenchement reste rare. Le contrôle de fond seul modifie sept parcours sans améliorer le score.

AN684. [Substitution au même instant](an684-swap.mjs) sur les dix passages de la branche de pointage. Pour chaque geste, garder le préfixe, remplacer uniquement ce geste par six autres commandes autorisées, reprendre la même suite tant qu’elle reste exécutable. Le score de sensibilité est la fraction de ces six substitutions qui font perdre le passage. Les [scores par geste](AN684.json) portent sur les 36 gestes gagnants de la politique conjointe. Les mêmes 25 gestes obtiennent 6/6, dont les trois d’AMZE. Au total, 180 puis 182 échecs sur 216 substitutions. Dans chaque série, 18 substitutions modifient immédiatement l’état public tout en préservant la victoire. Ceci mesure la dépendance d’un chemin fixé à un échantillon de choix. Un autre plan peut encore réussir.

## Le rôle du pilote et des exemples

AN678–682. [Les rôles](../../../../../src/gsa/role-cues.mjs) sont appris à partir de 373 choix comparables dans 45 démonstrations de développement. Un vote par famille, exclusion du groupe cible. Comparer l’élément choisi à ses pairs de même taille via rareté, alignement et partage de couleurs entre groupes. Application sur 13 panneaux. Le pilote général [Autonomous](../../../../../src/gsa/autonomous.ts) reçoit les centres autorisés et les observations Logos. Une prévision admissible dès le premier geste lui confie tout le troisième essai. Aucune sélection après résultat. Il prend 13 essais sur les 78 ouverts au pointage, en gagne huit. Ses 48 gestes donnent 37 confirmations, huit passages et trois changements non confirmés.

Les deux séries utilisent 137 départs natifs au premier niveau avec arrêt au premier passage, trois essais de huit gestes au plus. Les 59 autres jeux conservent la politique antérieure. Les décomptes ci-dessous sont identiques dans les deux séries. Ce sont deux répétitions sur les mêmes univers. Les 35 jeux réservés ont déjà été examinés dans le chantier, et l’exclusion d’entraînement AN ne garantit aucune nouveauté pour les auteurs de HID.

| Politique | Total | Hors développement | Gestes | Différence avec AN672 |
|---|---:|---:|---:|---|
| AN672 exploratoire | 18 | 8 | 3 132 | référence |
| Contrôle de fond et analogie antérieure | 18 | 8 | 3 132 | aucun changement de victoire |
| Ajout des rôles sans HID | 18 | 9 | 3 129 | +DNOI, −LP85 |
| Rareté sur les panneaux | 18 | 9 | 3 129 | +DNOI, −LP85 |
| HID puis contrôle de fond en cas d’abstention | 22 | 10 | 3 094 | +PIPE, HANO, DNOI, RLAI |
| HID puis transfert de rôles en cas d’abstention | 22 | 10 | 3 094 | mêmes gains |
| Même politique, retrait des exemples de pointage | 21 | 10 | 3 097 | mêmes gains, −DICO |

## Attribution et limites

AN683–684. Les 22 passages de la politique conjointe ont été rejoués dans le simulateur natif, avec vérification des états intermédiaires et de la progression du compteur. Les variantes fournissent 25 chemins distincts par série. Les six choix gagnants de la variante de transfert au pointage ont été réexécutés à froid, avec suppression des exemples puis retrait individuel des familles sollicitées. La perturbation par rotation ne concerne que les poids du classement de rôles. Elle est sans effet sur un parcours qui ne sollicite pas ce classement.

- **DICO** est le seul gain net de la politique conjointe dépendant des exemples de pointage. Aucun retrait individuel ne suffit à le faire perdre. Il appartient au développement et était déjà gagné dans AN672.
- **AMZE** dépend des démonstrations de PIPE dans la branche analogique. HID retrouve exactement les trois mêmes commandes par sa règle locale de rayons.
- **RSRV** fournit deux chemins différents de deux gestes. Retirer SYME ou ZIPP fait échouer le chemin analogique. HID réussit par sa règle conditionnelle. Le témoin historique inversé réussissait également.
- **DNOI** et **RLAI** sont les deux gains hors développement sur AN672. Sur DNOI, le classement appris produit une alternative au pilote local, reproductible par rareté seule. Sur RLAI, le pilote local réussit sans transfert. Le classement appris perd LP85 sans HID.
- Sans priorité HID, le [retrait des données](AN684-drop.json) fait passer la politique de fond de 18 à 13 et de 8 à 6 hors développement. La perte des cinq jeux AMZE, RSRV, DICO, VC33 et LP85 est propre à cette politique. Le retrait ne change aucune des 59 autres ouvertures. Il ne retire pas les connaissances historiques du reste du moteur.

### Niveaux suivants

[Extension exploratoire](AN683-PLAN.md) sur les 48 départs supérieurs recensés dans 14 univers réservés. 38 accès directs et 10 obtenus en rejouant le préfixe gagnant de la politique conjointe, uniquement pour ouvrir les niveaux verrouillés de RLAI et RSRV. Le raisonnement repart à froid. Deux passages locaux sur REGN, 41 troisièmes essais au pointage, cinq départs sans essai supplémentaire. HID réussit 15 des 41, dont RLAI L2, seule réussite de la branche analogique sur ces 41. L’inversion réussit également sur ce niveau. Aucune victoire exclusive supplémentaire. Ces départs sélectionnés par disponibilité historique restent hors du dénominateur principal.

### Coopération avec HID

Conserver HID actif. [Le pilote général](https://github.com/yannick-fontan-1981/sra-playground/blob/953e1106b6f29e6c16f51e3acbf87e6095bc7b33/docs/hid/HID-intentions.md) teste des intentions, coordonne les acteurs et propose des prévisions locales. Les expériences AN déterminent quand une autre famille aide à proposer un geste et si l’effet attendu survit aux témoins. Le score historique HID de 154 niveaux sur un catalogue de 923 porte sur une campagne de profondeur et de budget différents. Les 22 passages du banc n’y sont pas ajoutés.

HID-08 a introduit une relation entre intervention et affichage pendant la campagne. Deux tests existants ont détecté un écart de typage et de déclaration. [La correction](https://github.com/yannick-fontan-1981/sra-playground/commit/76b3e331596250b53548a6a32a0e3083b02413f9) aligne les deux représentations, déclare le besoin d’un témoin et laisse l’effet à établir. [Les essais](an684.test.mjs) vérifient notamment l’absence d’action issue de la règle enseignée HID-08 dans ces trajectoires. Le protocole de pointage accepte uniquement une action assortie d’une prévision. L’arbitrage reste expérimental dans le banc. Aucune modification de la priorité du joueur livré, aucune campagne complète des 923 niveaux.

Les 477 tests d’intégration passent après la correction de typage. Les six tests de distillation HID passent aussi avec la garde de changement de modalité du commit 15df10a6. [Le contrôle de compatibilité](an684-compat.mjs) rejoue avec cette garde les 78 consultations du pilote au premier niveau et les 41 suivantes. Les 119 résultats complets par série, abstentions comprises, sont identiques aux résultats enregistrés.

## Reproduction

Node 24 depuis ce dossier. Chaque appel utilise un processus distinct. Sans `--write`, les calculs sont vérifiés contre les résultats enregistrés.

```powershell
foreach ($name in 'an675', 'an680') {
  if ($name -eq 'an680') { node an678.mjs }
  foreach ($i in 0..2) {
    node "$name.mjs" --part=$i
    node "$name.mjs" --part=$i --replicate
  }
}
node an682.mjs
foreach ($name in 'an683', 'an683-levels', 'an684-drop', 'an684-swap', 'an684-compat') {
  node "$name.mjs"
  node "$name.mjs" --replicate
}
node an684.mjs
node --test --test-concurrency=2 "*.test.mjs"
```

## Reprise

AN685–696 proposés. Apprendre à reconnaître la transition manquante dans une chaîne de gestes. Séparer l’effet commun prédit, le changement qui dépend du choix et la progression attendue. Privilégier les situations où HID s’abstient ou se trompe. Comparer une seule proposition à la fois, refuser les exemples du même groupe dans les deux sources d’apprentissage et geler les politiques avant la mesure. Garder DICO comme contrôle de dépendance, AMZE et RSRV comme contrôles de redondance, LP85 comme alerte de régression. Exiger une victoire réservée absente des témoins avec perte après retrait causal et reproduction native.
