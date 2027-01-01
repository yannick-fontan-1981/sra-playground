# U759c · Six parcours complets reconstruits, 34 laissés au pilote

[Gel](https://github.com/yannick-fontan-1981/sra-playground/commit/471acbd728edd1bb9d9d747b6b0855fc7d4c4210) · [Lecture K](U759-portee.md) · [80 parcours F et leurs rejeux](evidence/U759c-relay.json.gz)

Les deux configurations F reprennent à l'ouverture [les lecteurs de U759b](../../scripts/unified/scope-relay.mjs). Au premier refus d'agir, le pilote témoin reprend définitivement au même solde de gestes. Aucun souvenir n'est transmis. Le rejeu des 14 162 commandes conserve les mêmes résultats avec la restriction locale des pertes et avec l'abandon de leur propagation collective.

| Sur un passage | Jeux | Niveaux | Gestes K | Gestes de secours | Total |
|---|---:|---:|---:|---:|---:|
| A | 10/10 | 80/80 | 0 | 4 165 | 4 165 |
| B | 30/30 | 190/190 | 483 | 2 433 | 2 916 |
| Ensemble | 40/40 | 270/270 | 483 | 6 598 | 7 081 |
| H intact | 40/40 | 270/270 | 0 | 7 078 | 7 078 |

K prend en charge 38 crédits sur 270. Tous les jeux dans lesquels il agit sont menés à terme sans intervention du secours. Les 34 autres se terminent par 232 crédits historiques après abstention initiale. **Aucune reprise en milieu de parcours.** La possibilité du relais après un geste autonome reste éprouvée dans [U756c](U756-apparence.md). Aucune acquisition entre jeux. Ces 40 départs de développement ne mesurent aucun gain indépendant.

| Jeu porté entièrement par K | Crédits | Gestes K | Gestes H | Première commande différente |
|---|---:|---:|---:|---|
| AMZE | 6 | 34 | 34 | aucune |
| CAVA | 6 | 86 | 84 | 16 |
| DNOI | 6 | 59 | 59 | 4 |
| SB26 | 8 | 125 | 124 | 10 |
| SYME | 6 | 78 | 78 | 2 |
| ZIPP | 6 | 101 | 101 | 40 |

Le pilote H conserve l'avantage de trois gestes. Chaque passage F compte trois undo, aucun reset. Maximum 29 branches dans les relevés communs. Les compteurs de décision de F ne couvrent pas tout le travail interne de H. Temps par départ, médiane 12,37 s, p95 91,54 s, maximum 109,78 s incluant les contrôles. CPU des processus de campagne pour les deux séries 227,13 et 225,55 s, pic mémoire 1 125 440 Kio dans la première. Exécutions concurrentes, pas d'attribution de vitesse. Le jury et le pilote ordinaire restent inchangés.

## Reproduire

Sous Node 24.22.1, lancer les parcours depuis le gel propre puis utiliser le [vérificateur](../../scripts/unified/scope-relay-verdict.mjs) depuis la remise avec une destination absente. Sans argument le vérificateur relit l'archive.

```
node scripts/unified/scope-relay.mjs ../u-lab/U759-live model,simple 4
node scripts/unified/scope-relay-verdict.mjs docs/unified/evidence/U759c-relay.json.gz ../u-lab/U759-live
node scripts/unified/scope-relay-verdict.mjs
node --test --test-concurrency=2 tests/unified/common-scope-fallback.test.mjs tests/unified/common-scope-verdict.test.mjs
```

Les quatre contrôles ciblés ont aussi été exécutés dans la série commune de dix tests. Prochaine question, reconnaître depuis les pixels à quel moment un mobile peut ou doit devenir un appui pour un autre.