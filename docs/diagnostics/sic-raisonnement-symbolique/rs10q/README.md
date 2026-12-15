# RS-10Q · Une même forme peut-elle servir au même usage ?

**Résultat** · Le test de correspondance de [P08](../../../../src/sic/inner-voice-role-transfer.ts) sert à deux lecteurs. HOLE reconnaît la légende après permutation des axes. GARE écarte neuf réceptions citées à tort sur les trois parcours. Les deux reflets de GARE échouent encore au L1.

## Déclenchement

- **C01** demande deux sujets distincts avec la même marque. Pour transférer le rôle, P08 exige en plus la même interface et une empreinte exacte du motif. Une boîte et une aire identiques ne suffisent pas. La couleur de la prochaine application vient de l’exemple actuel.
- **C20** reste réservée à la comparaison de formes distinctes qui présentent une même interface. Les deux voies partagent la preuve de rôle et la vérification des sources par **C24**. Sans réponse unique à la question posée par la preuve, ni l’une ni l’autre ne justifie le transfert.
- **C03 et P03** · Une colonne de sélecteurs compatibles, une séparation visible, des correspondances de part et d’autre des axes et des exemples cohérents permettent de [relire la scène](../../../../src/sic/legend-layout.ts). Les points, les poches, les silhouettes et les clics sont exprimés dans le repère public. Deux lectures complètes concurrentes ne fixent pas une orientation.
- **GARE** · Le [nouveau contrôle](../../../../src/sic/framed-reception-transfer.ts) confronte le masque de la réception mesurée et celui du couple visible. Le signe du mouvement et la distance sont estimés par les mesures de commande actuelles. La preuve de réception doit retrouver la commande d’origine et les deux observations. Le résultat à venir reste un essai.

## Parcours natifs depuis L1

| Situation | Crédits | Gestes | Décisions | Ce que le contrôle a établi |
| --- | ---: | ---: | ---: | --- |
| HOLE, axes échangés et palette permutée | 6 | 78 | 34 | Les 78 clics sont les transposés exacts du parcours ordinaire. Sans C03, la légende manque sur les six images initiales. |
| HOLE, reflet gauche-droite | 6 | 76 | 32 contre 33 | C01 réunit les gestes 12 et 13. Même silhouette de 92 pixels, marque demandée 12 puis 0. |
| HOLE, reflet haut-bas | 6 | 76 | 36 contre 37 | C01 réunit les gestes 17 et 18. Même silhouette de 95 pixels, marque demandée 12 puis 13. |
| GARE, ordinaire | 6 | 56 | 56 | Les niveaux prennent 7, 9, 2, 16, 16 et 6 gestes. Mêmes gestes et empreintes de décision que 10G. |
| GARE, reflet gauche-droite | 0 | 80 | 80 | Une analogie confirmée au geste 13. Le premier essai déplace un support de 20 pixels. |
| GARE, reflet haut-bas | 0 | 80 | 80 | Une analogie confirmée au geste 9. Le deuxième essai déplace à nouveau le premier support. |

Le parcours ordinaire de HOLE fait l’objet du contrôle courant sur les [tickets 10P](../rs10p/README.md), sans nouvelle exécution. Dans les deux reflets les images et les points exécutés sont inchangés. Chacun économise une décision. Les 227 choix du lecteur sur les trois parcours possèdent une clause composée et une attente. Les faits distinguent la forme du bénéficiaire actuel de celle du précédent. Le texte de secours n’est pas compté. Pas de publication ni de contrôle Site.

## Résultat causal

Sur GARE ordinaire, les gestes **4, 5, 7, 12, 14, 16** dépendent respectivement des réceptions **3, 2, 6, 8, 13, 15**. Quatre effets sont confirmés sur le plateau stabilisé, deux dans l’image d’indice 8 des animations. La relation prédit qu’une forme peut entrer dans le cadre. Une marque différente à l’intérieur ne suffit pas à affirmer que l’essai fonctionnera.

Sur les trois vues, huit hypothèses s’appuyaient sur 17 réceptions dont neuf possédaient un autre masque. Sur chaque image, le retrait de C01, de C24, de la commande d’origine, du bon témoin ou de sa marque conduit à **un autre point**. Le retrait des seules justifications incorrectes conserve les huit choix. La correction améliore la qualité des preuves sans gain de geste ou de crédit sur le parcours ordinaire.

Les 16 décisions du lecteur de cadres en vue ordinaire et ses 24 décisions dans chacun des deux reflets ont été présentées au lecteur précédent à état égal. Les 64 choix concordent en commande et en stratégie. Cela localise la faiblesse des reflets en amont du transfert. Ce test ne constitue pas une partie contrefactuelle de toutes les stratégies. **Prochaine question** · Comment comparer des sondes de même prix quand leur portée diffère et que l’une pourrait révéler un second contrôle indépendant ?

## Reproduction

[Protocole déposé avant intervention](PROTOCOLE.md) · [Parcours et plafonds](parcours.json) · [Ancien parcours de GARE](avant.json) · [Traces et observations](temoins.json.gz) · [Retraits et phrases](ablation.json).

Moteur `51c47473460a84ac27ddd579e25985759617abc7`. Avec les points 10G indexés sur ce SHA, importer [observer.mjs](observer.mjs) dans le contrôle chronologique SIC actif, un travailleur, `RS_VIEW` égal à `transpose` pour HOLE, `native` pour GARE, `mirror` puis `vertical` pour les deux. L’[archive](archive.mjs) utilise le lecteur précédent en `0b1e0916e` pour la comparaison à état égal. Le [contrôle sans rejeu](verify.mjs) se lance depuis la racine avec `node docs/diagnostics/sic-raisonnement-symbolique/rs10q/verify.mjs`. Typage, 1 296 tests sur 227 fichiers et contrôle de continuité sur 30 entrées plus les parcours archivés réussis.
