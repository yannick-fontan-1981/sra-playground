# U758b · Ce que vérifie le retour par un second signe

**124 couples sur 160** réussissent dans les deux apparences. En retirant toute prévision d'une autre arrivée, 84 couples. Le premier projet avec la même simulation obtient exactement les mêmes succès que K et dépense 104 gestes de moins. Le bénéfice vient de la construction des trajets. Le classement plus élaboré ne fait gagner aucun cas supplémentaire dans ce test.

[Protocole](U758-protocole.md) gelé à `ee81072ef004a11ab663bdd99303660d773d8698` avant tirage. C inédit à l'exécution, exposé dès le dépouillement. Le graphe détaché, les hypothèses et les budgets par type de calcul sont identiques à [U757](U757-destination.md). Le mécanisme de correspondance et la possibilité d'un retour sont fournis. GSA a construit les appariements de sites, les prévisions concurrentes et les projets en jeu. Il n'apprend rien entre deux départs ici.

## Les comparaisons par paire

[5 120 épisodes et 27 952 gestes](evidence/U758b-trials.json.gz) en comptant les deux processus par condition. L'examinateur indépendant trouve 137 couples physiquement résolubles dans le budget, un autre avec un délai plus long et 22 sans chemin. Tous restent comptés. Quarante géométries, quatre lois corrélées par géométrie et deux présentations corrélées par couple. Les deux présentations ont le même résultat de résolution dans chacun des huit bras.

| Ressources de décision | Couples /160 | Présentations /320 | Gestes | Abstentions | Recherches | Développements | Transitions et contrôles |
|---|---:|---:|---:|---:|---:|---:|---:|
| Prévision retirée | 84 | 168 | 1 364 | 152 | 320 | 11 560 | 631 656 |
| Mesure sans droit d'agir | 84 | 168 | 1 364 | 152 | 320 | 11 560 | 1 519 788 |
| Position mise à jour | 108 | 216 | 2 016 | 104 | 320 | 11 560 | 1 966 310 |
| Sens observé projeté | 112 | 224 | 1 680 | 96 | 380 | 16 270 | 2 176 928 |
| Réciproque envisagée | 124 | 248 | 1 914 | 72 | 395 | 16 111 | 3 310 838 |
| Premier projet | 124 | 248 | 1 810 | 72 | 396 | 16 415 | 2 893 608 |
| Direct ou permutation | 124 | 248 | 1 914 | 72 | 395 | 16 111 | 3 310 838 |

La position seule gagne 24 couples et n'en perd aucun face au retrait. Le sens observé gagne ensuite quatre couples, sans perte. La réciproque en gagne **13 et en perd un**, sur autant de géométries distinctes, face au seul sens observé. Le modèle complet gagne 40 couples sur 27 géométries face au retrait total sans perte. La mesure sans influence reproduit les gestes du retrait. Le calcul direct reproduit même les empreintes des raisonnements. La permutation avec duplication ne change aucun geste. Le premier projet modifie 90 parcours à ensemble de réussites identique.

| Géométrie ou loi | Dans le budget | Sans prévision | Position | Sens observé | Avec réciproque |
|---|---:|---:|---:|---:|---:|
| Renvoi en amont | 30 | 20 | 20 | 20 | 29 |
| Raccourci | 40 | 20 | 40 | 40 | 40 |
| Contournement | 37 | 24 | 28 | 32 | 35 |
| Troisième marque ambiguë | 30 | 20 | 20 | 20 | 20 |
| Deux sens | 40 | 2 | 14 | 16 | 29 |
| Aller seul | 17 | 2 | 14 | 16 | 15 |
| Retour seul | 40 | 40 | 40 | 40 | 40 |
| Aucun lien | 40 | 40 | 40 | 40 | 40 |

Les quatre premières lignes et les quatre dernières décrivent les mêmes 160 couples. Les 13 gains de l'hypothèse inverse sont tous sur la loi réciproque. La seule perte est une liaison à sens unique avec un contournement praticable.

## Une hypothèse utile, souvent fausse

Sur les 320 présentations, le modèle a tenté 60 retours supposés, dont 30 vérifiés et 30 démentis. La symétrie constitue une possibilité à comparer. Elle ne permet pas de déclarer la loi vraie. Sur les 182 déplacements physiques vers le second signe, 142 sont anticipés comme alternatives puis identifiés correctement. Les 40 autres sont tous dans la famille à trois marques, où le lecteur exige une correspondance unique. Sur 285 lectures effectivement engagées, aucun site faussement attribué. Ce dernier ratio est conditionnel à la sélection d'une alternative. Il exclut précisément les 40 déplacements les plus difficiles.

- Présentation 0. Au troisième geste, le mobile est transféré en amont. Le sens déjà observé ne fournit plus de voie au bout de quatre gestes. L'hypothèse inverse permet un cinquième clic (40, 16), puis le retour est vérifié au geste 7. Résolution en neuf gestes, neuf disponibles à la fin.
- Présentation 194, géométrie 24, aller seul. À préfixe commun de quatre gestes, K clique en (24, 25). Au geste 7, le retour attendu échoue. K identifie l'arrivée locale et retire l'hypothèse. Les trois gestes restants sont insuffisants. Le témoin clique en (32, 33) au geste 5 et termine en utilisant exactement les dix gestes. Conserver le détour tant qu'il est le seul projet garanti est une prochaine hypothèse testable.

## Coût, contrôles et limites

K a atteint 21 branches au maximum, sans coupure de largeur ni adresse physiquement invalide. Premier passage, 19,030 s CPU, médiane 6,34 ms, p95 12,59 ms, maximum 111,77 ms, pic de 226 244 Kio. Second processus, 18,702 s CPU. Le premier projet consomme 17,062 puis 18,749 s CPU. Le gain en gestes est exact, les temps en concurrence ne permettent pas de conclure à une accélération. Mesures détaillées par condition et par base, mouvements physiques et premières divergences dans le [bilan apparié](evidence/U758b-verdict.json.gz).

```
node scripts/unified/paired-surface-study.mjs draw ../u-lab/U758-trials.json.gz
node scripts/unified/paired-surface-verdict.mjs docs/unified/evidence/U758b-verdict.json.gz
node --test --test-concurrency=2 tests/unified/common-paired-surface.test.mjs tests/unified/common-paired-surface-proof.test.mjs tests/unified/common-distributed-contact.test.mjs
```

Première commande sur la révision gelée, enregistrement recopié et vérifié à l'identique. Vérification de l'archive fournie avec [le programme hors ligne](../../scripts/unified/paired-surface-verdict.mjs) sans argument. Huit tests ciblés réussis. Les temps d'une nouvelle expérience ne peuvent reproduire l'empreinte de l'enregistrement. Les ouvertures naturelles réservées restent fermées. La famille de problèmes est construite pour éprouver une hypothèse, sans qualification V5 ni promotion.
