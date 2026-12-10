# HANO · Le clic et son effet, série 09

**Sur 60 actions relues, 50 Why et 60 Check sont candidats au blanc. Les 60 Observed restent orange.** Les dix Why encore ouverts portent sur cinq transferts dont il faut deviner l’utilité. [La matrice des 180 décisions](HANO-review-10fd60d6.json.gz) conserve pour chaque clic son indice global et local, les deux textes anglais complets, les faits avant le geste, le retour, les empreintes et le verdict de chaque champ. Ces décisions éditoriales n’ajoutent aucune admission au registre.

| Niveau | Actions globales | Locales | Why | Check | Observed |
| --- | --- | --- | ---: | ---: | ---: |
| 1 | A1–6 | 1–6 | 6 | 6 | 0 |
| 2 | A7–16 | 1–10 | 10 | 10 | 0 |
| 3 | A17–30 | 1–14 | 12 | 14 | 0 |
| 4 | A31–60 | 1–30 | 22 | 30 | 0 |

Les nombres par champ comptent les candidats au blanc. La relecture suit les 30 paires de clics, dans l’ordre. Le premier clic sélectionne une pièce. Le second exige que la sélection ait été confirmée avant de déposer cette pièce.

## Ce qui devient vérifiable

Au niveau 2, A13, locale 7, la jaune se trouve sur le troisième support, à droite de la paire centrale. « Select the exposed member on support 3. » devient « Check whether the click selects the yellow piece at the top of the stack at the rightmost support of the central pair at pixel (39, 50). » À A15, locale 9, c’est la verte à gauche de la paire, en `(25,50)`. Les deux Check sont candidats au blanc. Leur repère associe la place du support et la couleur réellement mesurée avant le geste.

Au niveau 3, A21–24, locales 5–8, le transfert de la verte sur la jaune laisse vide le support marqué. L’héritage s’arrêtait à la comparaison des largeurs de 7 et 11 pixels. La conclusion du Why A21 précise désormais « This transfer frees the rightmost support for the piece with a width of 15 pixels. » C’est la destination de `route[1]` avant le clic. Le retour A22 confirme la cible vide et A23–24 y placent l’orange. Le Why gagne ce lien.

Au niveau 4, A51–54, locales 21–24, la même manœuvre laisse cette fois la rouge à droite. Le Why A51 distingue correctement ce cas. « This transfer exposes the piece with a width of 19 pixels at the rightmost support to receive the piece with a width of 15 pixels. » Le Check A52 demande de vérifier la verte à gauche sur la jaune de 11 pixels, la rouge de 19 pixels dégagée à droite et le maintien des autres pièces. Le retour mesuré donne bien, de gauche à droite et de bas en haut, `[11,7] / [15] / [19]`. Ce contrôle explicite la prévision que l’héritage mentionnait sans la décrire.

## Cinq transferts encore ouverts dans le producteur privé

| Niveau, actions globales et locales | Lien retenu avant la commande, absent du Why |
| --- | --- |
| L3 A19–20, locales 3–4 | La jaune au centre doit recevoir la verte venant de droite au transfert suivant. |
| L4 A33–34, locales 3–4 | La jaune sur la cible reçoit ensuite la verte du centre avant de repartir. |
| L4 A37–38, locales 7–8 | L’orange au centre reçoit plus tard la jaune de droite. La verte doit d’abord la découvrir en A39–40. |
| L4 A41–42, locales 11–12 | La jaune au centre reçoit la verte de gauche au transfert suivant, dégageant la rouge. |
| L4 A49–50, locales 19–20 | La verte doit quitter la rouge sur la cible pour se poser sur la jaune à gauche. |

Le cas A37 montre pourquoi il faut vérifier le sommet prévu à chaque étape. La jaune est encore sous la verte lors du dépôt de l’orange. Le lien porte sur `route[2]` alors que les quatre autres portent sur `route[1]`. La route doit ensuite prévoir le départ de la pièce utilisée comme base provisoire. La supprimer, retirer le transfert intermédiaire ou rendre invalide le sommet projeté doit empêcher cette interprétation.

## Réserves communes

Le rendu du plan via `input()` ajoute une unité par axe. Les points transmis à `site()` reprennent les coordonnées brutes. À A13, le plan donne `(40,51)` pour le clic `(39,50)`. La couleur et le repère verbal suffisent ici à retrouver la pièce. Vérifier la convention commune sur A1, A13, A15 et un point de bord avant intégration.

Le texte de résultat garde les mêmes limites que sur `745d9eb4`. A13 perd l’identité de la sélection, A52 la confirmation de toutes les piles, A60 leur ordre final. À A60, « The winning animation shows all 4 pieces stacked from widest to narrowest on the marked support. The game recorded another completed level. » est réduit à « SIC completed level 4. » Les images 0, 2, 4 et 6 de chaque animation finale confirment les piles attendues. L’assertion de fin physique doit disparaître si les images ne la confirment pas, même en cas de validation officielle.

## Note, contrôles et reprise

**3,8/5** sur ce parcours et ce SHA. La clarté vaut 4 grâce aux couleurs et aux repères malgré des phrases longues. La fidélité vaut 4 pour les largeurs, l’état initial vide et les prévisions liées au plan. L’enchaînement vaut 3 à cause des cinq bases provisoires. Les preuves valent 3 car les contrôles restent identifiables mais leurs résultats génériques perdent le rôle de la pièce. La couverture vaut 5 avec 42 moments sur 42, pour 40 variantes. La moyenne suit le barème `docs/diagnostics/sic-choice-rationale-109/explainability-rubric.md`. La couverture mesure la présence et ne vaut pas qualification.

Le [job 149166737917](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48550738326/job/149166737917) porte sur `10fd60d6b8b65ddd8c83035bea7b7991acaba6b0`. L’[artefact 16408635567](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48550738326/artifacts/16408635567) a pour SHA-256 `3de2b7c94e1c4c1f783b6878adaf24999925d88c80ebe4ee5401df1e3b78e067`. Le reçu depuis L1 confirme 4/4 niveaux, les mêmes trace, effets, préfixes et budgets que F. Les 63 tests de la série ont réussi.

Les 60 lignes natives ont été rapprochées du reçu `745d9eb4`. Les 60 Why et 60 Check ont changé. Les 180 textes hérités, les 60 résultats composés, les décisions, commandes, gardes et états publics complets sont identiques. Le seul fait ajouté est `memberInk`, déjà utilisé pour contrôler la sélection. Les 60 mesures de couleur concordent avec le rendu. La verte correspond à `#4FCC30`, la jaune à `#FFDC00`, l’orange à `#FF851B` et la rouge à `#F93C31`. Les 30 sélections et 26 dépôts hors frontière sont confirmés. Les quatre frontières ont `matched: null`, avec une vérification séparée des images de victoire.

La prochaine action est de rejouer depuis L1 après correction de ces cinq transferts puis de relire les dix Why. Reconduire les autres décisions seulement après vérification des textes, des faits, des références et des images. Aucun test de l’interface ni changement de registre n’est inclus ici.
