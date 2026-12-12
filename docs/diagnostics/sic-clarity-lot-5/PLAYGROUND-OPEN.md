# Lot 5 — actions à ouvrir dans Playground

## Ouverture et portée

Construire Playground à la source indiquée, démarrer **SIC depuis le niveau 1**, puis laisser le parcours atteindre les repères. Les acquis des niveaux précédents font partie du raisonnement. **L** est le niveau, **g** la commande dans ce niveau et **A** l'action globale du reçu. Les resets ont des événements séparés.

Le [rejeu 48553580133](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48553580133) de VALV et VOIS sur `a59347e0cfd97cff345e0896a72583728bb5d618` couvre 12 niveaux et 253 gestes. Les deux jeux ont passé les neuf contrôles face à F. Le typage et les 48 tests ciblés ont réussi. GLOB a ensuite été rejoué sur `cadbd207`. Les treize autres parcours propres conservent leurs sources respectives.

Lire séparément **Why**, **Check** et **Observed**, puis comparer à l'hérité de la même action. Le retour propre proposé dans le ledger reste distinct du retour actuellement composé par le rendu commun. Une candidature éditoriale n'active pas automatiquement le blanc. Les champs insuffisants conservent la formulation héritée en orange ; une absence de texte est comptée séparément.

## Lecture guidée

- **GLOB L1 g1–4 / A1–4**. Le premier essai atteint la cible trop tôt. En A3, conserver les deux premiers pas. Voir les images 4, 44 et 48 du retour d’A4. En **L2 g1–2 / A5–6**, quatre positions sont inchangées. En **L3 g1–4 / A7–10**, ne pas déduire une cinquième position en A8. Comparer les images 20 et 24 d’A10. [Ouvrir les preuves et les verdicts](glob-cadbd207-review.md).

- **VALV L1 g2–5 / A2–5**. Le deuxième clic compare les trois champs. Après le contrôle inverse, vérifier la première apparence, puis l’apparence initiale. À A4, le contrôle en (51,34) n’est identifié qu’après le retour. A5 teste s’il protège (51,24).
- **VALV L3 g6–8 / A24–26**. Regarder le vide dans le compartiment (13,34) et les trois récepteurs du haut. À A25 il reste 9 pixels vides et les trois récepteurs en ont encore 81 chacun. À A26 seulement, comparer les images 6 et 7. Chaque récepteur passe à 63 pixels vides. Comparer aussi L5 g12–13 / A41–42 et L6 g14–15 / A56–57, où le premier essai ne confirme rien.
- **VOIS L6 g54–60 / A179–185**, puis **g70–71 / A195–196**. En ligne 5, suivre les colonnes 10, 11 et 12. A180 mesure le violet en colonne 10. A181 sélectionne la pièce en 11. A182 dégage cette case et la pièce en 10 devient orange. A184 libère la colonne 10 pour la pièce de (11,5). A185 sélectionne cette dernière. Le texte mesuré d’A185 est publié à A196. L’arrivée en colonne 10 rétablit le voisinage attendu.

## Repères exacts

| Jeu et revue | Source native | Actions à ouvrir | Lien à vérifier |
|---|---|---|---|
| [**MOTO**](moto-b60b274e-field-review.json) | `b60b274e` | L1 g3 / A3 ; L2 g1 / A7 ; L2 g3 / A9 ; L3 g1 / A14 ; L4 g2 / A24 ; L6 g12–13 / A56–57 | Pièce sélectionnée, plots préservés, trajet du véhicule et dernier placement. |
| [**VALV**](valv-a59347e0-field-review.json) | `a59347e0` | L1 g1–10 / A1–10 · L2 g1 / A11 · L2 g3–4 / A13–14 · L2 g8 / A18 · L3 g1–3 / A19–21 · L3 g6–8 / A24–26 · L5 g4–6 / A33–35 · L5 g11–13 / A40–42 · L6 g1–9 / A43–51 · L6 g13–15 / A55–57 | Repérer les trois champs, puis celui à préserver. Comparer le seuil de libération aux gains réels dans les récepteurs. |
| [**GLOB**](glob-cadbd207-field-review.json) | `cadbd207` | L1 g1–4 / A1–4 · L2 g1–2 / A5–6 · L3 g1–4 / A7–10 · L4 g1–2 / A11–12 ; L6 g43–44 / A74–75 ; L6 g48 / A79 | Forme d'instruction distincte du surlignage ; origine choisie ; relecture commune A74–75 ; composition finale. |
| [**CASC**](casc-2d56-review.json) | `2d56bdb4` | L1 g1–3 / A1–3 ; L2 g1 / A7 ; L2 g11–12 / A17–18 ; L3 g13 / A33 ; L3 g18 / A38 ; L4 g1 / A43 ; L4 g13 / A55 ; L5 g1 / A63 ; L5 g5–6 / A67–68 ; L6 g9–10 / A82–83 ; L6 g22 / A95 | Prendre le contrôle de cette pièce pour dévoiler une connexion, combler un trou ou préparer une jonction ; vérifier la sélection obtenue. |
| [**DICO**](dico-review.md) | `4f9d2632` | L1 g1 / A1 ; L5 g2 / A29 ; L6 g37 / A71 | Relier l'ensemble visible retiré aux candidats éliminés ; séparer apparition de la fin et plein effet. |
| [**GMAP**](gmap-db100123-field-review.json) | `db100123` | L1 g3–5 / A3–5 ; L3 g1 / A13 ; L3 g9 / A21 ; L4 g4 / A33 ; L5 g4 / A42 ; L5 g6 / A44 ; L5 g9 / A47 ; L5 g11 / A49 ; L6 g4 / A56 ; L6 g6 / A58 ; L6 g13–15 / A65–67 ; L6 g17 / A69 | Acquis conservés et fragment de carte ajouté ; à A66, une connexion mesurée et neuf possibles, puis décision A67. |
| [**GRAV**](grav-599f4c67-field-review.json) | `599f4c67` | L3 g1–2 / A44–45 ; L4 g4 / A53 ; L5 g7 / A64 ; L5 g9 / A66 ; L5 g13 / A70 ; L6 g1–2 / A71–72 ; L6 g4–7 / A74–77 ; L6 g10 / A80 | La pièce jaune libère le couloir de la bleue ; garder les contacts acquis. Le retour A66 est publié à A70. |
| [**KATA**](kata-2d56bdb4-field-review.json) | `2d56bdb4` | L1 g2–3 / A2–3 ; L2 g7 / A15 ; L3 g1 / A20 ; L4 g9–10 / A45–46 ; L4 g32–33 / A68–69 ; L5 g6 / A75 ; L5 g11 / A80 ; L5 g34 / A103 ; L6 g3 / A106 ; L6 g41 / A144 | Bonne position de test, rotation attendue et reflet encore compatible ; incertitude conservée à A45–46 et A75. |
| [**LS20**](ls20-common-integration-cases.json) | `4f9d2632` | L1 g1 / A1 ; L1 g8 / A8 ; L7 g60 / A346 ; L7 g107 / A393 | Rotation acquise en L1 ; arrivée immédiate (9,35), station future (54,35), réserve 15→14 et recharge préparée. |
| [**ONDE**](onde-72ce3f1f-field-review.json) | `72ce3f1f` | L3 g1–3 / A24–26 ; L6 g3 / A41 ; L6 g5–6 / A43–44 | Déplacement partagé, sélection seule, écart temporairement accru et condition d'inversion avant les trois jauges prédites. |
| [**REWI**](series-onde-rewi-rswp-review.json) | `4f9d2632` | L1 g2 / A2 ; L6 g5 / A31 | La fenêtre concordante autorise la sélection ; elle ne vaut pas encore confirmation officielle de fin. |
| [**RSWP**](series-onde-rewi-rswp-review.json) | `4f9d2632` | L6 g7 / A67 ; L6 g50 / A110 | Nommer les trois activités, matériaux et salles ; à la fin, vérifier ready/cooling sur la même image. |
| [**SS06**](ss-common-cases.json) | `4f9d2632` | L1 g1 / A1 ; L3 g26–28 / A103–105 ; L8 g61 / A405 | Plan, sélection, puis Space : A104 ne s'attribue pas le déplacement de l'action suivante. |
| [**SS08**](ss-common-cases.json) | `4f9d2632` | L1 g1 / A1 ; L6 g21–23 / A334–336 ; L8 g37–38 / A462–463 | Sélection avant départ de l'appui ; préserver l'acteur déjà placé ; vérifier l'occupation simultanée à la fin. |
| [**SS09**](ss-common-cases.json) | `4f9d2632` | L1 g1 / A1 ; L6 g92–94 / A448–450 ; L8 g134–135 / A738–739 | Sélection avant effet du relais ; lois acquises conservées aux reprises ; destinations dans une même image finale. |
| [**TEQU**](tequ-8c289c99-field-review.json) | `8c289c99` | L1 g1–8 / A1–8 ; L2 g4 / A12 ; L3 g1–2 / A27–28 ; L3 g15 / A41 ; L4 g1–2 / A50–51 ; L6 g20 / A106 | Couverture horizontale, couleur effectivement déposée, combinaison et deux appuis du modèle ; effet final A8 non confirmé visuellement. |
| [**TR87**](tr87-8c289c99-field-review.json) | `8c289c99` | L1 g9–10 / A9–10 ; L2 g17 / A43 ; L5 g11 / A132 ; L6 g1 / A151 ; L6 g20 / A170 ; L6 g47–49 / A197–199 | Modifier un symbole correct pour apprendre son cycle ; dériver la cible des règles ; séparer préparation immédiate et test ultérieur. |
| [**TRCP**](trcp-8c289c99-field-review.json) | `8c289c99` | L1 g1 / A1 ; L1 g19 / A19 ; L4 g9 / A100 ; L4 g12–13 / A103–104 ; L5 g6 / A143 ; L6 g49 / A240 | Activation utile au circuit suivant, sorties remplies et frame gagnante ; collision des noms de couleur A143. |
| [**TRIA**](tria-72ce3f1f-field-review.json) | `72ce3f1f` | L2 g1–2 / A16–17 ; L2 g10–11 / A25–26 ; L3 g4 / A33 ; L4 g1–2 / A34–35 ; L4 g31 / A64 ; L5 g23 / A87 ; L6 g10–11 / A97–98 ; L6 g17 / A104 ; L6 g23–24 / A110–111 ; L6 g32 / A119 | Sélection et indicateur de commande distincts ; premier départage réel ; nouveau plan A110→111 depuis les positions retournées. |
| [**VC33**](vc33-8c8add9f-field-review.json) | `8c8add9f` | L3 g12 / A26 ; L4 g1 / A38 ; L4 g3 / A40 ; L4 g9 / A46 ; L5 g40–43 / A98–101 ; L5 g46–47 / A104–105 ; L5 g56 / A114 ; L7 g35 / A178 ; L7 g49 / A192 | Seuil temporaire et cible finale ; approvisionner avant retrait ; refus limité au transfert dans cette disposition ; alignement final. |
| [**VOIS**](vois-a59347e0-field-review.json) | `a59347e0` | L2 g13 / A27 · L3 g27 / A59 · L4 g4 / A70 · L5 g26–27 / A115–116 · L5 g36 / A125 · L6 g1–2 / A126–127 · L6 g9 / A134 · L6 g14 / A139 · L6 g25–27 / A150–152 · L6 g34–35 / A159–160 · L6 g44–45 / A169–170 · L6 g54–60 / A179–185 · L6 g70–71 / A195–196 | Suivre la case libérée pour la prochaine pièce. Comparer la couleur de la pièce (5,10) quand le voisin de droite arrive, part et revient. |

## Images du rejeu a59347e0

- VALV — [champs et inversion](images/valv-fields.png), [seuil](images/valv-concise-threshold.png), [contrôles](images/valv-concise-gates.png), [dernier essai](images/valv-concise-retry.png). Vérifier la source et les contrôles sur les vues complètes lorsque le recadrage terminal montre seulement le stockage et les récepteurs.
- VOIS — [cases à libérer](images/vois-vacancies.png), [première mesure](images/vois-concise-witness.png), [réutilisation](images/vois-concise-reuse.png). La vue complète permet de repérer la pièce suivante hors du gros plan.

## Images des séries antérieures

- **VALV** : [essais et calibration](images/valv-followup-part1.png), [réception, charge et première libération](images/valv-followup-part2.png), [reprises et libérations finales](images/valv-followup-part3.png), [relais entrant et contrôleurs protégés A44/A46/A48](images/valv-final-incoming-relay.png). Les retours terminaux A26 et A42 comparent les frames 6→7 ; A57 compare 7→8, à l'intérieur de l'animation de la même action.
- **VC33** : [préparation et premiers refus](images/vc33-followup-part1.png), [révision et cibles finales](images/vc33-followup-part2.png). A99, A101 et A178 ont un résultat propre publié plus tard, respectivement à A100, A104 et A180. Le reçu initial ne possède pas encore ce retour.
- Les autres planches et leurs empreintes sont indexées dans [proof-recovery-manifest.json](proof-recovery-manifest.json). Le complément final figure dans [proof-recovery-final-followup-8c8add9f.json](proof-recovery-final-followup-8c8add9f.json).

## Contrôle lors de l’intégration commune

Reprendre les cas dans leur ordre, sans sauter les acquis. Le lecteur doit reconnaître le fait connu avant le geste, la question posée, la région où vérifier le retour, puis la conséquence permise ou refusée. Vérifier également la disponibilité temporelle de la preuve et les liens du viewer.

Le jeu et l'action identifient une preuve à examiner ; ils ne constituent pas une règle spéciale pour décider du texte. Les variantes admises doivent correspondre à la source et au champ exacts. [REVIEW-REGISTER.md](REVIEW-REGISTER.md) donne la portée des notes et les réserves. [common-integration-final.md](common-integration-final.md) donne les cas communs et les tests proposés.
