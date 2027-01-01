# U797 · Ce que K savait avant chacune de ses commandes gagnantes

[Les dix parcours, par jeu et niveau](distillation/parcours.md) · [Registre de distillation](distillation/registre.md) · [Gel U795a](https://github.com/yannick-fontan-1981/sra-playground/tree/e2edb92f56f0d25547c1ad4a449b30913fd3143d) · [Archive U795b](evidence/U795b-native.json.gz)

## Trois dénominateurs

Les dix jeux de développement terminés par K totalisent 68 niveaux et 1 921 commandes. Les 16 niveaux franchis dans des parties inachevées de U795 ne font pas partie de ce décompte. La vérification des parcours complets porte sur 1 921 commandes sur 1 921. Cette proportion concerne le relevé des propositions et retours codés.

- 1 853 retours de la lecture retenue sont mesurables, 1 844 sont compatibles et neuf sont démentis. Les 68 crédits finaux n’apportent aucune image supplémentaire. Quatre lectures parallèles ont leur propre verdict.
- 328 décisions présentent plusieurs propositions finales. Une commande dont le choix final est unique peut aussi demander un travail de recherche, une enquête, le choix d’une affectation ou la vérification du projet restant.
- Un raisonnement peut être programmé en commun, instancié sur une partie, efficace par retrait sur la source et encore sans transfert indépendant. Les deux verdicts de chaque dossier portent sur la distillation. Aucun taux de généralisation ne se déduit des nombres précédents.

Sur les 777 commandes de U768, les sept correspondances ont été revérifiées au niveau de la commande, du besoin, des étapes du projet, des prévisions et des lectures. Six changements de largeur sur ZIPP figurent dans l’index. Sur les 1 144 autres commandes, l’examinateur reconstruit la proposition sur la seule preuve antérieure au geste puis la confronte séparément à la lecture. Il contrôle la reprise des suffixes, le refus d’inventer une image terminale et l’état à partir duquel le modèle repart. C’est une revue automatique hors pilote. Elle ne fabrique pas une nouvelle modélisation pour chaque image et ne remplace pas un test de causalité.

### Quand deux causes restent compatibles

[FT09 · 75 commandes](distillation/FT09-suite.md). La [version U771](distillation/FT09-gestes.md) et la suite courante divergent à la commande 63 après 62 gestes identiques. La version courante est celle de U774. Au geste 63 le modèle propose le clic (54,40) et prévoit un changement du site 20. L’hypothèse qui ne changerait rien est contredite, les portées locale et mixte restent compatibles. Au geste 64 l’ambiguïté demeure. Le geste 65 modifie deux sites et ne laisse subsister que la portée mixte parmi celles représentées. Un lecteur parallèle n’avait pas pu interpréter le geste 63.

**Remontée.** Un effet mesuré peut réfuter une famille tout en laissant deux causes indiscernables. Conserver séparément la prémisse qui motive le geste et les explications compatibles. **Retour.** Révision du sens et de la portée à l’intérieur de la partie, avec six nouveaux projets et 69 contrôles intermédiaires. Le [dossier FT09](distillation/FT09.md) distingue le retrait, le témoin direct et les limites des contrôles en C.

### Quand le déplacement est exact et la conséquence incomplète

[SS07 · 567 commandes](distillation/SS07-suite.md). Sur quatre enquêtes, l’arrivée des acteurs est correctement anticipée. Le modèle n’avait pas projeté les changements matériels ou distants suivants. Les numéros sont locaux à la représentation du niveau.

| Geste | Site de l’enquête | Effet supplémentaire mesuré | Suite |
|---:|---:|---|---|
| 21 | 129 | Charge absente en 153 et appui en 152 | L’acteur utilise 152 au geste 25, le quitte au 26 |
| 216 | 133 | Occupation perdue en 145 et acquise en 147, mobile lié de 173 à 153 | Nouveau calcul des places depuis cet état |
| 354 | 195 | Disparition des deux menaces supposées en 249 et 270 | Révision du passage |
| 456 | 174 | Occupation perdue en 90 et acquise en 110 | Nouvelle répartition des moyens |

Il s’agit d’écarts observés après le contact. Ils n’identifient pas le mécanisme interne. Le lecteur reformule une destination après chaque écart. Sur 12 nouveaux projets, quatre cherchent une conséquence et huit un placement. Les 555 autres commandes revalident une suite. Au geste 523, le support 108 est masqué par une charge. La prévision locale garde ce support par hypothèse. La case redevient lisible au 524.

[SS02 · 502 commandes](distillation/SS02-suite.md). Huit projets et 494 poursuites. L’absence de concurrent au dernier choix coexiste avec des répartitions alternatives et des coupures dans la construction du projet. Les [retraits U794](U794-resultats.md) et le [changement de méthode U795](U795-resultats.md) localisent les effets respectifs sur le score et le calcul.

**Remontée.** Séparer la conservation d’une fonction de celle de son porteur. Sur les deux jeux, la lecture de K recense 32 nouveaux sites d’appui, 19 et 13. Le modèle prévoyait 31 de ces ajouts. Il n’a signalé que 28 confirmations de transformation dans son canal spécialisé. Une apparition dans l’état reconstruit et une transformation suffisamment identifiée pour l’apprentissage sont deux mesures différentes.

**Retour.** Les 32 sites sont utilisés ensuite par un acteur, puis laissés libres avec un appui toujours présent dans la lecture du modèle. Neuf sont également occupés par une charge. Ce constat porte sur les trajectoires choisies. Le fait de revenir sur un support ne prouve pas sa nécessité. Le prochain contrôle doit séparer appui réutilisable, support exigeant une occupation continue et remplacement du porteur réellement impossible. Voir [SS07](distillation/SS07.md) et [SS02](distillation/SS02.md) pour les responsabilités du spécialiste, les retraits et les transferts encore ouverts.

## Reproduction hors jeu

```sh
node scripts/unified/distillation-continuations.mjs
node --test tests/unified/common-distillation-continuations.test.mjs
```

Utiliser `--write` pour reconstruire les trois pages de gestes et leur index à partir des archives publiques. Aucun accès au jury ni changement de droits. Aucun effet de cette revue sur la campagne de relais U796.
