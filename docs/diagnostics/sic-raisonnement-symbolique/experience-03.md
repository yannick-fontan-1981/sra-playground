# SS11 · À quoi servent l’exploration et la mémoire ?

Les retraits sont effectués dans des processus indépendants sur le moteur de la [PR 335](https://github.com/yannick-fontan-1981/sra-playground/pull/335), tête `571247dd3`. Le navigateur local a reproduit la variante complète. Les retraits sont des essais natifs instrumentés sur les offres SIC. Chaque partie démarre au L1 avec un seul agent et un plafond de 240 gestes par niveau.

| Variante | L1 | L2 | L3 | Première différence physique |
| --- | ---: | ---: | ---: | --- |
| Moteur complet | 63 | 29 | 17 | Référence |
| Retirer la priorité au contact utile après le blocage du passage | 124 | hors essai | hors essai | A28 au L1 |
| Retirer le rappel de la permutation au changement de niveau | 63 | sans crédit à 240 | non atteint | A66, troisième geste du L2 |
| Retirer le rappel seulement à l’entrée du L3 | 63 | 29 | sans crédit à 240 | A93, premier geste du L3 |

Le premier retour au contact de la charge, A36, montre le motif à l’origine et le personnage à sa place. Les premières décisions du L2 et du L3 citent exactement cette preuve de L1. Le retrait porte sur le rôle rappelé dans la nouvelle scène. L’apprentissage local, les autres connaissances, les contrôles et le budget restent disponibles. Les 92 premières commandes et empreintes de grilles du dernier retrait correspondent au témoin.

**Interprétation.** La nouvelle priorité au contact économise 61 gestes au premier niveau sur le témoin mesuré. La mémoire de permutation contribue aux deux crédits suivants dans cette configuration. Ces tests n’isolent pas chacune des hypothèses du planificateur. Ils ne démontrent ni l’induction autonome de toutes les règles physiques, ni une généralisation hors de cette famille. L’ancienne règle de contact de la BCA ne s’activait jamais dans le comparatif IV‑07.

## Frontières constatées

- **SS11 L4** — la prolongation reproduit les 109 premiers gestes et termine sans quatrième crédit à 240 gestes supplémentaires. Le modèle actuel s’abstient en présence d’un miroir. Les essais restants comprennent 110 gestes de contact, 63 de comparaison, 57 de retour à une référence et 10 de composition. La prochaine expérience consiste à distinguer une surface qui interrompt la visée d’une surface qui la dévie et à vérifier le sens du changement.
- **SS10 L6** — les cinq crédits restent à 73 + 114 + 62 + 40 + 18. Les 420 premiers gestes et empreintes d’observation de la référence coïncident avec ceux du candidat. La référence s’est arrêtée après 113 gestes au L6, le candidat après 118, tous deux sans crédit. La différence de durée de l’essai n’est pas imputée à une amélioration du raisonnement.

## Reproduire les retraits

Depuis la racine du dépôt, sous Node 24, lancer chaque ligne dans une session neuve. Le [rapport compact](retraits.json) contient les empreintes des cinq trajectoires.

```sh
node docs/diagnostics/sic-raisonnement-symbolique/withdraw.mjs ss11-cont .sic-iv08
node docs/diagnostics/sic-raisonnement-symbolique/withdraw.mjs access .sic-iv08
node docs/diagnostics/sic-raisonnement-symbolique/withdraw.mjs memory .sic-iv08
node docs/diagnostics/sic-raisonnement-symbolique/withdraw.mjs memory-l3 .sic-iv08
node docs/diagnostics/sic-raisonnement-symbolique/withdraw.mjs ss11-frontier .sic-iv08
node docs/diagnostics/sic-raisonnement-symbolique/analyse.mjs .sic-iv08
```

Les essais sont archivés sur la branche de mesures pour conserver la révision de la PR pendant sa qualification.
