# U756c · L'ancienne apparence aide-t-elle après la perte du mobile ?

Le [relais F](U753-relais.md) restait bloqué après une abstention tardive. Pour savoir si la seule perte d'une association l'expliquait, on conserve la signature d'un lieu présent et les propriétés qui précédaient des crédits distincts. Le code K a été gelé à `eff9ef79694c6a848d71536f8319bf68cebff4ca`, les préfixes à `d756822adfbe6e4aea2cb45b8d3f470613847b55`. Le contrôleur du relais `0c3abef6c9c846e4596045a17180ecc51aecf3e5` porte les mêmes réglages, après correction de la casse des identifiants refusés avant tout départ. Il est antérieur au mécanisme de U757.

## Comparaison appariée

Depuis la première image, aucun plan transmis. Le contrôleur K se prononce ou s'abstient avant le démarrage du bénéficiaire. À la première abstention, le budget de gestes restant est inchangé. Le secours démarre ses propres calculs. Les deux systèmes conservent leur comptabilité séparée. Un geste effectué par K n'est pas crédité à son successeur. Il est interdit de réexaminer le parcours passé pour constituer le message.

Les [240 parcours de K](evidence/U756b-native.json.gz) reproduisent exactement les gestes de U755, 5 jeux et 35 niveaux en 437 commandes dans chacun des six bras. Une seule abstention offre l'occasion d'une nouvelle reconnaissance. Le dessin observé avant trois crédits est de nouveau présent, mais son fond et une composante changent. Les deux contenus tiennent dans un même contrat de données qui ne peut coder ni adresse, ni identité du jeu, ni commande, ni ordre.

| Contenu calculé | Lecture du secours | Clic global 49 sur CAVA | Jeux A+B | Niveaux A+B |
|---|---|---|---:|---:|
| Apparence présente | Non | (27, 28) | 39 | 267 |
| Apparence présente | Oui | (27, 28) | 39 | 267 |
| Apparence associée au crédit | Non | (27, 28) | 39 | 267 |
| Apparence associée au crédit | Oui | (6, 21) | 39 | 267 |

[160 parcours et 28 192 commandes rejouées](evidence/U756c-relay.json.gz). Dans chaque condition, K gagne 35 niveaux en 437 commandes, le secours en gagne 232 en 6 611. Total 7 048 commandes, trois annulations, aucune réinitialisation. A 80/80, B 187/190. Aucun autre départ ne change de parcours entre ces quatre bras. Le délai court encore 13 gestes au moment du relais sur CAVA. Le premier changement intervient au neuvième geste du bénéficiaire. Les trois niveaux perdus face à [U732](U732-transmission.md) persistent. Le souvenir des propriétés antérieures est donc effectivement utilisé, sans bénéfice de résolution dans ce contexte.

Pour la dernière ligne, 29 branches K au maximum. Les durées des 40 parcours sont cumulées avec plusieurs travailleurs en concurrence. Temps médian 7,35 s par départ, p95 79,92 s et maximum 107,09 s. Coûts du contrôleur, du processus du secours et des rejeux dans l'archive. Les temps ne mesurent aucune accélération causale. Aucune promotion ni observation réservée. Le [progrès suivant](U757-destination.md) a demandé de corriger la perte de position avant la relève.

## Reproduction

```
node scripts/unified/recognition-trials.mjs ../u-lab/U756-native model,control,visible,direct,flat,permuted 4
node scripts/unified/recognition-verdict.mjs docs/unified/evidence/U756b-native.json.gz ../u-lab/U756-native
node scripts/unified/recognition-relay.mjs ../u-lab/U756-live visibledenied,visiblegranted,priordenied,priorgranted 4
node scripts/unified/recognition-relay-verdict.mjs docs/unified/evidence/U756c-relay.json.gz ../u-lab/U756-live
node --test --test-concurrency=2 tests/unified/common-late-relay.test.mjs tests/unified/common-recognize-again.test.mjs
```

Commandes de jeu sur les gels correspondants, dans des répertoires neufs, sous Node 24.22.1. Les vérificateurs sans argument contrôlent les archives présentes. 153 tests communs au premier gel, trois contrôles ciblés sur la reconnaissance et les résultats finaux.
