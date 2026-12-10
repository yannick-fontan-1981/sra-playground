# SIC clarity — lot 1 — point de reprise

## État sauvegardé

Validation de `f8a2d8497f18411e0ddcaf392e4929759abc5a15`, run [48466261560](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48466261560) : TypeScript réussi ; 65/66 tests réussis. Le seul échec est une assertion GORI qui omettait l'article dans « showed the motion ». Le producteur n'est pas modifié ; la regexp est corrigée dans le commit suivant. Aucun jeu natif n'a été lancé par ce run. Lire le nouveau run avant toute autre relance.

Producteur KLOT et inventaire sauvegardés : `a4b04c58bcd67a56ed9413f0be5b65265a28c10e`. La série suivante réunit les producteurs KLOT/GORI, les tests, l'extracteur, le viewer séparé et une demande Actions ciblée KLOT/GORI/REGN. Aucun texte n'est encore admis ; la requête de rejeu déclenche seulement les validations ciblées. Le SHA exécuté est celui du commit contenant cette demande et figure dans l'artefact. Lire le résultat du run existant avant toute relance.

Dernier point de reprise déjà poussé : `ea80cd6c222e0f4586f298737b35547cd61721df`. La sauvegarde suivante ajoute le producteur KLOT, ses contre-exemples et l'inventaire F des 18 jeux restants. Sources et tests sont préparés ; leur exécution reste ouverte. Voir [revue source](series-01-source-review.md) et [inventaire](remainder-inventory.md).

- Branche : `codex/sic-clarity-lot-1`.
- Base vérifiée : `main` `966661d1a2537918c5bb9be20f980efafdabd2ef`, PR #318 intégrée.
- Périmètre : KLOT, GORI, REGN en priorité ; puis CD82, DC22, ETAG, EVAS, FITE, FUIT, G50T, GIGO, HOLE, ISOS, KEYD, SB26, SP80, SS03, SS04, SWCH, THER, TU93.
- Dernière preuve native des trois priorités relue : F `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`, run `48395000648`. Les reçus indiquent KLOT 100 actions / 100 Why absents, GORI 46 / 32, REGN 132 / 2 ; total 134. Ce ne sont pas des mesures sur la branche de lot.
- Aucun rejeu du lot, aucune nouvelle admission et aucune nouvelle note à ce point. Les notes historiques restent liées à leur source et à leur périmètre par échantillons.
- Le runtime local est passé hors ligne pendant la préparation, avant les modifications. Les acquisitions et sauvegardes continuent par GitHub. Les contrôles natifs doivent être exécutés sur un SHA propre avant tout verdict de correction.

## Premiers défauts reliés à leur producteur

- KLOT : `src/sic/move-masked-pieces.ts` possède le choix, les positions prédites et la route complète, mais n'attache pas de `choiceRationale`. Le texte hérité explique parfois que le geste dégage la suite sans identifier la pièce ou l'espace qui sera réutilisé. Composer les phrases depuis ces faits, avant la commande ; conserver le texte hérité pour comparaison.
- GORI : `src/sic/animation-contact.ts` possède jauge, cible, visée, obstacles et portails évités, mais n'attache pas les Why/Check correspondants. Nouveau producteur propre à cette famille en préparation.
- REGN : A45 L4 expose un score brut au lieu du contact préparé ; A132 L6 compare deux nombres d'essais sans nommer les commandes. Les deux Why absents sont A83/A84 L5 (`sic_recheck_directional_controls`). Ces points touchent des producteurs communs : consigner les cas et tests pour l'intégration commune.

## Discipline de validation

Chaque Why, Check et Observed est comparé séparément à l'anglais hérité de la même action. Le blanc nécessite un texte exact relu, plus clair, fidèle, relié à des faits retenus avant le choix et aux retours réellement observés. Aucun blanc n'est accordé par réussite du jeu, identité de forme AST ou propagation entre champs.

Après une modification de producteur : figer le SHA, lancer depuis L1 avec un seul worker, garder les jeux en série, comparer les préfixes de commandes/retours et les limites aux reçus F. Les journaux complets restent en artefacts. Les changements de grammaire/rendu/producteurs communs sont des demandes d'intégration documentées.

## Prochaine action exacte

Achever les deux producteurs locaux KLOT/GORI et leurs tests, sauvegarder les sources sur cette branche, puis lancer les trois rejeux ciblés KLOT,GORI,REGN sur le SHA figé. Extraire les trois champs de chaque action, relire chaque niveau dans l'ordre, enregistrer les refus autant que les admissions et ouvrir les actions de préparation dans le viewer du lot. Ensuite seulement poursuivre la petite série CD82, DC22, ETAG.

Main, la campagne complète et le Site attendent le rapprochement des cinq lots.
