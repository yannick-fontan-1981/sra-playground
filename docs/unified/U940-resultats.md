# U940b · Évitement sans exposition à l’erreur

[Gel](U940-protocole.md) · [Hypothèses des autres lignes](U940-programme.md) · [320 épisodes](evidence/U940b-diversion.json.gz) · [Contrôle](../../scripts/unified/relational/diversion-results.mjs) · [Essai suivant](U943-protocole.md)

**Aucune réaction utile à une consommation inattendue n'est démontrée sur les passages récupérables.** Les 16 situations où la charge serait consommée malgré un détour praticable n'ont donné aucune tentative de dépôt. Dans neuf cas K franchit la coupure par le détour, dans sept cas il reste en échec. L'image initiale indique la présence du détour. Elle ne révèle pas la loi du dépôt.

| Situation construite | Succès par bras | Gestes par bras | Dépôts avant détour | Démentis de passage attendu |
|---|---:|---:|---:|---:|
| Passage créé, aucun détour | 8/16 | 252 | 8 | 0 |
| Charge consommée, aucun détour | 0/16 | 268 | 8 | 7 |
| Passage créé, détour visible | 9/16 | 288 | 0 | 0 |
| Charge consommée, détour visible | 9/16 | 288 | 0 | 0 |

Parmi les seize situations sans détour où la charge disparaît, sept donnent un pronostic explicite de support contredit par la lecture de mobilité. Sur ces sept, 102 commandes suivent encore. L'examinateur confirme l'absence d'issue dans ces mondes. K ne reçoit pas cette borne. L'écart de gestes observé entre les jumeaux après dépôt ne prouve donc aucune capacité à retrouver une solution.

## Comparaison et limites

Les cinq conditions ont émis chacune 1 096 commandes et terminé 26 cas sur 64, sans divergence de commande entre elles. Les 5 480 commandes ont été rejouées à partir des images reconstruites. Le calcul direct donne les mêmes traces que l'étude de l'engagement. Cette dernière consomme 429 757 développements, 334 recherches et 4 866 215 transitions, contre 469 349 développements à la référence et 429 493 au témoin payé. Maximum de 18 branches dans la condition étudiée. Vérifier une différence de travail n'établit pas une différence de réussite.

[Générateur de la série](https://github.com/yannick-fontan-1981/sra-playground/commit/9b4cfe86b779ebb9208e60be638208ecc272a41e). Les 32 géométries sont répétées sous deux lois. Les deux réussites d'un même couple sans exposition à la loi ne sont pas deux preuves distinctes d'adaptation. Les seize témoins de faisabilité après consommation avec détour ont un trajet constructif après le dépôt imposé au seul examinateur. Le prochain contraste fait apparaître le détour après le dépôt. Aucune mémoire exportée, aucun nouveau crédit natif.

~~~sh
node --test tests/unified/diversion-world.test.mjs
node scripts/unified/relational/diversion-results.mjs
~~~
