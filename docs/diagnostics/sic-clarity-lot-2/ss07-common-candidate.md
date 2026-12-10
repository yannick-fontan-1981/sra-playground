# SS07 — cas pour l’intégration commune, candidat isolé

## État et périmètre

Ces fichiers constituent un spécimen de composition et neuf tests causaux. Aucun producteur natif ne les importe. Le producteur partagé `sic_observed_actor_composition`, ses choix, son rendu, ses gardes, son `Observed` et les registres d’admission restent inchangés. Le candidat ne compte dans aucune note et ne blanchit aucun champ. La revue native des 549 actions appartient au dossier séparé établi après le dernier rejeu.

Sources relues avant préparation :

- base du lot : `966661d1a2537918c5bb9be20f980efafdabd2ef` ;
- `src/sic/observed-actor-composition.ts` : blob `fd148a4368518de197cc4380a25ae22fc7365e1d` ;
- `src/sic/choice-actor-rationales.ts` : blob `c1580ab2c6a15b6f40577347b0bff2f1c84d5c01` ;
- grammaire commune : blob `7a1e737e05ef60f88c4d56e7d05a99256c8df53e` ;
- notes F : blob `b355aabbe6bff73a47438f687642bf6497ed9216`, empreinte de l’échantillon SS07 `a3fbc1b58d76c084886b26f9a307f8eb5b9491b0729f12f6a5c46e0c16294c92` ;
- reçu F : source exacte `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`, arbre mesuré `27c8a9cb42c9cf3ce60cabf6d2b2a971bfa94d062b6e56ac9c84398cbdfb3f16`, `eventTrace` `c9ac62fdc3829723bf153fa08392a3c030db98d6ac09a32a0361dfeca6d34272`, 549 actions, huit niveaux depuis L1 ;
- faits capturés F A5, A221 et A416 relus dans l’extrait d’audit de l’agent chargé de la revue native.

Le test conserve les positions et les horizons des trois ancrages. Son préfixe de référence, sa palette et ses champs auxiliaires sont synthétiques : il ne remplace jamais le reçu natif.

## Le lien que le lecteur devait deviner

### A5 — L1, geste 5 : approcher le test de retrait

Le fait contact décrit un test de retrait à une position encore éloignée. La commande présente est `Up` : orange va de [4,7] à [4,6]. La commande suivante capturée est `Left`, de [4,6] à [3,6], qui atteint la position requise. L’objet est en [3,5]. Le plan contient trois commandes, index actuel zéro : deux restent après le geste courant. Rien n’autorise à demander dès A5 si l’objet a suivi le retrait.

Composé F exact, même action, avant correction :

> The selected orange piece can reach the object at row 6, column 4 with the measured direction. Check whether the object at row 6, column 4 follows the withdrawal of the selected orange piece. The planned contact requires the position of the selected orange piece at row 7, column 4. The selected plan ranks first among 3 eligible options with the retained priority.

Le `Check` composé F est absent. L’extrait hérité de cette action n’a pas été récupéré pendant la panne du disque ; sa comparaison littérale reste à faire dans le reçu natif.

Le candidat décrit successivement la position nécessaire au test, le déplacement actuel, le prochain `Left`, puis la question du retrait ultérieur. Son `Check` vise uniquement la position orange après `Up` et la comparaison de l’objet. Il ne transforme pas la question expérimentale en effet déjà attendu maintenant.

Extraits attendus par le test de composition :

> Up can move the orange piece from row 8, column 5 to row 7, column 5. Left is the next command. Left can reach row 7, column 4 from row 7, column 5.

> Check whether the orange piece moves from row 8, column 5 to row 7, column 5.

La phrase sur l’objet reste modale : il *may follow the later withdrawal*. Le candidat est refusé si le prochain déplacement ne relie pas l’arrivée actuelle à la position du test, ou si l’action est déjà terminale.

Référence de décision : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:1:revision:5:frame:54feff5f9890c77b`.

### A416 — L8, geste 1 : sélectionner avant le déplacement d’un objet

La commande actuelle sélectionne vert. Orange est en [7,2], vert en [3,3]. Le mouvement suivant est `Right`, vert [3,3] → [4,3]. Le sous-fait `relay.future` prévoit l’objet [2,3] → [3,3], avec `remaining:0`. Ce zéro est l’index du premier mouvement dans la ligne du relais : il ne signifie pas que le clic courant déplace déjà l’objet.

Composé F exact, même action, avant correction :

> The selected model requires the simultaneous occupancy of 2 matching destinations. The displacement of 1 movable object requires the contact of the selected green piece at row 4, column 4. The projected contact may prepare the clearance of the crossing. The next effect requires the control of the selected green piece. The selected plan ranks first among 4 eligible options with the retained priority.

Le `Check` composé F est absent. Ici aussi, le texte hérité exact sera comparé dans le reçu natif ; les phrases ci-dessus ne prétendent pas le remplacer.

Le candidat rend le calendrier explicite : sélection maintenant, `Right` ensuite, déplacement prédit de la pièce **et** de l’objet lors de cette commande suivante. Le `Check` actuel demande la marque de sélection sur vert et la stabilité des deux pièces sur leurs cases. Il ne demande pas encore l’arrivée de l’objet.

Extraits attendus par le test :

> Click can select the green piece at row 4, column 4. Right is the next command after this selection.

> The selected model predicts that the green piece moves from row 4, column 4 to row 4, column 5 and the movable object moves from row 4, column 3 to row 4, column 4.

Le candidat exige un unique objet au départ et à l’arrivée. Plusieurs différences d’ensembles ne prouvent pas l’appariement de chaque objet : ce cas reste refusé. Il exige aussi que le mouvement suivant concerne réellement la pièce sélectionnée, utilise la commande future capturée et parte de sa position visible.

Référence : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:8:revision:416:frame:b9bbe69e462eea0c`.

### A221 — L5, geste 7 : une réflexion dont les repères manquent

Hérité :

> From row 6, column 15, the reflection around the diagonal piece at row 6, column 14 projects the green piece to row 7, column 14.

Le `Check` hérité demande aussi la fermeture du passage row 8, column 6. Le composé F répète l’arrivée et les deux destinations globales, puis réduit le `Check` à « Reach row 7, column 14 ». Son `Observed` indique 16 pixels modifiés et une prédiction soutenue, sans raconter vert [14,5] → [13,6] ni orange immobile [4,10].

Les faits réellement capturés dans `reflection` sont : arrivée [13,6], contour visible, `ACTION5` et précédent mesuré. Ils ne contiennent ni le miroir [13,5], ni l’état avant/après du passage [5,7]. Le candidat partiel peut préciser la pièce, son départ, son arrivée et le précédent de `Space`. Il conserve explicitement deux blocages :

- `reflection_origin_geometry_not_captured` ;
- `passage_transition_not_captured`.

Aucune copie du texte hérité ne répare ce manque de preuve. Fournir un miroir dans un test synthétique lève seulement le premier blocage ; cela ne produit jamais une fermeture de passage.

Décision : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:5:revision:221:frame:1bceb9b895c8762a`.

Précédent du transfert : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:1:revision:41:frame:6cccf617ccf240da`.

## Intégration commune proposée

Le producteur commun possède, au moment du choix, le `linked` relay step, son avant/après, son champ de relais et la scène. Une intégration devra capturer le miroir réellement utilisé et la transition du passage réellement prévue, avec les références correspondantes, avant d’émettre une phrase. Le couple de faits doit rester distinct : repère de réflexion d’un côté, conséquence sur le passage de l’autre.

Le test commun doit rejouer SS06, SS07, SS08 et SS09 depuis L1, comparer les commandes/préfixes et relire les trois champs séparément. Cas minimaux : action préparatoire non terminale, sélection suivie d’un contact, contact immédiat sans sélection, réflexion avec ou sans miroir capturé, passage dont l’état change ou ne change pas, deux différences d’objets sans appariement, référence future refusée, référence de transfert non conservée refusée.

L’`Observed` commun exige un autre travail : reprendre les déplacements physiques observés, puis vérifier la présence des deux destinations dans **un même frame gagnant**. Ce candidat n’écrit aucun `Observed` et ne traite pas le compteur de pixels ou la réussite officielle comme preuve de cette géométrie.

Les critères du spécimen commencent par `actors_candidate.` et ne figurent dans aucun registre d’admission. Pour une intégration, il faut encore relier ces clauses à la justification de la sélection du plan, préserver tout détail utile du texte hérité et faire la revue native au même geste. Un test de grammaire réussi ne constitue pas une admission.

## Validation et reprise

Neuf tests ciblés sont préparés dans `tests/sic-actor-composition-clarity-candidate.test.ts`. Leur exécution Node et le typecheck restent à réaliser en CI : le runtime local est passé hors ligne pendant la préparation. Aucune exécution locale réussie n’est revendiquée.

Commande exacte :

```sh
node --test tests/sic-actor-composition-clarity-candidate.test.ts
```

Prochaine action exacte : ajouter ce fichier au contrôle CI du lot, conserver ses résultats dans les artefacts, puis rapprocher les cas avec la revue native SS07 de la dernière série. Dans Playground : ouvrir SS07 L1 geste 5, L5 geste 7 (action globale 221), L8 geste 1 (416) et L8 geste 134 (549). Le candidat est hors du parcours natif ; seules les phrases réellement affichées après le rejeu doivent recevoir une note.
