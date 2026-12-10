# RE86 · Pourquoi quitter les bonnes dimensions ?

Le cadre orange a déjà la taille voulue. À **L8 A411 (5)**, Down l’élargit pourtant de 16 à 19 pixels. Le plan s’en sert pour aller chercher le magenta avec le bord gauche. Après la prise de couleur, il fait l’inverse et amincit le cadre pour traverser la bande des sources sans changer de couleur.

[Rejeu depuis L1 à la source `bd7359e1`](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48549146496) · [Comparaison par action, empreintes et positions dans les reçus](re86-delta-bd7359e1.json) · [Revue précédente](re86-review-6e0047b4.md)

Source `bd7359e19d5cfd8358f7f853a3975dffd5f0b03d`, job 149162320002, artefact 16406203233, empreinte contrôlée `sha256:ec62ca79ef4877c4b5b3549dfe566f1e5cb9504ac7c6290b4a04f7c74776bd38`. Typage et 299 tests réussis.

## Lire les choix dans l’ordre

Les numéros entre parenthèses comptent les commandes du niveau à partir de 1. Les pixels de l’anglais commencent à 1. Le reçu conserve les boîtes inclusives à partir de 0.

**L6 A266 (4), témoin.** Right transforme le cadre de 19 × 19 en 16 × 22. Les deux dimensions se rapprochent de la cible de 10 × 28. Le texte garde « The untested contact may change » et aucune justification de détour ne s’ajoute.

**L8 A410–412 (4–6), prise du magenta.** À A410 la forme atteint 16 × 10. L’hérité de A411 dit « This contact tests the shape change needed for the planned outline at board position (14, 50). That placement is projected to cover 4 markers. » Le composé antérieur ajoutait « The final placement requires a width of 16 pixels. » Ni l’un ni l’autre ne reliait les 19 pixels de ce geste à la couleur cherchée. Le nouveau Why ajoute « The selected route uses a temporary width of 22 pixels to touch the magenta source at pixel (10, 21). A later contact can restore the final dimensions. » A412 atteint cette largeur de 22. Dans le plan figé à A411, le contact est le 20ᵉ geste et le retour à 16 × 10 le 36ᵉ, commande courante comprise. Le pixel de contact est sur le bord de la source, en haut à gauche du plateau. Preuve `epoch:8:revision:411:frame:3feee920a6f0bfdb`.

**A419–420 (13–14) et A430 (24).** Au pixel (32, 31), le premier Up rend du vert alors que la projection indiquait du cyan. Le second part du vert effectivement reçu. Le bord gauche touche bien le magenta à A430. Ce constat ultérieur contrôle le parcours. La justification de A411 vient de la projection enregistrée avant Down et reste valable comme projection malgré la révision.

**A448–452 (42–46), conservation du magenta.** L’hérité de A448 répète « This contact tests the shape change needed for the planned outline » et l’ancien composé donne 16 → 13 pour une cible de 16. Le nouveau ajoute « The selected route uses a temporary width of 4 pixels to move the selected outline between the red source at pixel (42, 31) and the cyan source at pixel (53, 31). The selected outline can keep its magenta color. A later contact can restore the final dimensions. » La largeur descend à 13, 10, 7 puis 4 aux actions A448, A449, A451 et A452. A450 est inchangée. Regarder les six colonnes libres 45 à 50 sur la bande médiane. Suivre les bords aux pixels (46, 31) et (49, 31) entre A458 et A466. Le cadre reste magenta puis retrouve 16 × 10 à A473. Preuve `epoch:8:revision:448:frame:1930a3657ab5964b`.

**A494–496 (88–90), prise du jaune.** La largeur visée est 7. Le premier Up, encore non testé, ferait pourtant passer le cadre de 13 à 16. La phrase garde « The untested contact may change » et précise « The selected route uses a temporary width of 22 pixels to touch the yellow source at pixel (10, 10). A later contact can restore the final dimensions. » Le bord atteint la source jaune à A508. Preuve `epoch:8:revision:494:frame:81b2b6fa711fc1ce`.

**A533 (127), conservation du jaune.** La largeur passe de 7 à 4 alors que le but exige 7. La même ouverture de six pixels sert à conserver le jaune. Suivre A539–547, puis la restauration de 7 × 19 à A551 et la fin de niveau à A561. Preuve `epoch:8:revision:533:frame:ec787d2a19e1afde`.

## D’où vient le lien

`marker-stop-planning.ts` transmet à `temporaryShapePurpose` la scène avant le geste, la carte des sources et la suite choisie. Dans `facts.display.temporaryFit`, la prise de couleur conserve le contact prévu sur un bord et la source. La traversée conserve les deux sources, l’entrée, la sortie et la couleur du cadre suivie sur le trajet. Les deux cas exigent que le trajet retrouve les dimensions finales. Le texte décrit un usage du trajet retenu. Il ne revendique ni nécessité absolue ni comparaison avec un autre trajet.

## Verdict par champ

Comparaison chronologique des 561 actions entre `6e0047b4` et `bd7359e1`. Les 8 niveaux conservent 26, 47, 61, 52, 76, 46, 98 et 155 commandes et l’empreinte F `84051177248408ec33e9ec8107c0a602f3edc80c418aeed0548ea4849b080963`. Les grilles publiques avant et après, les animations (1048 images de retour), les preuves et les contrôles natifs sont identiques. Le contrôle des références tient compte du changement d’identifiant de session. Les extracteurs du dépôt à la source `170e1c18` ont vérifié le choix antérieur, les références et les empreintes du plateau sur les deux reçus. Seules les dix raisons ci-dessus et le fait associé changent. Les autres verdicts sont reportés par identité de contenu.

| Champ | Blanc proposé | Hérité orange | Motif |
| --- | ---: | ---: | --- |
| Why | 561 | 0 | Les dix détours relient la transformation immédiate à la couleur, au lieu de contact ou de passage puis au retour au gabarit final. |
| Check | 561 | 0 | Inchangé. À A411 il faut vérifier 19 × 7 au centre (43, 52), en orange, autres pièces stables. La largeur de 22 appartient au plan futur. |
| Observed | 0 | 561 | Inchangé. À A411 « The return supported the prediction after Down. » perd les dimensions 16 × 10 → 19 × 7, le centre et la stabilité. Les variantes de comptage des pixels perdent aussi ce détail. |

Ces verdicts restent des propositions. Pour le rendu commun, tester A411 en gardant le résultat physique du retour et A419 en opposant la couleur prévue à la couleur reçue. Vérifier séparément que le Check de A411 ne reprend jamais les 22 pixels futurs et que la sélection du résultat garde une seule variante. Aucun changement du registre d’admission.

## Planches relues

Les 23 paires sont identiques entre les deux reçus. B et R montrent les grilles publiques avant et au retour. P et Q sont les preuves retenues. À A411, le recadrage P/Q montre la transformation locale mais laisse la source magenta hors champ. Regarder B pour situer la source et R à A430 pour contrôler le contact.

- [A266-412](re86-bd7359e1-visuals/RE86-A266-412.png)
- [A419-448](re86-bd7359e1-visuals/RE86-A419-448.png)
- [A449-458](re86-bd7359e1-visuals/RE86-A449-458.png)
- [A466-495](re86-bd7359e1-visuals/RE86-A466-495.png)
- [A496-539](re86-bd7359e1-visuals/RE86-A496-539.png)
- [A547-561](re86-bd7359e1-visuals/RE86-A547-561.png)

## Note provisoire du seul jeu RE86

**4,4/5.** Clarté 4, les raisons restent longues. Fidélité 4,5, effets mesurés et non testés sont distingués. Continuité 4,5 au lieu de 4, car les deux détours se comprennent depuis le geste initial. Preuves 4, avec 23 paires relues et les limites de cadrage signalées, sans inspection du navigateur. Couverture mécanique 5, avec 62 variantes et 74/74 moments munis de candidats et de preuves. La publication et la décision d’affichage restent à l’intégration commune.
