# Prismes · Traçabilité du premier essai

Contraste R04 de développement, 11 décembre 2026. [Protocole avant essai](https://github.com/yannick-fontan-1981/sra-playground/blob/823c905f083f7b93c2175f8291ccf12eaadbe510/experiments/sic-g03-r04/PROTOCOLE.md) · [Six fichiers exacts de la première exécution](https://github.com/yannick-fontan-1981/sra-playground/tree/f1f118d41fb91ce0370d062538be6c5c0645419d/experiments/sic-g03-r04) · [Certificat](certificat.json)

## Contrôle des références avant modification

| Référence distante | Tête constatée et écart |
| --- | --- |
| docs/sic-generalisation-composition-20261209 | `d2244f106b4d5d1f040d352cb99c753901dfa6e4` suit `4aa4934a440a8c96f9e3a99ee8933d221f3e2f51` d’un commit, uniquement plan et reprise. Histoire distincte du code. |
| experiment/sic-g02-r04-public-20261211 | `f8ce67dbf7e4df0eb8a3c65843015ea2c527006b` suit la base de quatre commits, sonde, déclencheur et deux modèles. Point de départ de la branche neuve. |
| main | `a892ea9f7bde40ee8f3b8d13615660591a5d0441`, 123 commits devant `1e48ce6c03513fe87ef14be3f751fe5031a7fd01`, sans retard. Aucune remise à niveau. Le comparatif GitHub des fichiers est limité à 300 entrées. |
| experiment/sic-ebg-production-20261211 | `570782c5565e378f6a0aee64ab37cfde18664612`, 12 commits devant cette même base. Aucun travail sur cette branche. |

AGENTS.md identique aux quatre têtes. Seuls les fichiers utiles ont été extraits. Le schéma visuel vient de [V6PublicObservation](https://github.com/yannick-fontan-1981/sra-playground/blob/1e48ce6c03513fe87ef14be3f751fe5031a7fd01/src/runtime/v6-agent-protocol.ts) et la commande de [AgentAction](https://github.com/yannick-fontan-1981/sra-playground/blob/1e48ce6c03513fe87ef14be3f751fe5031a7fd01/src/runtime/contracts.ts). Aucune importation du moteur.

## Pièces réutilisées

Les [reçus historiques](../G02/historique.json) conservent 92 lectures et 91 répétitions du composeur candidat. L’[unique observation de main](../G02/prefix.json) s’arrête à la divergence d’A1 avant R04. Vérifications de copie et relecture seules pour ces deux pièces. [Limite exacte de la comparaison](../G02/MAIN.md).

| Copie ou sortie complète avec saut final | SHA-256 |
| --- | --- |
| G02/historique.json, extrait local, distinct de la somme du reçu interne | `aeee3cbe9538693e3a17f8fb60ddb467a63483aa3af0af5d6650204c1cfdddab` |
| G02/prefix.json | `328af7b4a14821dd31922914f5ca1aeecc25e505952177db315477a762303c1a` |
| G02/modele-g03.json | `46f061b1b4228c82c06d62f0e8065568260a8ba3ea940b7815a42f67ebc57e39` |
| G02/jumeaux-g03.json | `e29503fcc5e85e2f56491cb8cb0e1ad97387dac00d59dd2c9d88a3d5cce7a1cf` |

Les deux scripts de maquette de la tête G02 ont été exécutés séparément et leurs sorties comparées octet par octet aux JSON de la branche documentaire. La première impose de séparer le masque persistant du masque récupérable. La seconde impose de faire varier le signe acquis et d’examiner l’intersection des gestes sûrs. Aucun exemple des maquettes ne sert de réserve ni de donnée d’entrée de Prismes.

## Gel, reproduction et limites

Branche `experiment/sic-g03-r04-prismes-20261211`. Premier gel `823c905f083f7b93c2175f8291ccf12eaadbe510`, source intermédiaire `7de8e1c46851ab2a63886b97e10c7cdf282f0205`. Une lecture statique a montré que deux couleurs de fils avant séparation rendraient leurs longueurs dénombrables séparément. Les fils ont reçu une teinte commune et un contrôle des histogrammes avant le premier lancement. Ce changement et le contrôle miroir figurent dans le [gel final](https://github.com/yannick-fontan-1981/sra-playground/blob/f1f118d41fb91ce0370d062538be6c5c0645419d/experiments/sic-g03-r04/PROTOCOLE.md).

Source exécutée `f1f118d41fb91ce0370d062538be6c5c0645419d`. Node 24.24.0, un processus local, aucun paquet à installer. Depuis la racine de ce commit sur la branche expérimentale, les sorties sont régénérables ainsi.

```sh
node experiments/sic-g02-r04/modele-g03.mjs | sha256sum
node experiments/sic-g02-r04/jumeaux-g03.mjs | sha256sum
node experiments/sic-g03-r04/verify.mjs --traces --trees > certificat.json 2> details.jsonl
sha256sum certificat.json details.jsonl
```

| Sortie du premier essai complet | Empreinte SHA-256 |
| --- | --- |
| certificat.json, avec six empreintes source, onze arbres résumés, exemples et seize paires | `6712dc1a8612214dbaf225759b5d45198af985e750c0ea8167c406086042573e` |
| details.jsonl, onze arbres complets puis 256 parcours, 267 lignes | `29f57de35e43c3df74634913fcee09c13040df93b43267c4667918368092ad03` |

Les clés de configurations n’existent que dans le banc. Dans les arbres, un nœud désigne un historique public non terminal, y compris lorsqu’il est coupé au plafond. Une arête compte une classe de clic essayée à ce nœud. Les issues terminales sont évaluées directement. Les compteurs de transitions physiques et de groupes d’histoires répondent à des questions différentes.
