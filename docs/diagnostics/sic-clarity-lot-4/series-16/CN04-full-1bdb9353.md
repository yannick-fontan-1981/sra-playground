# CN04 · Lecture intégrale avant la série 16

**3,2/5 sur 240 actions** de la [source 1bdb9353](https://github.com/yannick-fontan-1981/sra-playground/tree/1bdb93530c95b7e3d682f3fb0fdefb2969759214). [Reçu natif](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48479980776/artifacts/16370501522) · [Matrice de 720 champs](CN04-full-1bdb9353.json.gz) · [Portée antérieure de 68 actions](../series-02/CN04-native-review-1bdb9353.md) · [Barème](../../sic-choice-rationale-109/explainability-rubric.md)

Le parcours natif enregistré depuis le niveau 1 gagne les six niveaux sans récupération. Les traces, les effets, les préfixes et les budgets concordent avec F. Aucun nouveau rejeu pour établir cette référence. SHA-256 de l’archive `0adc71de7fcee063b7ba2ecdb0f97367deda4f5ff288506804f0b7a4698c85bd`.

Les 68 lignes déjà relues ont les mêmes faits, textes, empreintes et verdicts. Les 172 autres étendent la lecture aux six niveaux entiers. La lecture dans l’ordre par formulations et données individuelles vérifie 240 lignes du journal, 480 observations publiques, 239 raccords et 1 440 empreintes de textes ou absences. Les images avant et après de 52 actions, ainsi que les vues de départ et toutes les images des six validations ont été inspectées. Les contrôles géométriques sur les 141 translations complètent cette inspection.

| Champ | Blanc proposé | Orange conservé | Limite principale |
|---|---:|---:|---|
| Why | 46 | 194 | Le lecteur doit reconstituer le coin de la pièce. Le témoin des rotations éloignées demeure anonyme. |
| Check | 73 | 167 | La première comparaison manque de repères. Les translations mêlent cellule solide et origine géométrique. Les 18 contrôles communs sont absents. |
| Observed | 0 | 240 | La résolution dynamique efface le mouvement, la transformation, l’incertitude ou la preuve finale. |

Aucune admission dans le registre. Clarté 3, fidélité 3, enchaînement 2,5, utilité des preuves 3 et présence décisive 4,5. Les 32 formes de choix, les entrées et les fins donnent 36 moments complets sur 40. A29, A31, A62 et A94 sont les quatre moments sans Check parmi les 40. La note partielle antérieure avait un dénominateur de 24 moments.

## Actions à ouvrir dans Playground

Les repères L et C dans la matrice indiquent la ligne et la colonne depuis 1. Les faits bruts partent de 0. Les numéros A restent globaux.

| Niveau | Actions globales et locales | Lien à vérifier |
|---|---|---|
| L1 A1–18 | A1–8 et A18, mêmes numéros locaux | A1 cherche la pièce qui répond. A2 relie la mesure de A1 au test suivant. A5 prouve le quart de tour horaire. A6 et A7 demandent encore deux pressions puis une. A18 confirme deux paires. |
| L2 A19–61 | A28–32, A38–40, A52–56, A61, locales 10–14, 20–22, 34–38, 43 | La fin d’un trajet en A28 ne termine pas le niveau. A29–31 laissent le mouvement ambigu. A39 sélectionne la pièce en L. A53 sert de témoin à A54–55. A61 confirme six paires. |
| L3 A62–93 | A62–71, A77–84, A92–93, locales 1–10, 16–23, 31–32 | Après deux sélections, A78 éprouve Space. A80–82 approchent un chevauchement, A83–92 le testent, A93 retrouve une position séparée avec trois paires. |
| L4 A94–136 | A94–104, A116–121, A127–129 et A136, locales 1–11, 23–28, 34–36, 43 | A102–104 mesurent trois pièces. Le premier trajet en laisse d’autres à placer. A118 mesure le sens de rotation. A119 et A120 le réutilisent. A136 confirme quatre paires. |
| L5 A137–191 | A137–146, A150–155, A166–171 et A191, locales 1–10, 14–19, 30–35, 55 | Le contrôle blanc change de ligne. A153 fournit toujours la preuve utilisée pour la pièce sélectionnée en A167. A168–170 prévoient trois pressions, puis deux, puis une. A191 confirme sept paires. |
| L6 A192–240 | A196–203, A209–212 et A233–240, locales 5–12, 18–21, 42–49 | La cellule blanche d’A202 se déplace en A203. A212 prépare trois sites dépendant d’autres placements. Après A234 il reste six gestes. A240 confirme huit paires. |

## Défauts du producteur privé

**A1.** « Compare each piece’s position and orientation after the command. » devient « Compare the position of each piece and the orientation of each piece. » Les deux propriétés sont présentes. Aucune des deux pièces n’est localisée. Utiliser le modèle antérieur et les poses pour montrer une cellule distincte de chaque candidate. En l’absence d’un repère par pièce, conserver la comparaison ouverte.

**A39 et A40.** Le clic au pixel (40, 34) désigne bien la pièce en L par sa cellule solide ligne 11, colonne 13. L’origine de sa boîte, ligne 5, colonne 13, est vide. Le Why hérité « The moving piece's top-left corner needs to reach row 13, column 9 on the grid. » devient « The origin of the footprint of this piece needs to reach row 13, column 9. » Les minima de `portView` permettent de situer séparément la ligne supérieure et la colonne de gauche avec le vocabulaire existant. Le Check doit suivre le déplacement de leur intersection à cet instant.

**A80, A93 et A212.** En A80, la cellule solide est en (5, 4), le coin en (5, 3) et la destination immédiate du coin en (4, 3), en ordre ligne puis colonne. En A93 le repère « solid cell at row 4, column 16 » appartient aussi au connecteur de l’autre pièce. Avant le dernier geste, `placedPorts` atteste ce double emploi. Choisir une cellule solide sans autre propriétaire, indépendamment de l’appariement projeté. En A212 distinguer le repère (17, 11), le coin actuel (15, 10), le prochain coin (14, 10) et le but du trajet (12, 6).

## Reprise commune et contre-épreuves

1. **Témoin historique.** A7, A55, A120, A155 et A168–170 affichent « the earlier action ». Résoudre la référence du retour cité vers A5, A53, A118, A153 et encore A153 pour les trois dernières rotations. A167 sélectionne une autre pièce. Une sélection ne mesure aucun sens de rotation. Un retour plus récent, absent ou étranger ne doit pas fournir son numéro. Une référence présente dans `choice.evidence` et égale au retour du bon geste est indispensable.
2. **Essais intercalés.** Sur A29, A62–65, A94–97, A142–145 et A197–200, conserver les deux pièces, leur dernière réaction et l’ordre des directions dans `coupledChoiceRationale`. Sur A31, conserver dans `cavityAccessChoice` l’identification encore ouverte de la forme qui bouge et de son arrêt. En A29 et A30, un motif déplacé ne démontre ni correspondance unique ni commande de la forme. Tester une ambiguïté suivie d’une nouvelle calibration en A32.
3. **Résultat physique.** Une variation de pixels ne remplace pas la rotation A5, les marques révélées A39, la superposition mesurée A83 ou la transformation A202→203. Exiger une observation liée, l’objet suivi et la portée du verdict. A202 et A203 utilisent des emplacements différents malgré `revealedBySelection=true`.
4. **Arrivées.** Vérifier dans les deux premières images de chaque fin l’accord avec `expected`. Les combinaisons finales sont compatibles, chaque site a exactement deux connecteurs. La matrice rattache les totaux 2, 6, 3, 4, 7 et 8 aux poses retenues. « SIC completed level 6. » perd cette preuve en A240. Sans image concordante, garder seulement la validation officielle, sans inventer une présence stable.

**Prochaine action.** Isoler les repères propres à CN04, conserver le témoin de rotation historique et tester A1, A39, A80 et A93, y compris le cas sans cellule exclusive. Rejouer CN04 depuis le niveau 1, vérifier les six préfixes et relire les 720 champs.
