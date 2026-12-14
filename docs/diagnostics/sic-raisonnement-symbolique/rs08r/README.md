# RS-08R · Réattribuer un rôle à partir de son explication

[Protocole](PROTOCOLE.md) · [Essais sur UPST](interfaces.json) · [Parcours depuis L1](resultat.json) · [Calcul partagé](../../../../src/sic/inner-voice-role-transfer.ts)

**P08 devient le septième calcul partagé sur 32.** Une même opération est appelée dans deux familles pour proposer un essai après réattribution du rôle. La mesure concerne la mutualisation du code et des décisions observées. Elle ne démontre ni qu’une règle apprise dans un jeu a été transmise à un autre, ni un gain sur la règle directe aussi informée.

## Ce qui change

Un premier retour identifie la commande, le sujet et la zone de l’effet. Le moteur généralise les relations utilisées pour cet essai en remplaçant les objets par des variables. C20 ouvre la question d’une autre forme donnant accès à la même interface. La nouvelle scène doit fournir une seule liaison compatible pour la commande considérée. C24 exige les sources de l’effet. C13 compare les prévisions avant de choisir une expérience. Une autre commande peut fournir sa propre liaison unique.

- Le lecteur de clics établit que la commande vise un point et que ce point appartient à la région. Le calcul commun écarte une proposition qui laisse deux sujets possibles ou dont la commande manque la forme. Le lecteur vérifie le changement de la zone au retour.
- Le lecteur de mouvement établit la place, le trajet et le contour. La permutation doit avoir été observée et la trajectoire inverse doit être retrouvée indépendamment. Le relais peut reprendre les mêmes preuves. Le calcul local de réattribution et les demandes séparées de C20 et C24 ont été retirés du lecteur de projection.

Les faits physiques restent produits par les lecteurs. Le mécanisme partagé généralise la justification, cherche la liaison unique et vérifie la provenance. L’essai suivant peut encore échouer.

## Résultats

| Parcours | Gestes par niveau | Crédits | Usage de P08 |
|---|---|---:|---|
| UPST | 18 | 1 | Au L1, le geste 16 dépend du 15, puis le 17 du 16 |
| SS13 | 49, 115, 84, 32 | 4 | Geste 28 du L1, de la charge à l’acteur |
| SS15 | 45, 31, 68, 240 | 3 | Geste 46 du L4, de l’acteur à la charge, avec un effet d’échange du L1 |

Les huit crédits et les 682 gestes sont identiques aux témoins. SS15 L4 reste au plafond avec 44 répétitions et 40 gestes en continuation. Sur les deux parcours Sinking Star, les traces, les tickets et les séries sont conservés. L’ordre des deux questions C20 et C24 s’inverse sur les deux gestes étudiés. Les observations de projection, l’autorisation et les retours sont identiques octet par octet à [08Q](../rs08q/README.md). Les 30 contrôles de 08Q restent valides avec le nouveau code.

Sur UPST, le clic (21,11) modifie le rectangle vertical. L’essai (8,31) touche le rectangle horizontal. Ce second effet justifie à son tour l’essai (42,11). Les deux retours modifient la zone visée. Les retraits indépendants de la source initiale, du retour, de C20, de C24 ou de C13 font taire le lecteur sur chacun des deux gestes. Le registre des décisions rattache les trois règles aux **mêmes deux gestes**. Les replis locaux annoncés sont (21,10) puis (7,31). Le gain d’un geste mesuré en [07E](../rs07e/README.md) est historique et ne peut pas être réattribué à cette étape.

### Contre-épreuves

Sur les deux propositions réelles, déplacer la boîte en conservant son aspect ou ajouter une seconde région compatible sous le point produit quatre variantes synthétiques. L’ancien lecteur conserve les quatre clics douteux. Le lecteur commun choisit (11,31) ou (42,14). Une règle directe enrichie du même contrôle géométrique obtient les quatre mêmes choix. Ces variantes modifient la représentation lue, sans simuler un gain dans le jeu. Deux autres tests changent couleurs, dimensions, positions et commandes. Une contradiction interdit la liaison testée. Le rôle initial reste disponible.

### Contrôles et suite

Typage et 211 tests ciblés réussis. Contrôle de continuité sur les reçus archivés de 182 niveaux de 28 jeux. Aucun nouveau bilan des 111 jeux. Au geste 18 d’UPST, le moteur de compartiments intervient. Il reste à vérifier si les changements locaux ont créé la possibilité exploitée par cette stratégie. Sur SS15, le retour du geste 46 n’évite toujours pas les répétitions.

Depuis la racine, utiliser [observe.mjs](observe.mjs) avec le banc chronologique SIC actif pour UPST L1, un seul travailleur, et le banc de 08Q pour SS13 et SS15. Les reçus locaux sont sous `.sic-iv08/08R/start`, avec `RS_PROGRESS` égal au chemin du fichier UPST.jsonl ou du fichier de commandes .actions. [interfaces.mjs](interfaces.mjs) et [verify.mjs](verify.mjs) prennent `.sic-iv08` comme argument. La comparaison des commandes utilise les archives 07D et 08Q. Le témoin du lecteur antérieur est chargé depuis Git à 9eda5138. Le contrôle des projections réutilise [contrast.mjs](../rs08q/contrast.mjs) sur les observations identiques. Les trames détaillées restent locales.
