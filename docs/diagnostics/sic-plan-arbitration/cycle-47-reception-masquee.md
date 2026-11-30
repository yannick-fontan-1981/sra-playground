# Prouver le déplacement d'une caisse sur une plaque masquée

Dans l’arène à caisse unique porte, porte, plateforme du [scellement des trois passages](cycle-46-scellement-trois-passages.json), le premier geste de poussée ouvre réellement la porte. La forme visible du chargement est exactement celle de la case de départ. La nouvelle observation perd cependant la marque de couleur de la plaque occupée. Le moteur la demandait encore comme condition de la reconnaissance du déplacement.

Le candidat rattache la charge à la plaque de destination déjà visible dans l’observation juste avant la poussée. Il exige la même marque sur les deux cases dans cette observation, le motif chargé identique après le déplacement et le retour associé du circuit. Une couleur différente explicitement visible invalide toujours ce rapprochement.

## Rejeu au même budget

Le candidat testé est `97c886b1`, la référence `bad0d9b4`. Les neuf départs restent bornés à 108 opérations et 100 secondes actives, avec undo et reset disponibles. [Reçus appariés](cycle-47-recu-reception-masquee.json)

Le score passe de **7/9 à 8/9**. Le cas porte, porte, plateforme à caisse unique termine en **69 gestes**. Le partenaire franchit le premier passage au geste 12, le deuxième au 28 et le troisième au 34. La référence épuise le budget sans atteindre le premier appui sûr. Le cas plateforme, porte, porte à caisse unique reste ouvert, avec un premier franchissement tardif au geste 76.

## Relier la preuve à l'effectif complet

L’audit repart des 128 niveaux archivés et des 831 paires de jalons. Pour chaque rapprochement, il filtre les 46 trajectoires synthétiques gagnantes conservées par la liste complète des rôles présents, y compris les acteurs immobiles dans un intervalle. Les témoins plus anciens sont comptés à effectif identique si leur arène archivée le confirme. [Frontière de transfert par jeu et par effectif](cycle-47-frontiere-transfert.json)

| Rôles présents | Niveaux | Paires de jalons | Correspondances projetées | Avec les mêmes rôles présents |
| --- | ---: | ---: | ---: | ---: |
| Deux | 48 | 287 | 13 | 8 |
| Trois | 40 | 299 | 12 | 0 |
| Quatre | 40 | 245 | 8 | 0 |
| Total | 128 | 831 | 33 | 8 |

Les 33 rapprochements projetés et les huit à effectif identique restent des résultats locaux. Le calcul n’a trouvé aucun enchaînement complet des 128 niveaux. Les arènes à deux acteurs ne suffisent pas à valider les 80 niveaux à trois ou quatre acteurs. Dans le groupe le plus fréquent encore sans témoin à effectif identique, 24 paires mettent en jeu Guerrier, Magicien et Barde, deux rôles déplacés, un changement de pression et un changement de ressource. Le relevé provient des archives. Aucun des niveaux SS10–SS25 n’a été exécuté.

Les témoins à effectif exact gagnent avec Guerrier, Magicien et Barde en 15 gestes, avec Marchand ajouté en 21 gestes et avec Voleur ajouté en 18 gestes. Ils ne donnent encore aucune des signatures ciblées dans ces effectifs. [Reçus des trois témoins](cycle-47-recu-effectifs.json)

Deux nouvelles arènes gardent Guerrier, Magicien et Barde et combinent le déplacement d’une caisse avec la pression et un effet distant. Dans la première, le Magicien doit rester immobile sur une entrée du circuit pendant que le Barde passe. Dans la deuxième, le Magicien et le Barde reçoivent tous deux le déplacement forcé. Le banc physique vérifie la défaite après libération prématurée et la victoire quand l’ordre est respecté. SIC gagne la seconde en 49 gestes et épuise les 80 gestes dans la première. Aucune paire archivée supplémentaire à trois rôles n’est attestée par cette victoire. [Reçus à effectif constant](cycle-47-recu-effectifs.json)

## Ce que SS01–SS09 ajoutent à la diversification

La lecture statique des neuf définitions recense 72 niveaux, dont 41 à un acteur et 31 à deux. Les cinq rôles existent en solo, et le Marchand est aussi associé à chacun des quatre autres. Ces neuf compositions d’effectif sont absentes des archives SS10–SS25. Le lot contient notamment 33 niveaux avec miroirs déclarés, 37 avec circuits et 8 avec plateformes. Il fournit donc des contrôles complémentaires de perception et de raisonnement pour le banc de non-régression. Il y a eu zéro rejeu de ces 72 niveaux dans ce recensement. [Inventaire SS01–SS09](cycle-47-ss01-ss09-inventaire-statique.json)

## Reproduction

```sh
node scripts/measure-sic-staged-loads.mjs native cas.json docs/diagnostics/sic-plan-arbitration/cycle-46-scellement-trois-passages.json gate-gate-platform-reuse 97c886b17762549ff350932652124d3ead74c60e
node scripts/audit-sic-transfer-frontier.mjs frontiere.json profils45 profils46 profils47 profilsEffectifs
node scripts/audit-sic-ss01-ss09-static.mjs inventaire-anterieur.json
```

Les dossiers de profils sont issus des relectures synthétiques `native` avec le chemin de profil en dernier argument. Pour les effectifs, les identifiants et la révision sont donnés dans le reçu des témoins. La commande `scripts/measure-sic-shared-held-arrivals.mjs native` utilise le scellement des appuis collectifs du cycle 37 et écrit les profils sous `sic47-roster-profile-<identifiant>.json`. La commande `scripts/measure-sic-exact-roster-load.mjs` écrit ses témoins sous `sic47-specific-profile-<identifiant>.json` quand ce chemin est fourni en dernier argument. L’audit exige que leurs reçus correspondent à ceux du lot publié. TypeScript et sept tests ciblés passent.
