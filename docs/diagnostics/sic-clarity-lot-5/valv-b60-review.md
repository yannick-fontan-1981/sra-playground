# VALV — vérification du gel b60b274e

SHA : `b60b274e7b1fc3c1fc09e63a52a676ab9ffd6e36`. Run `48471166084`,
artefact `16364979992`, SHA256
`978239c9d87ad20e0a730df00e902a9d9007302f9e37a5bd41a4c3747f5355f6`.
Le coordinateur a vérifié 32 tests, le typecheck, 6/6 niveaux et les 57 commandes
exactes de F, répartition 10/8/8/3/13/15. Aucun rejeu supplémentaire lancé ici.

## Résultat et portée

Le témoin de libération est corrigé. Le candidat nomme désormais le stockage qui
se vide et les récepteurs qui gagnent de la matière, sur les deux images réellement
présentées dans la preuve. Les comparaisons A2–4 retrouvent les profils et les
apparences exacts retenus par le moteur. A10 garde l’incertitude sur la condition
gagnante exacte.

Relecture différentielle dans l’ordre : **1 Why et 39 proposedObserved modifiés**.
Les 57 hérités, 57 Check, 57 Observed du rendu, 57 faits de choix et les 56 autres
Why sont identiques à b458. Leurs verdicts sont transférés par identité des textes.
Les 18 autres candidats Observed sont identiques. La portée cumulative reste donc
57 actions / 171 champs courants, plus 57 candidats séparés ; cette note ne prétend
pas une seconde lecture intégrale de textes inchangés.

| Champ | Éligibles sur ces lignes exactes | Décision |
| --- | ---: | --- |
| Why | 43/57 | A2 rejoint les 42 déjà éligibles. |
| Check | 41/57 | Aucun texte changé. |
| Observed courant | 0/57 | Le compteur de pixels ou le seul résultat officiel perd l’effet utile ; hérité orange. |
| Observed proposé, séparé | 36/57 | A2/A3/A4/A10/A26/A42/A57 corrigés ; branchement et contrôle visuel commun encore requis. |

**Aucun registre d’admission n’a été changé.** Une éligibilité du candidat ne rend
pas blanc l’Observed actuellement affiché.

## Avant / après vérifiés

- **L1 A2, Why** : le composé disait seulement « compare the changes ». Il ajoute
  « Check whether the changes repeat. Check whether the changes depend on the
  current appearance ... ». Le retour donne maintenant les deux directions
  répétées (+1 au champ pixel 51,24 ; −1 au champ 51,61). `fieldDirections` a été
  recalculé sur les rasters b60 et les profils retenus.
- **L1 A3/A4** : les simples spans sont complétés par la correspondance des trois
  digests d’apparence avec `history[1]` puis `history[0]`. A4 localise aussi le
  contrôle acquis à pixel 51,34 et le champ aligné à pixel 51,24. Les six digests
  ont été recalculés sur les rasters réels.
- **L1 A10** : ajout de « The exact condition of the completion remains
  unconfirmed. », fidèle à `effectOnly: true` et à la limite héritée.
- **L3 A26** : avant, « The compartment ... kept 9 empty pixels » puis « Material
  moved from the source ... ». Après, « Compare frame 6 with frame 7 », stockage
  0→9 pixels vides, trois récepteurs 81→63, puis « Material moved from the
  compartment ... into the receiver ... ». La source est déjà vide dans ces deux
  images et n’est plus substituée à la question sur le stockage.

| Action | Frames du texte et du viewer | Pixels vides du stockage | Récepteurs | Crop exact retrouvé dans les deux frames |
| --- | --- | --- | --- | --- |
| L3 A26 | 6→7 | 0→9 | 3 × (81→63) | `[4,2,60,36]` |
| L5 A42 | 6→7 | 0→9 | 4 × (81→63) | `[2,2,62,39]` |
| L6 A57 | 7→8 | 0→9 | 3 × (81→63) | `[5,2,59,34]` |

La comparaison vérifie les pixels des `summary.proof.before/after`, leur inclusion
exacte dans les frames annoncées, les couleurs comptées et les références/empreintes
des lignes d’audit. A26/A42 précèdent la transition détectée en frame 24 ; A57 ne
présente pas de changement de scène avant sa fin. Le JSON conserve tous les
histogrammes, crops, empreintes et verdicts ligne par ligne.

## Ce qui reste orange

Les noms de source/relais/compartiment ont été ajoutés à 32 autres candidats. La
relecture ne les transforme pas automatiquement en admission. A13–14 expliquent
encore mal l’amorçage du relais avant l’arrivée aux récepteurs. A21–25, A33/35/37/38/40
et A49/51/52/54/55 donnent les comptes vides sans expliciter le gain de stockage et
le franchissement du seuil qui autorise la suite. A46–48 disent encore seulement
que le relais entrant a changé. La répétition après un retour incomplet et certains
Check trop larges restent ceux documentés dans la revue b458.

## Note sur le périmètre relu et reprise

Le rendu composé courant reste à **3,0/5** : clarté 3, fidélité 3, enchaînement 2,
utilité des preuves 2, présence décisive 5 (23/23, 15 variantes ; présence ne vaut
pas qualification). L’amélioration de Why A2 ne supprime pas les 57 résultats
génériques du rendu courant.

La chaîne hypothétique utilisant le candidat Observed passe à **3,8/5**, séparément :
3,5 / 3,5 / 3 / 4 / 5. La fidélité progresse grâce aux vrais témoins de vidange et
aux références d’apparence, mais les 21 candidats encore orange et les lacunes de
Why/Check empêchent une validation générale. Les anciennes notes restent rattachées
à leurs anciens SHA.

Prochaine action exacte : dans Playground, ouvrir **VALV L1 A1→A2→A3→A4**, puis
**A10** ; **L3 A25→A26**, **L5 A41→A42**, **L6 A56→A57**. Vérifier les trois champs
indépendamment et les deux frames de chaque libération. Transmettre au rapprochement
commun les 36 candidats éligibles avec leurs preuves ; conserver les autres hérités
en orange, puis traiter les liens d’amorçage, de seuil et de répétition documentés.

Le sous-lot poursuit maintenant la lecture chronologique de CASC au SHA `899b8ac5`.
