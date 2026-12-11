# Vérification de la campagne 11

Les [dix archives](artifacts.json) correspondent à la [source figée](source.json). Le [contrôle initial](preflight.json) rapproche les paquets P10 des 10 026 positions P9 et des 39 ajouts. Le lot 4 ne change aucune admission commune.

- [Plafonds](limits.json), [budgets](budgets.json), [reçus de parcours](receipts.json) et [horaires](timings.json).
- [WA30 et LS20](witness.json), [appuis, prévisions et marge](evidence-checks.json), [carrés, rails et appuis](priority.json), [comparaisons](comparisons.json), [repères](visual.json) et [transitions](transitions.json). Sur GABA, [le contrôle contradictoire](gaba-core.mjs) retire le retour sur dix copies altérées d’un pixel central et le rétablit dix fois sur les images intactes.
- [Décisions par champ](decisions.json), [21 paquets](certificates/), [renouvellements](preservation.json), [historique par position](orange-audit.json), [affichage](registry-status.json), [totaux](totals.json).
- [Continuité](continuity.json), [28 archives](continuity-artifacts.json), [synchronisation](sync.json). Le contrôle d’intégrité vérifie les ZIP et compare leurs tickets aux 175 lignes de la réconciliation native.

## Reproduction

Depuis ce dossier, avec le dépôt complet, les commandes suivantes ne lancent aucun rejeu.

```sh
python3 preflight.py | diff preflight.json -
python3 verify.py
python3 qualification.py --certificates | wc -l
python3 qualification.py --historical --certificates | wc -l
python3 signatures.py
python3 aggregate.py
git diff --exit-code --stat -- .
```

Les deux exports attendus contiennent 10 079 et 1 935 lignes. Pour les contrôles bruts, P10 et P11 désignent les répertoires contenant les fichiers de revue compressés. Z10 et Z11 contiennent les fichiers ZIP sous leur nom GitHub suivi de l’extension .zip.

```sh
python3 collect.py "$Z11"
node witness.mjs "$P10" "$P11" | diff witness.json -
node audit-orange.mjs "$P10" "$P11" | diff orange-audit.json -
python3 evidence-checks.py "$P11" "$Z10" "$Z11" | diff evidence-checks.json -
node gaba-core.mjs "$P11"
for audit in priority comparisons visual transitions
do
  python3 "$audit.py" "$P11" | diff "$audit.json" -
done
```
