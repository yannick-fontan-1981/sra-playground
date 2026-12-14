# RS-08H · Réemployer un rôle pour éprouver un appui

[Protocole](PROTOCOLE.md) · [Moteur](../../../../src/sic/motion-transfer.ts) · [Résultats](resultat.json) · [Contrôle des tickets](verify.mjs) · [Retrait des preuves](contrast.json) · [Tests](../../../../tests/sic-motion-transfer.test.ts)

Parcours natifs de SIC depuis L1 sur `0283c84c0`, un travailleur par jeu, sans réinitialisation ni annulation. Les plafonds sont par niveau.

| Jeu | RS-08G | RS-08H | Cumul crédité | L3 |
| --- | --- | --- | ---: | --- |
| SS15 | 45 puis échec à 240 | 45 + 31 | 76 | échec à 240 |
| SS13 | 49 + 115 | 49 + 115 | 164 | échec à 240 |

Sur SS15, SIC conserve le rôle d’échange et celui de déplacement collectif appris au premier niveau. Sur la nouvelle image, la bordure et l’accent communs à la plaque et à la porte suffisent à envisager C08. SIC choisit ACTION2 au lieu de réétalonner avec ACTION1. Le geste 19 donne une observation d’ouverture sous appui. Au geste 20, une charge prend la place de l’acteur. Les passages des gestes 23 et 26 citent le retour du geste 19. Le jeu accorde le crédit au geste 31. Les 31 images de départ sont distinctes, contre 152 répétitions du même couple image et commande en 240 gestes auparavant. Le pilote expérimental avait déjà atteint ce niveau en 47 + 34 gestes.

Sur SS13, C08 est également envisageable. Le nouveau lecteur ne trouve aucun trajet initial au L2 et laisse agir le lecteur existant. Les traces restent identiques. Les deux L3 présentent plusieurs dépendances simultanées.

## Portée du résultat

Le [contraste](contrast.mjs) reconstruit le premier choix de L2 en rejouant les commandes enregistrées du L1. Sur SS15, retirer C08 ou une preuve de rôle fait disparaître la proposition du nouveau lecteur. Cela localise la différence de décision. Il reste à comparer des parcours complets avec les mêmes connaissances, notamment face à la règle directe enrichie qui faisait jeu égal au L1 de [08G](../rs08g/README.md). Le maintien des deux crédits de SS13 ne démontre aucun gain de transfert sur ce jeu.

Deux configurations transformées contrôlent le rôle des indices et les refus en cas d’ambiguïté ou de contradiction. Le typage, les 97 tests ciblés et les 182 niveaux archivés de 28 jeux passent. Les archives contrôlent la continuité. Aucune nouvelle campagne sur 111 jeux.

```powershell
$d = "docs/diagnostics/sic-raisonnement-symbolique"
node "$d/rs08h/verify.mjs" .sic-iv08
node "$d/rs08h/contrast.mjs" .sic-iv08
node --test tests/sic-motion-transfer.test.ts tests/sic-visible-motion-experiments.test.ts
node "$d/rs08e/archives.mjs" .sic-iv08/common-continuity
```

Les vérifications de parcours utilisent les reçus locaux capturés par la [sonde](observe.mjs).
