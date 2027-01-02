# U933d · Le signal revient, la cible reste inconnue

[Protocole et première rupture](U933-protocole.md) · [Gel réellement exécuté](https://github.com/yannick-fontan-1981/sra-playground/commit/f662f9c40eb86913d7ed1738092a1940284961dd) · [Dix-neuf départs](evidence/U933d-window.json.gz) · [Contrôle](../../scripts/unified/readiness/window-results.mjs) · [Fiche HID](distillation/DICO.md) · [État des chantiers](U932-suivi.md)

**DICO ouvert. Deux niveaux sur six en ordre courant.** La réouverture récupère une lecture et un niveau dans le contrôle à ordre opposé. La relance systématique obtient les mêmes trajectoires. L’apport de la distinction contextuelle reste à établir hors de cette situation.

## Résultats natifs de développement

| Condition | Niveaux /6 | Gestes | Transitions | Enquêtes | Sondes | Vérifications |
|---|---:|---:|---:|---:|---:|---:|
| K sans cours | 0 | 2 | 24 440 | 3 | 2 | 115 |
| K+ sans nouveau calcul | 2 | 21 | 97 445 | 10 | 21 | 640 |
| Observation sans droit de rouvrir | 2 | 21 | 138 500 | 10 | 21 | 641 |
| Règle contextuelle | 2 | 21 | 162 701 | 9 | 21 | 637 |
| Relance systématique unique | 2 | 21 | 162 701 | 9 | 21 | 637 |
| Liaisons directes, même règle | 2 | 21 | 159 344 | 9 | 21 | 448 |
| Nouvelle instance | 2 | 21 | 162 701 | 9 | 21 | 637 |
| Ordre opposé, sans autorité | 0 | 8 | 32 126 | 4 | 8 | 221 |
| Ordre opposé, règle contextuelle | 1 | 22 | 126 529 | 6 | 22 | 482 |
| Ordre opposé, relance systématique | 1 | 22 | 126 529 | 6 | 22 | 482 |

Les dépenses couvrent plusieurs niveaux, avec les compteurs ordinaires réinitialisés uniquement au crédit. Le maximum de branches est de 24 dans les bras instruits avec index et de 15 pour le raccordement direct. Les 696 commandes des 19 parcours sont vérifiées. L’archive contient les quittances, propositions, engagements et retours. Les témoins avec et sans cours retrouvent les trajectoires et les preuves de U924b. Le redémarrage retrouve les preuves du traitement.

## N1 · Quelle différence avant choix ?

Au geste 16 en ordre courant, le modèle constate à la fois la disparition du contour attendu et le retour de **huit marques en quatre groupes antérieurs**. La règle de comparaison et l’autorisation unique sont enseignées. Les positions, effectifs, correspondances et l’occasion de réemploi sont reconstruits. Le geste 17 change alors que les deux versions disposent encore de cinq sondes, une enquête, 12 018 tests et 225 834 transitions. Le témoin choisit la restriction en (16, 3). Le traitement réinterroge (14, 29). Le nouveau contour entoure bien l’objet. La population d’hypothèses reste à 32. Après douze sondes au niveau 3 le lecteur s’arrête. La dépense augmente de 65 256 transitions sur le parcours par rapport à la référence inchangée. Une nouvelle mesure ne justifie pas ce coût à elle seule.

En ordre opposé, la première rupture se situe au geste 6, avec sept sondes, une enquête, 12 122 tests et 271 994 transitions dans les deux bras. Après la disparition du contour à 5, le traitement reprend (49, 38) à la place de (37, 3). Le signal revient, sans réduction des huit hypothèses. Le crédit arrive au geste 10, sur un autre objet. Deuxième réouverture après 16, signal retrouvé à 17, 16 hypothèses conservées. La dernière alerte, au geste 22, ne trouve plus de sonde disponible. Le calcul sans autorité conserve la capacité de détecter ce type de retour. Les propositions et dépenses aux préfixes précédant les deux premières divergences sont appariées.

## N2 · Sens général et audit inverse

Un dispositif de lecture peut devenir momentanément muet quand une autre caractéristique de la situation change. À la montée, séparer l’accessibilité d’une observation et son pouvoir de départager les hypothèses. À la descente, ne rouvrir qu’une possibilité encore finançable et encore pertinente. Le témoin qui relance sans tenir compte des marques réussit tout autant. En laboratoire il reste à produire une situation où une fausse marque gaspille le dernier essai et une autre où la mesure redevient utile sans marque.

AS66 9/9 en 66 gestes, HOLE 6/6 en 77, REWI 6/6 en 29 sous les trois conditions. Aucune lecture du nouveau témoin dans ces trois départs et identité intégrale des preuves avec la référence. Ni bénéficiaire ni interférence observés. Ces absences ne permettent pas de savoir si un analogue non retrouvé aurait pu aider. La lacune ouverte sur le départ source reste la distinction entre les deux réponses d’une expérience collective après disparition de son effet.

## N3 · Réouverture d’une enquête

L’autorisation change le choix du raisonnement suivant, sans créer de loi supplémentaire ni de savoir durable. Le test réflexif sur la réactivation d’une prémisse et le contre-exemple d’un signal étranger au besoin restent ouverts. Distinguer la présence de la prémisse, l’autorité de l’utiliser et le solde nécessaire à la vérification. [PC6 à PC9](U931-etat.md). Aucun changement du défaut et aucune extension des entrées de K.

## Contrôle d’intégrité

Une première tentative avec un interpréteur partagé a été écartée au rejeu. U933b a ensuite échoué au chargement du script avant toute exécution, en raison d’une sortie de fonction au niveau du module. U933c isole les processus et place la sortie dans sa fonction. Les conditions et la chambre ont la même empreinte. Aucun résultat de ces deux tentatives n’entre dans l’archive. Le vérificateur respecte l’absence du champ facultatif de réouverture dans une réponse passive. Les pièces brutes sont conservées.

~~~sh
node --test tests/unified/reversal-window.test.mjs
node scripts/unified/readiness/window-results.mjs
~~~
