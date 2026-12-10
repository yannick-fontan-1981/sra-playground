# VC33 — contrelecture ciblée du gel `8c8add9f`

**Verdict favorable sur les six actions relues : A46, A98–101 et A178.** Cette contrelecture ne modifie aucune note globale. Elle complète le registre intégral tenu par `review_valv`.

Source : `8c8add9f485006b1a4569ab78b6042096802424a`. Comparaison : `db10012306fd4073935c873605ff823b8c02942f`.

## Parcours et preuves

Le [job natif 148972083739](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48494141710/job/148972083739) passe le typage et **31/31 tests**. VC33 termine depuis L1 : **7 niveaux, 192 actions**, budgets `[5,9,23,21,65,20,49]`, neuf contrôles du reçu vrais, même empreinte de parcours que F et db100.

La comparaison indépendante des 192 paires confirme l’identité des commandes, niveaux, références avant/après, citations, preuves, textes hérités, Check et Observed. **109 Why changent.** Les faits ne diffèrent que par `finalTargets`, ajouté à 102 choix et conservé dans 32 retours immédiats et 70 retours différés. Il copie la fin du plan déjà choisi ; aucune recherche ni décision supplémentaire.

Le vérificateur CI a rehashé **384 ancres brutes**, sans différence des preuves avant/après, des frames/palettes, des commandes ou des métadonnées de preuve. La contrelecture n’a lancé aucun test ni moteur local.

## Liens corrigés, même action

| Action | Avant composé db100 | Après 8c8add9f et preuve |
|---|---|---|
| A46 · L4, geste 9 | Le texte annonçait un transfert ultérieur de 3 pixels sans donner son effet sur la quantité requise. | « The later transfer should change the filled length of the compartment at pixel (36, 32) from 15 pixels to 18 pixels. » `followingUse.before[2]=15`, `after[2]=18`, cible de passage 18. Le détail utile hérité est rétabli et le futur reste conditionnel. |
| A99 · L5, geste 41 | « The search excludes the refused arrangement from the route. » | « The search excludes the refused transfer in the earlier arrangement. » Le refus d’A98 concerne le transfert du compartiment 4 vers le 3 dans `[42,0,39,12]`. L’effet ultérieur 39→42 est également explicité. |
| A101 · L5, geste 43 | Même exclusion excessive d’une disposition entière. | Même correction de portée après A100. A101 revient réellement de `[39,3,39,12]` à `[42,0,39,12]` : cette disposition reste autorisée. |
| A178 · L7, geste 35 | Le passage exigeait 30 alors que le geste prévu diminuait 28→26 ; le lien aux quantités finales manquait. | Le texte ajoute les besoins finaux **10 à (32,32)** et **18 à (49,19)**, auxquels contribuent 28→26 et 8→10. Il conserve les conditions temporaires du passage 6/30. `finalTargets` vient du plan sélectionné, sans déduction depuis la victoire. |

A98 et A100 ont été relus comme retours de refus : les quantités et les marques ne bougent pas. Les candidats Observed réfutent la prédiction et demandent de vérifier la route, même si A98 présente un pixel changé ailleurs.

## Verdicts séparés et temporalité

Sur les **18 champs relus**, les six Why sont éligibles dans ce périmètre ; les six Check, inchangés, conservent direction, quantité, positions et contrôle des marques. Les six Observed actuellement composés restent insuffisants face au texte hérité : leur remplacement commun n’est pas effectué ici.

Les candidats propres sont fidèles aux mesures. A46, A98 et A100 ont un retour immédiat. **A99, A101 et A178 ont seulement un retour différé**, publié respectivement à **A100, A104 et A180**, à la clôture d’un préfixe. Le [registre JSON](vc33-8c8add9f-counter-review.json) conserve chaque offset, longueur, SHA256 et pointeur `/acquiredState/trace/.../facts`. Ces textes ne doivent pas être présentés comme déjà disponibles dans leur reçu initial.

## Contrôle visuel et conservation

Les deux planches `vc33-followup-part1.png` et `vc33-followup-part2.png` ont été reconstituées depuis les fragments du job et affichées. A46 montre le remplissage préparatoire ; A98 les positions conservées ; A99/A101 les mouvements inverses ; A178 les deux variations annoncées. Les crops natifs couvrent les régions concernées. **A100 n’a pas de panneau distinct** : ses hashes avant/après identiques correspondent également à A99 après et A101 avant ; son contrôle repose sur ces références et les mesures.

Les 11 panneaux présents ont été vus pour leurs preuves ; cela ne constitue pas une nouvelle revue sémantique de ces 11 actions ni des 192 rasters.

[Artefact 16377020557](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48494141710/artifacts/16377020557) : 16 119 776 octets, SHA256 `4fedd78cd9066913f5fcf175ce9c64c0f69ddc43fa4cf38782f1e6799f5ee4a7`. Les hashes des deux PNG et toutes les ancres ciblées figurent dans le JSON.

## Prochaine action exacte

Rapprocher cette contrelecture du registre final VC33 de `review_valv`, sans nouvelle note globale ni admission automatique au blanc. Dans Playground ouvrir **L4/A46 (geste 9)**, puis **L5/A98→A101 (gestes 40→43)**, enfin **L7/A178 (geste 35)**. Aucun nouveau rejeu ciblé demandé.
