# HPDL et MIND — revue native bornée de 1bdb9353

## Résultat et portée

Source relue : `1bdb93530c95b7e3d682f3fb0fdefb2969759214` ; run `48479980776` ; artefact `16370501522`. Le ZIP `series02-04-1bdb9353.zip` est contrôlé : 26 679 452 octets, SHA-256 `0adc71de7fcee063b7ba2ecdb0f97367deda4f5ff288506804f0b7a4698c85bd`.

Le rejeu depuis L1 termine HPDL en 54 actions / 6 niveaux et MIND en 93 actions / 6 niveaux. TypeScript, tests ciblés et rejeu passent ; traces, effets, préfixes de niveaux et budgets sont identiques à F. Ces résultats mécaniques ne valent pas admission des phrases.

| Jeu | Actions effectivement relues dans l’ordre | Why blanc / orange | Check blanc / orange | Observed blanc / orange | Note /5 sur cette portée |
| --- | --- | ---: | ---: | ---: | ---: |
| HPDL | A1–3, A24–34, A51–54 : 18/54 | 11 / 7 | 14 / 4 | 0 / 18 | **3,6** |
| MIND | A1–8, A70–93 : 32/93 | 7 / 25 | 26 / 6 | 0 / 32 | **3,4** |

HPDL L1 et L5 sont complets ; la fin L6 est relue seulement à A51–54. MIND L1 et L6 sont complets. MIND A69 est consultée comme témoin de soumission, hors des 32 actions notées. Aucun jugement n’est étendu aux autres niveaux, à LS19, à main ou au site.

« Blanc » désigne ici un candidat validé par cette relecture éditoriale. Aucun registre commun, rendu, admission de l’interface ou site n’a été modifié. Les 150 champs sont jugés séparément dans `review-1bdb9353.json.gz`, avec leurs textes exacts, faits, références, empreintes et offsets de lignes natives.

Les notes F sur la même portée restent historiques : HPDL 1,6 et MIND 2,1. Pour cette revue, les cinq axes sont clarté / fidélité / enchaînement / traçabilité / couverture éditoriale des moments décisifs : HPDL **3 / 3,5 / 4 / 4,5 / 3** ; MIND **3,5 / 2,5 / 4 / 4,5 / 2,5**. La moyenne donne les notes ci-dessus. La dernière dimension mesure les liens encore laissés au lecteur, notamment les retours ; elle n’est ni un taux de présence mécanique ni le pourcentage de champs blancs.

## Identités et preuves consultées

Les trois champs hérités sont strictement identiques à F pour chacune des 50 actions. Les 50 Why et les 50 Check composés ont changé ; les 50 Observed composés sont strictement identiques à F. `identity-F.json` détaille les actions et `fieldHashes` donne chaque empreinte. Les jugements Observed sont donc conservés avec une preuve d’identité, après relecture de leur rôle dans les chaînes actuelles.

`source-identity.json` relève les blobs au SHA natif. Le helper HPDL est `98025017069e937785deb0924fa722c39da06d91`, son producteur `92ec80289417d69f76c18e169f69376b76ba6308`. Le helper MIND réellement relu est **`a358e0ff9013d0c3395e2c80d00512109214165e`**, son producteur `2fdd118668627f4d39d19a1906094f94d4b1b92d`. Le correctif de bornage préparé ensuite n’est pas celui de cette revue.

L’inspection des observations archivées vérifie les 15 transitions de champs HPDL, les 3 lancements, les 26 saisies MIND, les 6 soumissions et les 5 témoins durables réutilisés. Elle ne rejoue pas le moteur. Les résultats se trouvent dans `public-proof-verification.json` ; le script `verify-native-proofs.mjs` conserve les assertions. Le même module de mesure des récepteurs, blob `2963b39a87d2436981a42fa998e60f761fefdcce`, a été contrôlé contre le SHA natif.

Images effectivement examinées dans cet artefact :

- HPDL A26, A27, A29, A30, A32, A33, A52, A53, A54.
- MIND A1, A2, A4, A8, A72, A75, A76, A81, A82, A87, A88, A93 ; A69 comme témoin supplémentaire.

Les images portent leurs noms exacts dans le ZIP, par exemple `HPDL-L5-A32.png`, `MIND-L5-A69.png`, `MIND-L6-A75.png`. Le JSON de revue donne leurs empreintes. Les autres images disponibles ne sont pas comptées comme visuellement inspectées.

## HPDL — le pas immédiat et le réglage final sont enfin distincts

La lecture de L5 suit A24→25 pour la sortie du récepteur 1, A26→27 pour la capacité du récepteur 2, A28 pour son filtre, A29→30 pour le filtre du récepteur 4, A31 pour la capacité du récepteur 5, puis A32→33 pour la sortie du récepteur 6 avant le lancement A34. Le lecteur dispose maintenant de la cible, du pas attendu et du nombre de changements restant après le clic.

### Exemple blanc : L5 A26→27, capacité 1→2→3

Hérité Why A26 :

> The projected arrangement covers all 13 units. It needs receiver 2 to use capacity 3.

Composé A26, clauses décisives :

> The modeled arrangement requires 3 slots at the selected receiver at pixel (30, 14). Click should change the capacity of the selected receiver at pixel (30, 14) from 1 slot to 2 slots at pixel (30, 16). The planned setting requires 1 remaining change after Click.

La preuve avant l’action retient `receiver=1` (récepteur humain 2), `field=capacity`, `current=1`, `expected=2`, `desired=3`, `cycleDomain=[1,2,3,4]`, `increment=1`, `remainingAfter=1`, `point=[30,16]`. La mesure publique du retour donne 2 ; A27 prévoit et obtient 3. La séquence et les autres réglages restent identiques. Le coût 9 à A26 inclut le lancement final : il ne signifie pas neuf nouveaux réglages après ce clic.

Why et Check passent en blanc dans ce cas : la relation entre les deux clics n’est plus à deviner. Observed reste orange : « 106 pixels changed » perd la capacité du récepteur 2 et la préservation du reste que décrit l’héritage. Ces trois décisions sont indépendantes.

### Exemple toujours orange : L5 A32→33, cyan→rouge→gris clair

Hérité Why A32 :

> The projected arrangement covers all 13 units. It needs receiver 6 to use output color light gray.

Composé A32, clauses décisives :

> The modeled arrangement requires the light gray color from the selected receiver at pixel (54, 30). Click should change the color at pixel (59, 29) from the cyan color to the red color. The planned setting requires 1 remaining change after Click.

Faits : récepteur humain 6, `second_field`, point `(59,29)`, domaine `[9,8,14]`, courant cyan 9, attendu rouge 8, cible gris clair 14, un changement restant après ce clic. A33 a le même objectif mais `current=8`, `expected=desired=14`, reste 0. Les images confirment le petit champ du récepteur inférieur droit ; les mesures vérifient chaque valeur et préservent tous les autres réglages.

Le lien temporel est corrigé, mais **Why et Check restent orange** : « color » perd le rôle « output color » de l’héritage. Le `boardFocus` conserve le récepteur et ce rôle, ce qui aide à retrouver le champ ; cela ne suffit pas à rendre chaque phrase indépendamment supérieure. Le vocabulaire commun ne dispose pas encore du rôle de sortie. Ne pas contourner ce manque par une admission automatique du critère.

La même réserve concerne A24–25. Les lancements A3/A34/A54 restent orange en Why : le test du plan est traçable, mais la minimisation parmi un seul arrangement, la répétition du coût et les « changes » sans rôle de couleur alourdissent l’ancienne explication. Leurs Check passent en blanc : tous les éléments sont explicitement attendus, sans confondre prévision et victoire.

À L6, A52→53 montre le filtre du récepteur 8 : orange→gris clair→jaune au point `(25,45)`, cible jaune, reste 1 puis 0. À A54, le retour de victoire montre les 18 unités marquées et la bande pleine. « SIC completed level 6 » reste orange car il supprime cette preuve utile.

## MIND — l’entrée, le résultat futur et la preuve antérieure sont séparés

L1 commence par la tuile rouge au contour distinctif, puis découvre la ligne active en bas. A2 et A3 entrent le vert et le bleu, A4 soumet l’essai et montre les marques avant de vider la ligne. A5–7 construisent l’autre essai compatible, puis A8 est accepté. Le nouveau Check donne la couleur, le point de la case et les valeurs déjà entrées à préserver.

L6 est relu intégralement : A70–74 construisent le premier essai, A75 le soumet ; A76–80 construisent le deuxième, A81 le soumet ; A82–86 construisent le troisième, A87 le soumet ; A88–92 construisent le dernier, A93 est accepté. Les couleurs réutilisées à A80, A84, A86 et A90 ne sont pas des erreurs de progression : elles occupent des cases différentes.

### A70→72→75→76 : une borne de 155 n’est pas le retour de 104

Hérité Why A72 :

> 7776 answers fit the current feedback. This tile preserves the chosen trial, which leaves at most 155 possible answers if it is rejected, the smallest worst case among the trials compared.

Composé A72, clauses utiles :

> 7776 possible answers remain. The blue tile at pixel (16, 54) should fill the next slot at pixel (16, 46) to continue the selected trial. The prefix of the red tile at pixel (4, 46) and the green tile at pixel (10, 46) matches the selected trial. The model predicts at most 155 remaining answers if the positional feedback contradicts the complete trial after the submission.

Faits réellement retenus : `value=9`, `prefix=[8,14]`, `trial=[8,14,9,6,12]`, `candidates=7776`, `worstResidual=155`, palette `(16,54)`, case `(16,46)`. La mesure confirme le bleu ajouté à la troisième case et le préfixe conservé. Les deux autres couleurs restent à entrer à A73–74 ; le retour de A75 conduit seulement ensuite à 104 réponses compatibles, visibles dans les faits de A76.

A70 précise **52 compared trials**. Ce sont des candidats comparés par le calcul, pas 52 soumissions jouées. A70 reste blanc en Why ; son Check est également blanc. Observed reste orange car il omet notamment que la palette permet de choisir la même couleur de nouveau.

Une omission privée est détectée à A72 et 23 autres saisies : la dernière phrase composée dit « The selected trial minimizes the worst-case count of the answers. » Elle perd « among the trials compared » quand le nombre d’évaluations n’est pas conservé. **Le Why de ces 24 actions reste orange sur 1bdb9353**, même si les autres clauses corrigent les lieux et la condition. Le correctif minimal est livré séparément ; aucune note de son résultat futur n’est attribuée ici.

### A69→75 : la preuve durable dit ce qui a vraiment eu lieu

Hérité Why A75 :

> Every slot is filled and this command produced positional feedback for an earlier trial.

Composé Why A75 :

> All 5 tiles occupy all 5 slots. Space completed the earlier level with the earlier trial.

Le témoin est la soumission **A69 du niveau 5**, valeurs `[14,12,9,8,6]`, et non la dernière saisie A74. Il retient les deux références natives :

- Avant : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:5:revision:69:frame:bd54a00df2847bbc`.
- Après : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:70:frame:760eebff33bf89a7`.

Les deux références sont citées par le choix A75 malgré l’éviction de l’ancien cadre de la liste roulante. La séquence est visible avant A69 ; le retour passe effectivement au niveau 6. Le résultat retenu est `accepted`, pas `feedback`. Why passe en blanc parce qu’il précise la commande et corrige le type de témoin.

À A8, le témoin est le feedback réel de A4 ; à A81 celui de A75 ; à A87 celui de A81 ; à A93 celui de A87. Les cinq couples sont vérifiés dans `public-proof-verification.json`. Un témoin retiré ne change pas la commande mais interdit d’affirmer le passé ; les tests déjà intégrés couvrent cette contre-épreuve et la frontière de mémoire native JSON.

Le Check de soumission reste orange : « positional feedback » n’est pas plus concret que les marques positionnelles annoncées par l’héritage. Observed reste également orange : à A75 il perd les cinq marques et l’entrée vidée, à A93 il perd la séquence effectivement acceptée. Le passage en blanc de Why ne s’étend donc pas aux deux autres champs.

## Cas à rapprocher et tests proposés

Les sept cas sont détaillés et attribués dans le JSON ; la présence d’un helper dans un fichier agrégateur ne le rend pas commun.

- **Vocabulaire commun HPDL** : rôle « output color » et « color changes ». Reprendre A32/A33 avec couleurs et positions variées ; conserver la différence entre sortie et filtre, attendu et cible. Le code HPDL actuel reste stable.
- **Style HPDL** : la compression du coût et des coordonnées doit conserver cycle et lancement. Les choix de clauses privés peuvent encore être améliorés ; une règle générale de rendu exigerait aussi les cas des autres lots.
- **Bornage MIND privé** : préserver la portée des essais comparés sans fabriquer un compteur absent. Le correctif est préparé avec tests A70/A71/A76 et exige un nouveau rejeu MIND L1.
- **Première soumission MIND privée** : « unaddressed » reste technique à A4. Pour reformuler « only », garder la preuve du véritable ensemble de commandes admissibles ; ne pas confondre disponibilité et succès antérieur.
- **Check de soumission MIND privé** : comparer une version physique des marques sans annoncer à l’avance le motif effectivement retourné. L’acceptation et le rejet doivent rester possibles.
- **Observed commun HPDL** : conserver champ et récepteur changés ; à A54 séparer la fin officielle de la preuve des 18 unités et de la bande pleine. Une modification d’un autre récepteur avec le même nombre de pixels doit échouer.
- **Observed commun MIND** : conserver case, préfixe, réutilisation de palette, ligne de marques, entrée vidée et séquence acceptée selon les cas. Une troisième case correcte avec un préfixe altéré ne confirme pas A72.

## Actions exactes à ouvrir dans Playground

Ouvrir le parcours du SHA **1bdb9353**, puis :

- **HPDL L5 A24–34**, particulièrement **A26→27** (1→2→3) et **A32→33→34** (cyan→rouge→gris clair, puis lancement).
- **HPDL L6 A51–54**, particulièrement **A52→53** (orange→gris clair→jaune) et l’animation de **A54**.
- **MIND L1 A1–8**, particulièrement **A1→2** (ligne active découverte), **A4→5** (feedback puis nouvel essai), **A8** (acceptation).
- **MIND L5 A69**, comme preuve antérieure de Space, puis **L6 A70–76** ; comparer **A70** (52 comparaisons), **A72** (troisième saisie), **A75** (soumission) et **A76** (104 réponses après le retour).
- **MIND L6 A81→82, A87→88 et A93** pour les autres retours et l’acceptation finale.

## Reprise exacte

Sauvegarder cette revue historique, ses notes et sa matrice sur la branche du lot. Le correctif MIND `121dedae14362eb57ab82c54d4a89c858bceec70` doit être rejoué depuis L1 sur son SHA d’intégration avec CRAF. Relire les 24 Why concernés, puis vérifier l’identité des autres champs et des images avant de réutiliser leurs jugements. Ne pas rejouer HPDL pour ce changement MIND. La prochaine revue FOGW portera sur le reçu du gel `d2bb9230ca263f06a019e71bf52acae5dee4c097` dès sa disponibilité ; ses notes 745d9eb4 restent historiques.
