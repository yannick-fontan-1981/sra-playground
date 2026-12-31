# U745e · Confirmation après redémarrage sur deux conventions

[Protocole avant tirage](U745-protocole.md) · [Révision M3](U745d-retention.md) · [Reçus et coûts](evidence/U745e-confirmation.json.gz) · [Appariement](../../scripts/unified/continuing-pairs.mjs)

**Le réemploi cumulé permet de réussir les deux vues de 81 situations sur 120, contre 28 à froid.** 56 gains et 3 pertes sur ce critère. Le quatrième type de dessin bénéficie du parent sans aucun spécialiste de ce type. La composition au sein d'une scène reste fragile. Il s'agit de la confirmation C réservée lors du gel, désormais exposée. Les descriptions possibles, leurs attributs et le calcul des ressources ont été fournis. Les conjonctions, les polarités et les restrictions ont été apprises sur d'autres épisodes. V4 dans cette classe contrôlée, aucune qualification native.

## Dénominateurs et résultats

Deux conventions tirées, 60 bases chacune, deux apparences par base. La clé indépendante est le couple convention et base locale. Le champ historique `summary.bases` compte les 60 noms de gabarits distincts, réutilisés sous les deux conventions. Le script d'appariement contrôle la présence exacte des deux vues et les ouvertures de chaque bras. L'ordre inverse retrouve les 240 mêmes parcours pour M3. Il ne double pas la taille de l'épreuve. 103 situations sont réalisables sous connaissance parfaite.

| Famille | Réalisables /24 | Deux vues à froid | Deux vues M3 | Une seule vue M3 | Crédits M0 /48 | M2 /48 | M3 /48 |
|---|---:|---:|---:|---:|---:|---:|---:|
| Appui | 20 | 5 | 18 | 0 | 18 | 32 | 36 |
| Lecture différée | 20 | 8 | 18 | 0 | 19 | 32 | 36 |
| Outil | 21 | 6 | 19 | 0 | 21 | 34 | 38 |
| Quatrième dessin | 21 | 5 | 19 | 0 | 16 | 34 | 38 |
| Plusieurs rôles | 21 | 4 | 7 | 7 | 14 | 18 | 21 |
| Ensemble | 103 | 28 | 81 | 7 | 88 | 150 | 169 |

| Contrôle | Deux vues /120 | Crédits /240 | Commandes |
|---|---:|---:|---:|
| Froid, répétition, cache seul, premier choix, sans droit ou sans mémoire | 28 | 88 | 899 |
| Règle fixe de ressemblance | 35 | 84 | 890 |
| M1 | 42 | 106 | 952 |
| M2 | 72 | 150 | 1 041 |
| Incidence la plus récente seule | 43 | 109 | 962 |
| Spécialisations séparées | 61 | 131 | 1 024 |
| Parent seul, sans sources | 79 | 166 | 1 111 |
| Parent mélangé | 36 | 98 | 915 |
| M3, même calcul direct, registre plat ou ordre permuté | 81 | 169 | 1 117 |
| Liens mélangés | 33 | 94 | 900 |
| Polarité opposée | 31 | 67 | 871 |

Le retrait du droit d'utiliser M3 conserve le calcul, les candidats et la préférence sur les 127 premières divergences. 93 gains et 12 pertes par présentation. Face à M2, 19 gains sans perte. Face aux spécialisations séparées, 39 gains et une perte. Le contrôle direct équipé des mêmes connaissances retrouve les décisions. La causalité porte sur les relations transférées. Le résultat ne démontre aucun avantage propre au registre pour les exécuter.

## Les pertes et la limite de composition

Les trois pertes sous les deux apparences sont la lecture 9 dans les deux conventions et la composition 3 dans la convention 1. Sur les 12 pertes par présentation, 10 viennent d'une inversion à image identique. Deux concernent la même composition à deux dépenses. Les identifiants, étapes et commandes sont dans `verdict.comparisons['cold-three']`.

Sur les 71 présentations sans crédit, 34 étaient impossibles. Vingt autres s'interrompent après épuisement dans une inversion. Les 17 restantes sont toutes réalisables et s'arrêtent après deux gestes dans des compositions, dont quatre avec inversion. Le premier paiement a exigé une seconde commande. Dans `claim-budget.mjs`, la durée minimale constatée en cours de partie prend alors le dessus sur tous les délais par rôle, y compris les règlements en un geste. Le modèle conclut à tort que l'échéance est impossible. L'expérience suivante doit ne changer que cette portée, garder les autres hypothèses et mesurer les pertes éventuelles face à la simple borne d'un geste.

## Coûts et reproduction

M3 rencontre 1 188 occasions, 717 choix avec concurrence et 564 sélections enrichies. 677 prévisions justes sur 717 mesurables, 169 crédits sans mesure terminale. 5 594 développements, 903 recherches, 600 978 arêtes ou contrôles. À froid, 2 375 développements et 266 416 arêtes. Temps CPU M3 de 6 000 ms contre 4 844 à froid et 5 579 au direct. Médiane 3,14 ms, p95 6,09 et maximum 21,77 sur les cycles mesurés. Maximum du temps de décision seul, y compris les abandons, 40,96 ms. Pic de mémoire 267 272 Kio. M3 coûte déjà plus cher en usage. Aucun nombre de réemplois ne permet d'amortir son acquisition en temps selon ce relevé. Son intérêt mesuré concerne la résolution.

Sur les 25 bras, les deux conventions et les deux ordres, 100 processus, 12 000 épisodes et 48 880 gestes rejoués. Au plus 28 branches, aucune coupure ni recouvrement des signatures sources contrôlées. Node 24.22.1. Tirage U745a `559c38edfb84d04a8ae9caeabe8dd92e0787c3eb`, exécution U745r `bba1e7c094212632f0928993008870fa9a2b7131`, contrôle hors ligne U745d `c28cc748fe74d475d1bbf26f7ecb3a24d94959a8`. Les deux premières commandes suivent les trois étapes précédentes dans une copie sans archive de confirmation. Les deux dernières relisent les preuves livrées.

```sh
node scripts/unified/continuing-study.mjs ../u-lab/U745 confirmation
node scripts/unified/continuing-verdict.mjs confirmation ../u-lab/U745
node scripts/unified/continuing-verdict.mjs confirmation
node scripts/unified/continuing-pairs.mjs
```

Aucune donnée du jury, aucun nouveau droit, aucun changement du défaut.
