# Livraison du lot 1

Branche `codex/sic-clarity-lot-1`, départ `896fcb059a5b87857af369eb8b44da7099c21717`. Main `1e48ce6c03513fe87ef14be3f751fe5031a7fd01`, 114 commits en avance et zéro retard. Pas de PR ouverte au départ. Site privé v382, publication à faire.

C10 `2a34ae3d8807745c662b56210017210ca002c83f`, [8 jobs réussis](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48788148139), audit 16524064309 et sept archives Chromium. [Bilan](campaign-10/BILAN-21.md). Les 47 révisions ne valent pas admission.

[Mesure de main](main-1e48ce6c.json) sur les timelines conservées, mêmes palettes, clauses et preuves. 268 Why, 650 Check et 11 Observed blancs, 10 732 orange, 0 absent. La branche donne 269, 866 et 11 avec les 217 revalidations. Ces mesures ne sont pas un rejeu en direct.

[PR 321](https://github.com/yannick-fontan-1981/sra-playground/pull/321) ouverte. Mesure poussée à aebb1862. [Pilote](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48814954993) à da304c67. 262 tests, 26 fichiers de continuité et rapprochement des traces réussis. Première compilation sur les preuves conservées, 6 029 composés potentiels et 5 632 replis. Attendre le verdict de Chromium. Publication en attente.

Exécuter `node scripts/audit-sic-lot1-circuit.mjs /tmp/circuit.json` puis `CIRCUITS=/tmp/circuit.json node scripts/sign-sic-lot1-ordinary.mjs --write` sur cette révision de mesure. Figer les seules variantes confirmées avant le contrôle final.
