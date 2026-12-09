# SPOR après F — corrections de lecture, avant nouveau rejeu natif

Source du correctif : **`fd9ad05f9e060ca67bb0a9650f1b4bd29aad4fe4`**. Source des phrases anciennes comparées : F **`4f9d2632957dfafcb9752a870435ca91d6ac4bc4`**. Le présent contrôle réinjecte les **121 observations publiques** du parcours conservé dans la famille corrigée. Il vérifie **103 décisions de compartiment inchangées** ; il ne constitue **ni un rejeu natif du moteur entier, ni une admission éditoriale**.

La note F **3,8/5** et ses cinq sous-notes **3 / 4 / 3 / 4 / 5** restent historiques. Aucune nouvelle note et aucun champ blanc ne sont déduits de cette reconstruction. Le nouveau gel intégré devra produire son reçu natif avant comparaison éditoriale.

## Ce qui a changé

- **87 Why différents.** L'idée locale (contenu, commande et objectif du test) vient en premier. L'acquisition de la sortie reste racontée au premier geste de compartiment qui l'explique et qui a réellement été exécuté dans le niveau. Les continuations désignent la sortie confirmée et gardent un lien vers cette première explication. Un simple candidat proposé puis abandonné ne peut supprimer le contexte. Au changement de niveau ou de preuve de sortie, l'explication complète revient. Les mélanges gardent leurs couleurs au lieu de devenir seulement «visible material».
- **17 Check différents.** Le contrôle désigne la commande testée et les régions effectivement observées autour de la zone comparée. Les enclos intérieurs au compartiment sélectionné ne sont plus pris pour des voisins. Ces noms de région restent des descriptions visuelles ; ils ne prétendent pas que leur rôle mécanique est acquis.
- **10 Observed différents.** Huit retours remplacent «nearby region changed» par les patches connectés effectivement modifiés dans la fenêtre du garde natif, avec couleurs, positions et quantités. Les deux retours où une source vide accompagne une sortie remplie expliquent pourquoi les mesures seules ne confirment pas un transfert.

Les décisions, les priorités, les commandes, les fenêtres vérifiées et les règles de victoire sont inchangées. La mémoire additionnelle ne sert qu'à éviter de répéter un contexte déjà expliqué dans ce niveau ; sa provenance est conservée avant les gestes qui la réutilisent.

## Exemples avant / après sur les mêmes actions

### L2, action 17 : expliquer le nouveau geste sans recommencer le récit du plan

Avant F :

> The outlet at pixel (60, 21) became empty after the earlier click at pixel (54, 31) and the level advanced. The selected compartment at pixel (6, 33) contains magenta material. SIC uses the control at pixel (8, 38) to check whether this material moves toward this outlet. The selected compartment and the other compartment at pixel (17, 49) have the same priority. SIC uses the leftmost compartment first.

Après reconstruction :

> The selected compartment at pixel (6, 33) contains magenta material. SIC uses the control at pixel (8, 38) to check whether this material moves toward the confirmed outlet at pixel (60, 21). The selected compartment and the other compartment at pixel (17, 49) have the same priority. SIC uses the leftmost compartment first.

Le lien principal retourne à l'observation préalable de **l'action 16**, qui conserve l'explication complète de la sortie. L'ordre gauche/haut garde son rôle de départage ; le texte ne prétend pas qu'il garantit un meilleur effet.

### L2, action 23 : où se trouve le changement alors que le compartiment paraît inchangé ?

Avant F :

> The selected compartment at pixel (39, 49) stayed empty. Its white mark stayed visible. The nearby region changed. This return did not confirm a transfer to a different compartment. The level did not advance.

Après reconstruction :

> The selected compartment at pixel (39, 49) stayed empty. Its white mark stayed visible. The black patch of the selected compartment at pixel (40, 53) changed to white over 4 pixels. This return did not confirm a transfer to a different compartment. The level did not advance.

Le changement est dans le compartiment sélectionné, à l'endroit de la commande : «nearby» masquait ce repère. Les mêmes faits décrivent **70, 103 et 116**. Les actions **83, 85, 96 et 97** décrivent les patches orange ou magenta devenus noirs et le patch voisin dont les couleurs changent. Une simple égalité des quantités conservées dans le compartiment ne masque plus cette autre réponse.

### L3, action 31 et L4, action 48 : pourquoi le transfert reste-t-il incertain ?

Avant F :

> The selected compartment at pixel (55, 22) became empty. It held 2 gray pixels before the command. Its white mark disappeared. The outlet at pixel (60, 21) filled with 30 green pixels. This return did not confirm a transfer to a different compartment. The level did not advance.

Après reconstruction :

> The selected compartment at pixel (55, 22) became empty. It held 2 gray pixels before the command. Its white mark disappeared. The outlet at pixel (60, 21) filled with 30 green pixels. 2 gray pixels do not match 30 green pixels, so this return did not confirm a transfer to a different compartment. The level did not advance.

La différence de couleur et de quantité est retenue explicitement. Elle ne démontre pas l'impossibilité d'une transformation ; elle empêche de présenter ces deux mesures comme l'observation directe du même matériau transféré. La preuve d'un processus de transformation ou du trajet manque toujours.

### L5, action 64 : préserver les couleurs du mélange

Avant : «The selected compartment at pixel (17, 24) contains visible material.»

Après : «The selected compartment at pixel (17, 24) contains a mixture of magenta and orange.»

Les deux couleurs sont celles des faits retenus avant la commande. Les autres mélanges sont composés de la même manière, sans liste spéciale de jeux ou d'actions.

## Ce que ce correctif ne résout pas encore

1. Les retests **24 et 117** ne disent toujours pas assez pourquoi répéter maintenant. Le contexte de l'essai précédent et le changement qui rend la nouvelle situation admissible doivent être capturés explicitement ; aucune phrase plausible n'est ajoutée à la place.
2. L'animation temporaire de **5**, les modifications principales de **8 et 10**, les repères de l'aperçu **15/29/63/92** et la fin **14** appartiennent à d'autres producteurs et restent à corriger.
3. Les nouvelles attentes localisent mieux leur observation, mais plusieurs restent chargées en coordonnées. Leur admission dépend de la lecture avec le repère visuel réellement livré.
4. Les continuations du lot **96/97/107/109/110** conservent encore des liens de progression insuffisants avec l'incertitude précédente.
5. La nouvelle mémoire de présentation est purement diagnostique. Elle ne prouve aucune progression fonctionnelle du solveur.

## Récupérations F : ce que les faits disponibles permettent réellement

| Cas | Fait structuré disponible | Travail restant |
| --- | --- | --- |
| SS01 L6 après 279 | 97 dispositions, état antérieur, directions de poussée avant/après ; aucune pièce ni case de blocage typée | Capturer l'identité visuelle de la pièce et l'appui perdu. Le seul texte ne peut les inventer. |
| SS04 L4 après 130 | Défaite officielle après Right, 45 actions, Undo indisponible | Why, Check et Observed déjà acceptés séparément sur F. |
| SS08 L7 après 379 | Grille phase [2,2], pas 3 ; appui [4,9] ; passages [11,12] et [16,14] aux réponses contraires ; buts [18,13]/[18,16] | Montrer la branche supérieure et la branche inférieure dans le viewer avec leurs liens. Les recherches bornées restent des limites, pas une impossibilité générale. |
| SS09 L6 après 398 | Entrée, route de 70 déplacements, 8 sélections, 102 commandes restantes ; aucun appui ni but typé dans la cause | Nouvelle capture des appuis/effets acquis et des destinations nécessaire. |
| SS09 L8 après 648 | Appui [4,13], passage [6,7], buts [17,4]/[18,5], routes de 83 puis 47 mouvements | Capturer le retour précis qui invalide la dernière route. «No remaining plan» reste insuffisant. |

Les coordonnées ci-dessus sont celles des **faits logiques**, pas des pixels du viewer. Les conversions doivent utiliser phase et pas capturés ; elles ne doivent pas être déduites du nom du jeu. Les quatre Why retenus restent orange ; les onze autres champs gardent leur propre preuve F.

## Vérification et admission

**17/17 tests ciblés passent**, avec reconstruction chronologique, transferts de géométrie/couleurs/commandes, ambiguïté, contradiction, absence de contexte, preuve future, fenêtres et changements déconnectés dont les boîtes se chevauchent. TypeScript est contrôlé séparément dans l'intégration. Le contrôle obligatoire `npm run test:sic-continuity` et le nouveau rejeu natif doivent être exécutés sur le gel intégré ; cette note ne les remplace pas.

L'audit du registre compare la base 4e970959 au correctif : **114 variantes** perdent leur admission à cause des trois producteurs modifiés, toutes dans **review-spor.json**. FT09, ESCT et les récupérations ne sont pas invalidés par ces fichiers. Les répertoires F et leurs notes ne sont pas réécrits. Les nouveaux champs doivent être admis séparément sur un nouveau reçu propre, même lorsque certains textes sont inchangés.

Reproduction :

```bash
node --test tests/sic-compartment-choice-rationale.test.ts tests/sic-marked-compartment-flow.test.ts
npm run typecheck
node scripts/review-sic-compartment-clarity.mjs docs/diagnostics/sic-choice-rationale-109/spor-after-f-reconstruction.json
```

Le JSON associé conserve les sources et empreintes, les trois phrases anciennes/nouvelles, les références du contexte et les mesures locales. Il déclare explicitement `nativeReplay: false` et une admission en attente.
