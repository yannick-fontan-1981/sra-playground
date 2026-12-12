# Ce que le plateau permet d’affirmer après la commande

Ces propositions concernent le champ Observed. Le registre de la campagne tranche les admissions par phrase. Chaque comparaison porte sur le même geste, la même révision de départ et le retour qui la suit. [Point de départ pour les trois jeux de positions](../campaign-2/physical.md) · [Tests du lecteur](common-integration/physical.test.mjs).

Les [979 comparaisons des trois jeux de positions](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48634502982/artifacts/16451580747) se lisent aussi dans les [lignes SIC_LOT2_REVIEW](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48634502982/job/149467599811). Cette première exécution sur `01422dd5` a produit les retours natifs. La comparaison automatisée aux anciennes archives et un test d’indicateur y ont échoué. Les avis ci-dessous portent sur la lecture des retours.

| Jeu | Propositions physiques relues sur cette exécution | Dont déjà retenues à la campagne 2 | Décision |
|---|---:|---:|---|
| RE86 | 147 | 22 | Retenir A409–481 et A483–556. |
| AR25 | 131 | 2 | Retenir A91–105, 108–117, 119–138, 149–150, 152–158, 163, 166–167, 170, 172–189, 192, 195, 198–207, 209–238, 242–254. |
| SNAR | 101 | 8 | En retenir 96 sur cette version. Cinq passages demandent une seconde vérification des patrouilles. Relire séparément les nouvelles mesures de terrain. |

## RE86 · La forme est correcte quand la couleur dément le plan

[Revue des changements](../re86-delta-d693e563-3c2eb27f.md) · [Niveau 8 et preuves par commande](../re86-delta-3c2eb27f-L8.json).

- **A411–412.** Le contour orange s’élargit de 16 à 19 puis 22 pixels, sa hauteur passe de 10 à 7 puis 4. L’objectif de couverture des quatre marques reste à atteindre. Les dimensions, le centre et l’immobilité de l’autre contour font partie de la vérification.
- **A419.** L’hérité énumérait plusieurs causes possibles avant de préciser que le contour correspondait à la prévision. Le compte de 73 pixels ne permettait pas de les départager. La nouvelle lecture donne le déplacement du centre de (42, 36) à (42, 33) et conserve explicitement **22 × 4**. Le contour est vert aux 48 points de son bord, notamment en (32, 31). La prédiction de cyan est contredite. Le lecteur arrête ici le récit du plan interrompu. La révision de ce plan appartient à la décision suivante.
- **A420.** L’échantillon en (32, 31) passe cette fois du vert au cyan, avec le centre en (42, 30). La couleur obtenue à A420 ne justifie jamais le choix d’A419.
- **Translations vers un placement.** Le sens de la commande, la distance, les deux centres publics et la pose de l’autre contour doivent concorder. À A481, le centre atteint (15, 51) et les quatre marques assignées sont sur le bord magenta. Cette concordance autorise la mention de couverture. Un seul pixel divergent dans le test synthétique retire la proposition.

## AR25 · La cible masquée change le total

[État initial et comparaisons](../ar25-delta-127b6c07-98fad8da.md) · [Détail des actions](../ar25-delta-127b6c07-98fad8da.json).

- **A209.** Avant Down, le modèle connaît 58 cases marquées. Le déplacement de la ligne horizontale de (2, 17) à (2, 20) en découvre deux. Le compte du retour est de 0 sur 60. Remplacer le total anticipé du Check par 60 rendrait cette découverte impossible à comprendre.
- **A224–226.** Distinguer le dernier déplacement de la ligne verticale, la sélection par Space puis le premier mouvement de la pièce effectivement sélectionnée. À A225, Space transfère la marque à la pièce en (41, 41) alors que la cible était en (23, 23). A226 déplace la pièce en (41, 41) jusqu’en (38, 41). La sélection à elle seule ne prouve aucun déplacement.
- **A252.** L’hérité donnait une position prédite sans la localiser. La couverture passe de 36 à 40 cases sur 60. La lecture recalcule les masques réfléchis et la couverture. Une ancre étrangère, même à un pas plausible du bon point, annule la proposition.

## SNAR · Révéler, attendre, avancer

[Revue chronologique](../snar-review-8216c070.md) · [Preuves des 163 décisions](../snar-field-review-65c45cd3.json).

- **A1 et A7.** L’hérité conservait utilement 25 puis 21 cases révélées et les réserves de 1 puis 0 impulsion. Le lecteur rapproche la différence de mémoire du terrain des pixels du retour. Le nombre d’incertitudes sur le prochain tronçon ne mesure pas le nombre de cases révélées. La position de la pièce reste localisée pendant l’impulsion.
- **A103–106.** L’entrée vers le haut échoue, la pièce reste ligne 8, colonne 6. À A104, la case supérieure est encore occupée et c’est le passage latéral en ligne 8, colonne 7 qui s’ouvre. La réserve descend de 3 à 2. Les deux Right atteignent successivement les colonnes 7 et 8. Seule la position courante est annoncée à chaque étape.
- **A114–115.** Un obstacle libère le passage inférieur. La réserve est déjà vide. La proposition distingue ce départ de l’ouverture d’une porte. Voir une pièce immobile ne suffit pas à conclure à un mur.
- **A121–126.** L’absence de la couleur principale au coin d’une case ne suffit pas à la déclarer vide. Les silhouettes de patrouille sont une deuxième source d’occupation. Écarter les phrases « No obstacle occupied the crossing » de la première lecture à A121, A122, A124, A125 et A126. Il faut comparer les deux silhouettes aux deux instants pour annoncer le départ de l’obstacle.
- **A158–159.** Le point d’arrivée de Left est le départ du geste suivant. La preuve intermédiaire ne suppose aucun succès d’Up. La lecture reprend le masque mesuré par la navigation ou son point central unique sur les grilles simples. Une seconde pièce compatible, une perte de preuve, une nouvelle porte refermée ou une position incohérente interrompent la composition.

## LOGI · Distinguer la commande et l’indicateur

[Comparaisons initiales](../logi-field-review-a988df13.json) · [Lecture des 30 retours](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48634502982/job/149467599772) · [Tests](common-integration/display.test.mjs).

- **A1–7.** A1 localise les deux indicateurs qui changent. A3 distingue deux indicateurs gris, A5 et A6 distinguent le gris et le jaune qui persistent. Les coordonnées désignent le même centre que le Check. Le rectangle interne [8, 4, 12, 6] a pour centre public (11, 6). La position (9, 5) de l’hérité en désignait le coin.
- **A8–16.** Le réglage peut être atteint tandis que l’indicateur final reste gris. A14 restitue les trois entrées en (8, 33), (23, 33) et (54, 33), dont la dernière restait anonyme dans l’hérité.
- **A17–21.** A18 garde les trois couleurs terminales. A19 voit l’indicateur gauche passer du gris au jaune et celui du milieu du jaune au gris. A20 inverse celui de gauche et active celui de droite. Les états terminaux sont relus séparément des signaux intermédiaires.
- **A22–30.** La couleur du réglage confirme ou infirme l’action locale. Seule l’activation finale témoigne de l’effet recherché. Les six fins de niveau A2, A4, A7, A16, A21 et A30 emploient l’image 2 de leur animation. Le plateau suivant sert seulement à authentifier le reçu.

## SK48 et CGWL · Distinguer ce qui se déplace de ce qui reste en place

[SK48](../sk48-actions-review-24cb2043.json) · [CGWL](../cgwl-proof-delta-b1b076.json) · [Premiers retours](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48634502982/job/149467599807) · [Tests](common-integration/transport.test.mjs).

- **SK48 A1–4.** Une mesure de déplacement précède la première réutilisation. Le mouvement du support et celui de sa pointe sont distingués. A12, trois pièces se déplacent ensemble de six pixels. La prévision est contredite et l’itinéraire s’arrête. Le nouveau plan se lit à A13.
- **SK48 A19, A58, A91.** L’image 3 confirme trois, quatre puis quatre pièces dans l’ordre de référence avant le changement de plateau. A161, A166, A170, A230 et A309 requièrent une marque modifiée sur chacun des deux supports et des pièces immobiles. À A261, huit pixels changés ne rendent pas compte des cubes maintenus dans les rails. Conserver la lecture héritée.
- **CGWL A65–106.** Le texte donne le trajet du centre du transporteur. Tout passager déplacé requiert une mesure distincte. Les coordonnées héritées indiquaient une ligne puis une colonne. Le rendu au pixel reprend la colonne puis la ligne. À A76 et A93, conserver les retours de réinitialisation et le caractère hypothétique de leur cause. A105 et A106 distinguent le dépôt de l’objet gris foncé et la prise de l’objet gris clair.
- **CGWL A147 et A155.** Préserver la distinction entre la région d’arrivée et la région initiale. Une paire dans le carré du transporteur demande deux positions visibles dans ce carré. La proximité n’établit pas la cause d’une réinitialisation. À A125 et A167, conserver la preuve de livraison obtenue sur l’animation tant qu’une composition indépendante ne restitue pas les trois récepteurs.

## Décisions après le second contrôle

* [SNAR sur 6766a502](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48638017193/artifacts/16453532025). Le second motif de patrouille est présent à A121–122 et A124–125 et part à A126. Les premières entrées et les cellules nouvellement révélées sont mesurées au retour du geste. Le registre retient 139 Observed supplémentaires et les huit précédents. A16, A40, A63, A99, A102, A110–111, A134, A136, A141–142, A144–146, A160 et A163 gardent l’hérité.
* [SK48 et CGWL sur 530ad61c](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48637482168/artifacts/16453675695). Les 161 avis SK48 et les 38 avis CGWL sont détaillés par action. Les [cinq réserves supplémentaires de CGWL](probes.md) portent sur le mot anglais « within » et le risque de confondre proximité et transport effectif.
* [Comparaison RE86 et AR25](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48637481206/artifacts/16452850519). Les deux journaux de positions proviennent de la source 01422dd5. On retrouve 147 retours RE86 dont 22 antérieurs, et 131 retours AR25 dont deux antérieurs.
