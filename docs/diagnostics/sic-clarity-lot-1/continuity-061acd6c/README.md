# Continuité SIC du lot 1

Le [run 48601308206](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48601308206) a exécuté `npm run test:sic-continuity` sur `061acd6ca6b332c241431e67d4803815e4eead99`. Le [job de continuité](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48601308206/job/149348301047) a réussi. Les 11 fichiers et arbres de la demande ont les mêmes identifiants Git que sur `1815b2d2f92afdbfcd0662cadecf4dd9559d5af3`. Le contrôle a duré 49 min 51,852 s, entre 2026-12-10T17:12:06.269Z et 2026-12-10T18:01:58.121Z, hors préparation et archivage.

Les 27 témoins commencent au niveau 1 avec un seul worker. Sur 175 niveaux, les 8 551 commandes se répartissent entre 3 606 décisions. Au total 4 945 commandes prolongent une décision déjà engagée. La série la plus longue compte 16 commandes. Les séries de plusieurs commandes comprennent 4 séries de clics, 43 séries mixtes et 819 séries sans clic. Chaque clôture porte sur la longueur effectivement exécutée.

Sur SS01, l’oracle physique distingue 10 séries de poussées d’une même caisse, 8 séries de poussées d’un même miroir et 15 séries de positionnement immédiatement suivies d’un transfert réussi.

| Jeu | Niveaux | Commandes | Commandes poursuivies | Plus longue série |
| --- | ---: | ---: | ---: | ---: |
| WA30 | 9 | 613 | 252 | 16 |
| SS03 | 8 | 491 | 424 | 16 |
| SS04 | 8 | 443 | 374 | 16 |

Les tickets SS03 et SS04 concordent avec les reçus `9cd99f85155c81c634eeffa58b0069ca8324604b` pour les niveaux, les commandes dans l’ordre, les longueurs des séries et les récupérations. Le reset de SS04 intervient après A130. A131 reste la première commande de la reprise. Ces constats portent sur la continuité d’exécution. Ils n’attribuent aucun verdict de texte aux autres sources.

Le [bilan du job](summary.json) et la [vérification de l’archive](verification.json) identifient les preuves. L’empreinte de l’[archive GitHub](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48601308206/artifacts/16437040541) a été vérifiée avant la relecture de ses 26 fichiers de tickets. Les journaux restent dans cette archive.

L’essai local antérieur sur `1815b2d2` s’était interrompu sur le premier témoin WA30 sans produire de reçu. Le résultat ci-dessus appartient exclusivement au run GitHub Actions.

## Reproduire la vérification sans lancer de jeu

Le [vérificateur](verify.py) exige dans Git les deux commits de référence et de test, ainsi que Python 3.11 ou plus récent. Depuis la racine, fournir le fichier ZIP original, ses métadonnées GitHub et un dossier de sortie séparé. Le contrôle de l’intégrité inclut le journal, le contrat, chaque fichier de tickets et les preuves natives des deux jeux.

```sh
D=docs/diagnostics/sic-clarity-lot-1/continuity-061acd6c
archive=16437040541
work=$(mktemp -d)
gh api "repos/yannick-fontan-1981/sra-playground/actions/artifacts/$archive" > "$work/metadata.json"
gh api "repos/yannick-fontan-1981/sra-playground/actions/artifacts/$archive/zip" > "$work/archive.zip"
python3 "$D/verify.py" "$work/archive.zip" "$work/metadata.json" "$work/check"
cmp "$work/check/summary.json" "$D/summary.json"
cmp "$work/check/verification.json" "$D/verification.json"
```

La disponibilité du ZIP dépend de la durée de conservation des artefacts GitHub. Les deux synthèses, leurs références et les empreintes restent dans la branche.
