# U810b · La restauration entre dans la décision du relais

[Gel](https://github.com/yannick-fontan-1981/sra-playground/tree/c0f64a61d84d2bb010cab5f771768acd45c31ce2) · [Protocole](U810-protocole.md) · [K8](U808-resultats.md) · [F10](U807-resultats.md) · [Preuves](evidence/U810b-relay.json.gz) · [Contrôle](../../scripts/unified/secondary-relay-verdict.mjs)

Le relais F11 termine les **40 parties et 270 niveaux** de développement. Sur les 270, 92 sont remportés par K8 contre 90 en F10, 178 par H contre 180. Aucun gain sur le résultat de H. Les 80 parcours comparés aux deux variantes homologues de U807 totalisent 14 073 gestes contrôlés. Sur chacune, seule [SS03](distillation/SS03.md) change de parcours et d'auteur. L'écart de commande apparaît au geste 47, l'écart d'auteur au geste 275 quand K conserve la responsabilité du projet. La maîtrise du dernier niveau est celle mesurée en isolation. Aucun plan historique n'est fourni à K.

| Condition et population | Jeux | Niveaux | Crédits K | Crédits H | Gestes K | Gestes H |
|---|---:|---:|---:|---:|---:|---:|
| F11 sur A | 10/10 | 80/80 | 40 | 40 | 2 159 | 2 062 |
| F11 sur B | 30/30 | 190/190 | 52 | 138 | 1 060 | 1 914 |
| F11 ensemble | 40/40 | 270/270 | 92 | 178 | 3 219 | 3 976 |
| Reprise tardive sur A | 8/10 | 68/80 | 45 | 23 | 2 437 | 1 467 |
| Reprise tardive sur B | 30/30 | 190/190 | 52 | 138 | 1 060 | 1 914 |
| Reprise tardive ensemble | 38/40 | 258/270 | 97 | 161 | 3 497 | 3 381 |

Treize parties sont achevées entièrement par le modèle. H en mène 26 dès la première commande. La dernière, SS10, comporte cinq commandes de K avant les 619 de H. Tous ses crédits reviennent à H. Le témoin tardif conserve ses pertes de sept et cinq niveaux sur SS06 et SS08 par rapport au relais principal. La reprise tardive est à égalité avec sa propre version antérieure. Les cinq crédits supplémentaires qu'elle laisse à K ne justifient donc pas d'en faire la règle.

Les 7 195 gestes de F11 comprennent trois annulations et aucun redémarrage. Surcoût de 17 par rapport à F10 et de 117 par rapport à H. Les débits du modèle sont de 1 167 302 développements, 17 581 296 transitions et 376 recherches de trajet, avec 29 branches au maximum. Décision d'autorité isolée de la projection, p95 0,192 ms. CPU des travailleurs 305,574 s et 73,780 s supplémentaires dans les processus de reprise mesurés. La campagne utilise trois travailleurs contre quatre en U807. Aucune conclusion de vitesse.

Aucune admission indépendante, aucun passage au pilote par défaut. Les compétences pour lesquelles l'ancien moteur est encore seul à démarrer sur B motivent un examen des mesures disponibles avant la formulation d'un but, en conservant le cas des marques comme contre-épreuve.

Après la génération, la construction des preuves dans un fichier absent utilise `node --max-old-space-size=8192 scripts/unified/secondary-relay-verdict.mjs docs/unified/evidence/U810b-relay.json.gz ../u-lab/U810-matrix`. Relecture des archives de U807 et U810 et contrôle des déclarations par les tests, avec vérification du registre.

```sh
node --test --test-concurrency=1 tests/unified/common-steering-verdict.test.mjs tests/unified/common-secondary-relay.test.mjs tests/unified/common-column.test.mjs
node --test --test-concurrency=1 tests/unified/common-secondary-relay-verdict.test.mjs
node scripts/unified/distillation-register.mjs
```