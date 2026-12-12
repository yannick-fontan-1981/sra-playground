# RSWP · Du choix d’une commande à son effet

Relecture du niveau 6, A61–80 puis A107–110. Les 14 décisions ajoutées sont A69–80 et A107–108. La comparaison locale part de `reader-RSWP,REWI,UPST,CATR-1` du [rejeu 48645959230](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48645959230), sur `79486372`. Le texte hérité, l’ancien composé et l’affichage archivé viennent de `side-by-side.json`. La nouvelle grammaire a été vérifiée sur les 24 choix et leurs retours. Le registre de campagne fait foi pour les admissions après validation native et Chromium.

## Dans l’ordre du joueur

- **A61–66.** Les trois sélections de matériau alternent avec deux réglages de conversion et le choix du récepteur. Dans Observed, l’hérité nommait l’opération mais parlait de « planned setting ». L’ancien composé comptait les pièces sans dire ce que préparait le réglage. Les deux renseignements coexistent désormais. À A62, le panneau 1 sélectionne l’opération en (46, 18). La salle cyan garde ses deux pièces violettes et son orange. Le passage d’une violette à une orange dépend du tour lancé par Space. Même distinction en A64 pour la salle jaune. En A66, la commande (46, 49) et le récepteur prêt en (29, 50) sont deux repères distincts.
- **A67.** Le contrôle hérité indiquait « ready » ou « cooling ». Le candidat précédent liait les matières et l’état du récepteur par plusieurs « and ». Le nouveau contrôle sépare le contenu du motif à comparer. Le retour confirme une violette et deux oranges en cyan, une orange et deux brunes en jaune, une orange et une brune en magenta. Seul le motif du récepteur magenta a changé par rapport au motif initial. Les deux conversions et la consommation sont cohérentes avec cet état.
- **A68–75.** Le panneau 1 réserve l’orange puis désigne la salle jaune. Les panneaux 2 et 3 visent tous deux la salle cyan. Le lecteur distingue le symbole de transfert en (46, 41) du choix de la destination en (51, 41). Les clics conservent les stocks. Après Space, le cyan contient quatre pièces, dont les deux brunes reçues. Le Why hérité donne encore une précision décisive sur la place disponible.
- **A76–80.** Un seul tour prépare la conversion en jaune, la consommation en cyan et le retour de l’orange vers le jaune. A77 localise le récepteur en (29, 17), loin du bouton (46, 31). A79 donne la destination en (56, 59). A80 confirme quatre pièces dans la salle jaune et le changement du motif en cyan.
- **A107–110.** Les trois clics choisissent les récepteurs des salles magenta, cyan puis jaune. Une pièce brune reste dans chacune avant Space. En A109, (46, 49) sélectionne le récepteur de la salle jaune en (29, 32), alors que le même bouton en A66 visait le magenta. La consommation des dernières pièces n’est attestée qu’en A110, salles vides dès l’image 2. Les trois récepteurs clignotent aux images 18 et 20, puis restent sombres de 21 à 28.

## Preuves et décisions proposées

`observedWorkshop` exige le contour sélectionné et l’état prévu. `observedServiceOrView` contrôle les références consécutives, la commande, le point cliqué, les quantités, l’affectation des panneaux et l’état des récepteurs. Il ne rattache au réglage que l’opération conditionnelle du panneau capturée avant le clic. La preuve du geste vient de `receipt.nativeCheck.observationFacts`, avec le même `beforeRef` que le choix. Le retour du geste précédent dans `decision.outcome` ne convient pas.

| Actions | Why | Check | Observed |
| --- | --- | --- | --- |
| 61, 63, 65, 68, 110 | Conservé | Conservé | Conservé |
| 62, 64, 66, 109 | Conservé | Conservé | Opération préparée et stock mesuré |
| 67 | Reconduire à texte identique | Rendre le motif attendu visible | Reconduire avec inventaire et motif séparés |
| 69, 71–74, 79 | Garder la place disponible en orange | Symbole ou destination et stock invariant | Panneau, trajet et pièces présentes |
| 70, 78 | Matériau, décompte et trajet | Sélection localisée | Inventaire avant le tour |
| 75, 80 | Garder les capacités en orange | Motifs prévus | Mesures par salle et par récepteur |
| 76, 77, 107, 108 | Commande et opération réservée | Sélection localisée | Opération conditionnelle et stock présent |

Soit 6 Why, 15 Check et 18 Observed candidats au remplacement, plus deux reconductions en A67. Sept tests locaux passent dans les fichiers `sic-workshop-*-clarity.test.ts`, dont trois nouveaux tests. Le contrôle rejette notamment la clause d’un autre panneau, le mauvais clic et un retour qui aurait déjà consommé le stock.

La note proposée après validation est **3,9/5** contre 3,7. La lecture couvre 24 gestes sur 110 dans un seul niveau. Vérifier ensuite A81–106 et les niveaux antérieurs. Il reste à rattacher aux décisions de transfert les places effectivement libres après les départs et les arrivées simultanés.
