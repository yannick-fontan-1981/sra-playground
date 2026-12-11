# Livraison du lot 1

Branche `codex/sic-clarity-lot-1`, départ `896fcb059a5b87857af369eb8b44da7099c21717`. Main `1e48ce6c03513fe87ef14be3f751fe5031a7fd01`, 114 commits en avance et zéro retard. Pas de PR ouverte au départ. Site privé v382, publication à faire.

C10 `2a34ae3d8807745c662b56210017210ca002c83f`, [8 jobs réussis](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48788148139), audit 16524064309 et sept archives Chromium. [Bilan](campaign-10/BILAN-21.md). Les 47 révisions ne valent pas admission.

[Mesure de main](main-1e48ce6c.json) sur les timelines conservées, mêmes palettes, clauses et preuves. 268 Why, 650 Check et 11 Observed blancs, 10 732 orange, 0 absent. La branche donne 269, 866 et 11 avec les 217 revalidations. Ces mesures ne sont pas un rejeu en direct.

[PR 321](https://github.com/yannick-fontan-1981/sra-playground/pull/321) ouverte. Mesure poussée à aebb1862. [Pilote](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48814954993) à da304c67. 262 tests, 26 fichiers de continuité et rapprochement des traces réussis. Première compilation sur les preuves conservées, 6 029 composés potentiels et 5 632 replis. 
[Reconstruction 25fe0851](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48815695945) réussie. 265 tests. [Admissions sur reçus](ordinary-admissions.json) avec 1 146 champs conservés, 2 774 identités, 2 103 compositions concordantes et 551 variantes relues. 6 574 composés et 5 087 orange avant rejeu en navigateur. Le registre embarque les 5 428 empreintes supplémentaires, sans texte. SHA-256 `098499e9896236d410cae0285afb3546f291cc1998580b77ea972ac60bcb4338`.

Validation sur 21 jeux lancée par ordinary-request.json, demande 2. Contrôler les erreurs, comparer chaque canal à Chromium et vérifier main avant fusion. Site v382 au départ. Publication encore à effectuer.
`node scripts/audit-sic-lot1-circuit.mjs /tmp/circuit.json && CIRCUITS=/tmp/circuit.json node scripts/sign-sic-lot1-ordinary.mjs`

[Qualification e11fbd5c](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48816493771). Le premier pilote a montré WIN, les six phrases blanches et deux liens arrière. L’assertion comparait à tort la zone 7 × 7 du bouton du viewer à la zone changée 5 × 2 du résumé ordinaire au-delà des 96 retours. Les deux empreintes observées concordent exactement avec le premier échantillon natif du reçu. Demande 3 pour contrôler en plus les plateaux complets et le lien avant. Code de production inchangé.
