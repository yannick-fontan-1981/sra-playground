# Qualification des champs et conservation des preuves

| Champ | P8 qualifié | P9 qualifié | Ajout | Réservé P9 | Blanc | Orange affiché |
|---|---:|---:|---:|---:|---:|---:|
| Why | 2 991 | 3 028 | 37 | 854 | 754 | 3 128 |
| Check | 3 773 | 3 775 | 2 | 107 | 982 | 2 900 |
| Observed | 3 178 | 3 223 | 45 | 659 | 3 | 3 879 |
| Total | 9 942 | 10 026 | 84 | 1 620 | 1 739 | 9 907 |

Chromium affiche 1 739 champs blancs et 9 907 orange. Parmi les orange, 8 287 propositions sont certifiées en attente de la revue commune et 1 620 champs gardent la préférence éditoriale pour l’hérité. Les quatre registres d’admission correspondent à main. Le lot ne change aucun statut d’admission.

Les [certificats](certificates/) protègent les 9 942 positions précédentes avec les mêmes empreintes des observations publiques. Les signatures se répartissent en 9 711 identiques et 231 renouvelées. Les 84 nouveaux champs passent le même contrôle. Aucun refus. Le [manifeste](artifacts.json) lie les paquets à leurs archives.

L’archive [16525533225](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48792545541/artifacts/16525533225) du run [48792545541](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48792545541) a été téléchargée et comparée aux 21 paquets. Empreinte SHA-256 de candidates.json.gz `2e285d8c0574de5a59c8d9ac9da8db1b395427a9056b464db8f0344954b466ac`.

## Deux vérifications des couleurs

Le [journal](journal.md) sépare les 118 pertes de P8 des 1 817 antérieures. La substitution du seul contexte permet de retrouver 59 signatures. Les 12 Check restants à phrase identique ont changé de clause. Les 47 autres textes ont changé.

L’[audit P9](orange-audit.json) contrôle à nouveau ces 1 935 positions et distingue 0 pertes supplémentaires à phrase identique et 0 à phrase modifiée. Aucune admission installée. Les [couleurs par jeu](playground.md) sont lues sur les pages du navigateur.

## Reproduction

Depuis le dossier de cette campagne, conserver les ZIPs de parcours sous leur nom d’artefact suivi de .zip. Les dossiers de comparaison contiennent les fichiers de revue compressés par jeu. Les commandes n’écrivent pas dans les registres.

```sh
python3 preflight.py
node preflight-context.mjs /tmp/p7 /tmp/p8
python3 collect.py /tmp/native-p9
python3 aggregate.py
python3 qualification.py --certificates > /tmp/p9-qualified.jsonl
python3 qualification.py --historical --certificates > /tmp/p9-historical.jsonl
python3 signatures.py
node audit-orange.mjs /tmp/p8 /tmp/p9
python3 verify.py
```

La [qualification](prepare.mjs) recoupe les lignes natives, le choix capturé avant la commande, les preuves disponibles, le retour et la clause qui produit la phrase. La preuve du retour d’une commande est réservée à Observed. L’identifiant de session est normalisé au calcul de la signature. Le jugement sur chaque phrase reste indépendant des deux autres champs.
