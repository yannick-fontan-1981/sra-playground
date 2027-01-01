# U807b · Un seul participant à commander peut suffire

[Protocole](U807-protocole.md) · [Gel](https://github.com/yannick-fontan-1981/sra-playground/tree/8dc97fb818fb284094d057a5f34d3ac53bd3f658) · [240 parcours](evidence/U807b-steering.json.gz) · [Vérification](../../scripts/unified/steering-verdict.mjs) · [Registre](distillation/registre.md)

Le relais F10 termine les 40 jeux ouverts, comme H et F9. Sur 270 niveaux, **90 sont menés à terme par K7 et 180 par le spécialiste**. K7 en gagnait 95 isolément. Le relais lui retire l'initiative sur quatre départs risqués. Aucune commande de H ne sert à K. Les six conditions sont jouées séparément depuis les mêmes départs, avec un contrôle des 42 627 gestes au total. Aucun effet sur le pilote de référence ou le panel masqué.

| Condition | Jeux | Niveaux | Crédits K | Crédits H | Parties K seules | Mixtes en gestes | Gestes de K + H |
|---|---:|---:|---:|---:|---:|---:|---:|
| Prudente | 40 | 270 | 60 | 210 | 9 | 1 | 1 424 + 5 676 |
| Conjointe | 40 | 270 | 74 | 196 | 10 | 2 | 2 200 + 4 960 |
| Sans autre mobile | 40 | 270 | 74 | 196 | 10 | 2 | 2 200 + 4 960 |
| Contraste immédiat | 40 | 270 | 82 | 188 | 11 | 2 | 2 587 + 4 581 |
| Un participant, F10 | 40 | 270 | 90 | 180 | 12 | 2 | 2 999 + 4 179 |
| Tardive | 38 | 258 | 95 | 163 | 12 | 6 | 3 277 + 3 584 |

La règle est conditionnelle aux propositions exposées comportant une observation datée et un engagement au-delà d'une simple enquête. Sur 40 départs, 18 offres initiales, quatre cessions préalables, douze parties intégrales par K et deux passages de main. Les 26 autres parcours reviennent à H dès le premier geste. A apporte 38 crédits de K et 42 de H en 4 204 gestes. B apporte 52 et 138 en 2 974 gestes. Trois annulations et aucun redémarrage dans F10.

## D'où viennent les 22 responsabilités supplémentaires par rapport à F9

Le changement de version de K6 à K7 avec la règle conjointe maintenue confie à K les six premiers niveaux de [SS03](distillation/SS03.md). Sur [SS02](distillation/SS02.md) la première commande différente arrive au geste 10, de 3 à 1, à coût et à responsabilité constants. F9 comptait 68 crédits de K et 7 158 gestes toutes décisions confondues, la règle conjointe avec K7 donne 74 et 7 160.

Lever la restriction sur les effets secondaires laisse à K les huit niveaux de [SS05](distillation/SS05.md). La décision lui appartient dès le geste 1, le premier écart d'action arrive seulement au deuxième. Sur [SS04](distillation/SS04.md) l'observation discriminante est aussi différée. L'interaction des deux assouplissements vaut 90 − 82 − 74 + 74 = **8 crédits de K**, tous sur SS04, et dix gestes de plus. L'interaction sur les niveaux effectivement gagnés vaut zéro. F10 termine en 7 178 gestes contre 7 078 pour H intact.

K cède la main au septième niveau sur SS03. Sur SS10, K joue cinq gestes puis H en joue 619 et obtient les huit crédits. Aucune nécessité de ce préfixe établie. Les parcours antérieurs dont ni la trajectoire ni les auteurs ne changent restent dans le registre avec leur attribution d'origine.

## Limite de la reprise tardive

Sur SS06, H consomme 32 gestes au deuxième niveau en partant de son ouverture. Dans le bras tardif, K a consommé 11 des 42 gestes de ce niveau et laisse une image absente du trajet de H. Les 31 gestes restants sont dépensés sans crédit. Sur SS08, le quatrième niveau dispose encore de 22 gestes au lieu des 46 employés par H depuis le départ de ce niveau. Les trois premiers niveaux seulement sont acquis. Le geste de cession, la position et la mémoire de H ont changé ensemble. Déduire la cause du seul nombre de gestes restants serait abusif. Un contrôle sur préfixe fixé avec et sans conservation de l'expérience est nécessaire.

La condition restrictive protège ces deux parcours. Elle retire également un crédit possible à K sur SS09, où H réussit en reprenant le deuxième niveau. Sur SS18 les quatre gestes initiaux de K peuvent être évités sans perte. La règle ne démontre pas une estimation générale de la possibilité de reprise.

## Coûts et reproduction

F10 a débité 1 226 108 développements, 17 798 195 transitions et 387 recherches de chemin dans les relevés du modèle, au maximum 29 branches. Au seul choix initial de responsabilité, p95 de 0,047 ms, hors proposition. Temps CPU cumulés des exécutants 391,829 s et des processus de secours suivis 164,732 s. Ces montants comprennent le dispositif de mesure, sur machine partagée. Les conditions ne démontrent aucun gain de vitesse globale.

Après la génération décrite dans le protocole, créer une seule fois l'archive absente avec `node --max-old-space-size=8192 scripts/unified/steering-verdict.mjs docs/unified/evidence/U807b-steering.json.gz ../u-lab/U807-matrix`. Pour revérifier l'archive publiée et les critères d'attribution, onze tests réussis sous Node 24.22.1, dont le rejet d'un faux effectif de participants même après recalcul de l'empreinte.

```sh
node --test --test-concurrency=1 tests/unified/common-steering.test.mjs tests/unified/common-initiative.test.mjs tests/unified/common-commitment-window.test.mjs tests/unified/common-steering-verdict.test.mjs tests/unified/common-initiative-relay.test.mjs
node scripts/unified/steering-verdict.mjs
node scripts/unified/distillation-register.mjs
```