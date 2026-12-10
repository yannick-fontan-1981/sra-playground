# VC33 — revue finale des champs sur 8c8add9f

## Périmètre et résultat

Source native **`8c8add9f485006b1a4569ab78b6042096802424a`**, branche `codex/sic-clarity-lot-5`. La revue couvre **7 niveaux, 192 actions, 576 champs actifs et 192 candidats Observed**. Elle est cumulative : lecture chronologique du corpus 9b66471f, corrections familiales et deltas db100123, puis relecture des **109 Why modifiés** sur 8c8add9f. Les 467 autres champs actifs et les 192 textes de retour sont reconduits seulement après identité exacte avec db100123. Le [ledger complet](vc33-8c8add9f-field-review.json) conserve chaque trio hérité/composé, ses faits, ses preuves et son verdict indépendant.

| Champ | Admissible après revue | Orange | Limite |
| --- | ---: | ---: | --- |
| Why composé | 192 / 192 | 0 | Le motif est fondé sur la route déjà choisie |
| Check composé | 192 / 192 | 0 | Remplissage, marque et compartiment porteur restent distingués |
| Observed effectivement rendu | 0 / 192 | 192 / 192 | Le résultat familial n’est pas raccordé au renderer |
| Candidat Observed familial | 192 / 192 | 0 | **54 immédiats, 138 différés** ; aucune admission dans le viewer |

L’admission signifie ici que le contenu composé conserve et clarifie le détail utile de l’hérité. Elle ne promet pas une prose parfaite : la répétition des coordonnées et la forme commune **“1 of 1 marks”** restent des limites de clarté consignées pour l’intégration. Aucun score ni candidat n’est attribué par anticipation à l’affichage.

## Rejeu et identité du parcours

[Run 48494141710](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48494141710), job `148972083739` : typage global et **31/31 tests**, dont **11 tests VC33**, puis rejeu depuis L1. Les préfixes du reçu sont **5, 9, 23, 21, 65, 20, 49 actions**. Les neuf contrôles F sont vrais, sans raison absente, choix invalide ou preuve future/étrangère/non traçable. Référence F : `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`.

- Artefact final : `16377020557`, `16119776` octets ; SHA256 `4fedd78cd9066913f5fcf175ce9c64c0f69ddc43fa4cf38782f1e6799f5ee4a7`.
- Empreinte source : `03ee7785433e1cba570f64c8e05a2eeb2caeeaefc4549c870a590a82eea1900d`.
- Trace VC33 : `e12ebb632fd8ac8edf61338c721aa5cf37f52f4b9fdbbf0cd4ec7f82d90518e9`.
- Comparaison db100 → 8c8 : **384 ancres brutes vérifiées**, zéro différence de commande, de matrices publiques, de palette, de pixels de preuve ou de métadonnées de cadrage.
- Les **192 crops** sont retrouvés dans les matrices publiques, aucun manquant. Les deux planches finales ont été vues : `vc33-followup-part1.png` (SHA256 `6ff3d7e38a5619545099419b5540544b75201b9b3561df5c36b2906fecef450d`) et `vc33-followup-part2.png` (SHA256 `dd90c2c11f2a798b3932b214d31ef0429b62aa14498c1fa461c57d9e7c3aa00d`).

La correction des cadrages avait déjà été rejouée sur db100 : 185 crops élargis par rapport à 9b, sans changement du parcours. Le dernier gel conserve ces preuves. **Aucune exécution locale n’est revendiquée.**

Le dernier delta ajoute seulement `finalTargets` aux 102 faits de choix concernés et à 102 retours (32 immédiats, 70 différés). Les autres faits mesurés, les références et le temps de publication restent identiques. Ces cibles finales sont copiées depuis la fin de la route déjà choisie ; aucune nouvelle optimisation ne justifie a posteriori le geste.

## Les liens remis à la disposition du lecteur

### L2–L3 : remplir un intermédiaire pour le prélèvement déjà choisi

L’hérité de A9 annonce seulement une route restante de six mouvements. Le composé nomme maintenant le transfert courant, le compartiment intermédiaire, le prochain prélèvement retenu et son effet sur la bande cible. À A13, le lecteur voit que ce prochain effet fait passer la bande finale de 24 à 28 pixels remplis, valeur requise.

À A26/A30/A34, le remplissage temporaire d’une bande déjà à sa hauteur de référence n’est plus présenté comme une préservation d’alignement. Le transfert suivant déjà choisi explique son retour de 20 à 18 ; le donateur continue en parallèle vers sa propre valeur de référence. Les quantités restent celles du plan, avant l’action.

Preuves : `choiceFacts.before`, `projected`, `followingUse`, `targets`. Les Check gardent l’effet immédiat attendu ; les retours mesurent la bande et la marque qui suit son remplissage.

### L4 A38–A48 : préparer un passage puis l’utiliser

Les seuils intermédiaires sont désormais nommés comme des **conditions du passage**. À A38, les compartiments (6,32) et (21,32) doivent chacun atteindre 9 pixels remplis pour le passage (14,49). Les mouvements de remplissage ne sont pas confondus avec le clic de passage qui change le compartiment porteur de la marque.

Le conditionnel est orienté dans le bon sens :

> The dark gray mark should move from the compartment at pixel (6, 32) to the compartment at pixel (21, 32) when SIC uses the passage at pixel (14, 49).

La phrase annonce l’effet attendu du passage ; elle ne transforme pas cet effet prévu en condition prouvée permettant le clic.

### A46 : le sacrifice apparent sert le prochain transfert

L’hérité conservait un détail indispensable :

> This puts fill in compartment 4, where the route draws from it on the next move. That later transfer takes compartment 3 from 15 to 18 pixels of fill, reaching the 18 the passage needs. The route has 12 more moves after this transfer.

Le premier composé perdait l’effet du prélèvement suivant. Le dernier reçu le rétablit explicitement :

> The later transfer should change the filled length of the compartment at pixel (36, 32) from 15 pixels to 18 pixels.

Le transfert courant fait passer le compartiment (50,32) de 0 à 3, en prenant 3 au compartiment (61,32), qui passe de 18 à 15. Le prélèvement suivant déjà choisi alimente ensuite (36,32) de 15 à 18, seuil requis pour le passage (29,40). Le lecteur n’a plus à déduire pourquoi SIC remplit maintenant cet intermédiaire.

Le Check vérifie le transfert courant, la relation entre marque et remplissage et le maintien de la marque dans (21,32). Le candidat Observed mesure 0→3 et 18→15 ; il ne prétend pas que le passage ultérieur a déjà eu lieu.

Preuves : `choiceFacts.followingUse`, `targets`, `passageGoal`, `returnedFacts.before/after.quantities`, `before/after.markers`. `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:4:revision:46:frame:7f61a54c477f152e` → `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:4:revision:47:frame:fc9d5faf2b9a3d07`. Audit `lot5-artifacts/series-final-followup.jsonl.audit.jsonl`, offset `13102519`, `366977` octets, SHA256 `676bc81e1e367b783410ac5c7ca34b0361f2db096c919c6a9fb117abc03f29cd`.

### L5 A98–A105 : un refus limité, puis une autre route

A98 ne change ni les longueurs remplies ni les positions de marques. Le candidat dit :

> The filled lengths stayed unchanged. Both marks stayed in the same positions. The return did not support the prediction so SIC must verify the route.

Les Why A99 et A101 citent le retour refusé. La correction finale dit exactement :

> The search excludes the refused transfer in the earlier arrangement.

Elle ne déclare pas tout l’arrangement impossible. A99 peut donc effectuer un autre transfert dans cette même configuration ; A101 peut revenir sur ce changement après un nouvel essai refusé. Les limites d’entrée conditionnées par la marque, retenues ensuite par la recherche, conservent leurs deux retours d’origine.

Le résultat A99 est **différé et publié à A100** ; A101 est publié à **A104**. Ce retard de publication n’est pas effacé du ledger. Les faits de retour ne deviennent jamais des preuves disponibles au choix de A99/A101.

Preuves A99 : `choiceFacts.recentRefusal`, `followingUse` et localisateur du retour différé. `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:5:revision:99:frame:f025d416b2da1f7b` → `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:5:revision:100:frame:35a294e94b178a0e`. Audit `lot5-artifacts/series-final-followup.jsonl.audit.jsonl`, offset `37645763`, `387450` octets, SHA256 `16866dede21504943a665d2546606311494747c05325ef34eac3166368c313a7`, pointeur `/acquiredState/trace/125/facts`.

### L7 A178 : deux progrès vers les cibles finales, avec un seuil temporaire distinct

L’hérité décrit le mouvement central comme un écart temporaire au seuil 30 du passage. Le dernier Why conserve ce seuil mais expose aussi les **deux cibles finales réellement retenues** :

> The final alignment requires 10 filled pixels in the compartment at pixel (32, 32). The final alignment requires 18 filled pixels in the compartment at pixel (49, 19).

Le mouvement prévu est 28→26 au centre et 8→10 en haut à droite. Ces changements sont donc lisibles par rapport à leurs cibles finales respectives 10 et 18, tandis que la condition temporaire 30 du passage (23,43) reste visible. Il n’y a aucune confusion entre la cible d’alignement final et la préparation d’une autre circulation de marque.

Le Check conserve les compartiments porteurs attendus. Le retour mesuré donne les deux nouvelles positions de marques et est **publié à A180**, avec les mêmes beforeRef/afterRef que la paire de A178.

Preuves : `choiceFacts.finalTargets`, `targets`, `passageGoal`, `before/projected`, puis le retour différé. `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:7:revision:178:frame:956db27e9d294983` → `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:7:revision:179:frame:8108dcd682602ed3`. Audit `lot5-artifacts/series-final-followup.jsonl.audit.jsonl`, offset `75657528`, `476437` octets, SHA256 `c59b215f0f2dfc44df968d39a0329b7b91efb38a76d1ba75b4c74470ba70ed7b`, pointeur `/acquiredState/trace/124/facts`.

## Lecture des preuves et chronologie des retours

Les planches finales montrent les quantités, les marques et les références en plus du contrôle cliqué. Les repères critiques sont A26, A38, A40, A46, A98–101, A105, A114, A178 et A192. A40/A114 illustrent le clic de passage ; A46 illustre un transfert sans déplacement vers un autre compartiment ; A98 montre l’absence d’effet ; A178 distingue les deux changements de remplissage.

Le ledger porte séparément :

- les faits disponibles au choix, leurs références citées et le Why ;
- l’Observed actif, toujours générique dans ce gel ;
- le candidat immédiat, lorsqu’un retour est présent directement ;
- le candidat différé, avec `publishedAtAction`, le pointeur exact dans `acquiredState.trace`, son offset, son nombre d’octets et le SHA256 de l’événement d’audit.

Les liens **A99→A100, A101→A104 et A178→A180** doivent rester explicites dans le futur rendu. Il ne faut pas concaténer les alternatives `observedCandidates` comme si le panel les affichait toutes.

Une contrelecture indépendante est archivée dans [vc33-8c8add9f-counter-review.md](vc33-8c8add9f-counter-review.md) et son JSON : six actions / 18 champs, images vues, comparaison des 192 paires, verdict favorable. Elle ne crée aucune note globale supplémentaire.

## Note sur 5, limitée au périmètre relu

| Axe de la rubrique | Texte actif | Hypothèse avec les candidats typés |
| --- | ---: | ---: |
| Clarté du vocabulaire et de la grammaire | 3,5 | 3,5 |
| Fidélité aux faits du choix et à l’incertitude | 4 | 4,5 |
| Logique des enchaînements | 3 | 4 |
| Utilité des preuves | 4 | 4,5 |
| Présence dynamique aux moments décisifs | 5 | 5 |
| **Moyenne arrondie** | **3,9 / 5** | **4,3 / 5** |

Le cinquième axe vient de `selectDecisiveMoments` existant : **45/45**, **33 variantes**. Cette présence ne vaut pas admission. Les quatre autres axes résultent de la lecture du contenu, des liens et des preuves. Les phrases longues et la répétition des coordonnées limitent la clarté ; le raccordement des retours reste absent du texte actif.

## Remise commune et prochaine action exacte

Aucun producteur commun ni renderer n’est modifié par cette correction. À l’intégration commune, raccorder les lecteurs typés tout en gardant les localisateurs immédiats/différés et les ordinaux de preuve.

Le cas grammatical **“1 of 1 marks”** apparaît à A5/A6/A9/A11/A13/A14, A44–47, A49/A51/A53/A55/A57/A58, A125–127 et A143. Test proposé : une seule marque doit prendre une forme singulière sans perdre sa quantité, sa position et sa référence ; deux marques doivent conserver leurs identités et le sens de `both`. Ne pas appliquer une réécriture globale qui fusionnerait des marques différentes.

Prochaine action : ouvrir les repères ci-dessous au rapprochement des cinq lots, comparer le rendu commun proposé à ces phrases exactes et à leurs preuves, puis qualifier le viewer champ par champ. Les candidats restent non affichés jusque-là.

## Actions exactes à ouvrir dans Playground

Choisir **VC33 / reçu source 8c8add9f**, puis comparer l’hérité et le composé sur la même action.

| Niveau | Actions globales | Gestes du niveau | Question à examiner |
| --- | --- | --- | --- |
| L2 | A9 / A11 / A13 | 4 / 6 / 8 | Pourquoi remplir l’intermédiaire maintenant ? |
| L3 | A26 / A30 / A34 | 12 / 16 / 20 | Donateur vers sa cible, détour temporaire puis restauration |
| L4 | A38–A48 | 1–11 | Seuil de passage, clic de passage, transfert intermédiaire A46 |
| L5 | A98–A105 | 40–47 | Refus, transfert alternatif, restauration, limite retenue |
| L5 | A114 | 56 | Passage effectivement utilisé |
| L7 | A178–A180 | 35–37 | Cibles finales 10/18, seuil temporaire 30, retour publié plus tard |
| L7 | A192 | 49 | Dernier transfert et fin officielle |
