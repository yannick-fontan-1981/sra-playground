# Campagne 8 · propositions, certificats et affichage

Les couleurs sont lues dans Chromium. Les [comparaisons](examples.md) distinguent le Why, le Check et l’Observed. Une proposition qualifiée peut rester orange jusqu’à la décision commune sur la source combinée.

| Champ | Proposé P7 | Proposé P8 | Réservé P8 | Blanc | Orange visible |
|---|---:|---:|---:|---:|---:|
| Why | 2928 | 2991 | 891 | 754 | 3128 |
| Check | 3734 | 3773 | 109 | 982 | 2900 |
| Observed | 3100 | 3178 | 704 | 3 | 3879 |

Les 1 704 réserves conservent le texte hérité. Les 8 203 autres champs orange correspondent à des propositions certifiées. Aucun certificat n’est installé dans le registre.

## Conservation de la campagne 7

Le [contrôle des signatures](signatures.py) vérifie les empreintes des 21 paquets. Chaque position P7 conserve les observations publiques avant le geste, et après le geste pour Observed. Les 9 402 signatures stables et les 360 renouvelées totalisent les 9 762 positions protégées. Les 180 ajouts portent sur 63 Why, 39 Check et 78 Observed. La [qualification](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48713889079) relie les 9 942 propositions à leur ligne native, à une clause et aux images citées. Aucun refus.

L’archive [16487063273](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48713889079/artifacts/16487063273) a été téléchargée. L’empreinte du fichier candidates.json.gz est `b07a8853caa6d46202892396e6fd035d731d427705fece95437d5b22df4eeab2`. Les empreintes des paquets se trouvent dans [artifacts.json](artifacts.json).

## Pertes de blanc

L’[audit de départ](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48709003184) vérifie les 1 347 pertes anciennes et les 470 de P7 séparément. Le [recalcul P8](audit-orange.mjs) contrôle leurs 1 817 positions et les 118 nouvelles. Toutes les phrases, clauses, observations et signatures utilisées viennent des archives natives P7 et P8. Les quatre fichiers d’admission restent intacts.

| Nouvelles pertes | Why identique | Why modifié | Check identique | Check modifié | Total |
|---|---:|---:|---:|---:|---:|
| WA30 | 54 | 0 | 12 | 42 | 108 |
| SC25 | 0 | 4 | 4 | 0 | 8 |
| MIND | 0 | 1 | 1 | 0 | 2 |
| Total | 54 | 5 | 17 | 42 | 118 |

À WA30, le Check capturé change dans les 54 choix concernés. Le Why conserve son texte et sa clause mais sa signature inclut le choix avec ce Check. Douze questions gardent les mêmes mots malgré une structure différente. À SC25, le Why change avec le compte des marques, ce qui modifie aussi la signature des quatre Check inchangés. À MIND, la borne et ses faits changent au même geste, avec un Check identique. Les données détaillées sont dans [orange-audit.json](orange-audit.json). Le contrôle explique la perte. Il n’autorise pas à la supprimer.

L’intégration commune devra réexaminer 1 935 positions anciennement blanches sur la source réunie. La présente campagne garde l’ancienne phrase orange lorsqu’une preuve manque ou lorsque sa lecture est meilleure.

## Vérifications reproductibles

~~~sh
D=docs/diagnostics/sic-clarity-lot-4/pass-8
python3 "$D/verify.py"
python3 "$D/qualification.py" --certificates > /tmp/propositions.jsonl
python3 "$D/qualification.py" --historical --certificates > /tmp/anciennes-pertes.jsonl
python3 "$D/qualification.py" --new-losses --certificates > /tmp/nouvelles-pertes.jsonl
python3 "$D/signatures.py"
node "$D/audit-orange.mjs" /tmp/P7 /tmp/P8
~~~

Les deux derniers chemins contiennent les fichiers natifs *-review.json.gz. Aucune de ces commandes ne modifie les admissions.
