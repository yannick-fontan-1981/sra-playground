# BCA-02d · Quand peut-on ouvrir les choix sans perdre une preuve ?

**Le retour utile se mesure à la possibilité de reprendre l'observation nécessaire.** Retrouver le pupitre ne garantit ni le fonctionnement du lecteur, ni le temps de revenir aux choix. Et savoir quelle option reproduit le bon motif ne prouve pas que le jeu demande de le copier.

[Protocole avant code](PROTOCOLE.md) · [Contrat révisé](CONTRAT.md) · [Reprise](../REPRISE.md) · [Prompt suivant](PROMPT-BCA-02e.md)

## Ce que la veille proposerait sur Les deux conduites

> J'ai vu la goutte et ses disques. Ils vont peut-être disparaître. Je garde ensemble le sujet, le motif, la commande et les deux vues. Une commande isolée du motif pourrait me ramener au pupitre.
>
> Le soleil reste disponible. Même si la question porte déjà sur la goutte, la visite du soleil pourrait débloquer l'accès ou préserver une réponse si la demande change.
>
> Après le second retour, le cadre central a changé. J'ai les deux témoins. Je peux essayer le centre et vérifier si une banque apparaît. Si elle apparaît, je relirai le sujet avant d'utiliser une valeur.
>
> Dans cette banque la copie exacte se trouve à gauche en A, à droite en B. Le geste pourrait déjà compter comme réponse. Quelle observation me permet d'exclure qu'on demande le contraire ?

Reformulation humaine des propositions du banc. La dernière question reste ouverte. Aucune de ces phrases n'est injectée dans le résumé du site.

| Résultat | Portée et limite |
| --- | --- |
| [Retour et ouverture](lecture.md) | Quatre archives, deux histoires distinctes. La veille propose les retours dès A2 et A7, l'ouverture dès A9. A51 et A52 en (31,61) reçoivent deux rôles différents. Le contour strict manquait trois envois à effet. Cadre et relief les récupèrent. |
| [Interventions dans le jeu](copies.md) | Sur les deux histoires, une intervention à A9 atteint en un geste la grille d'A52, 43 gestes plus tôt. Masquer le seul changement du cadre suspend l'essai. À A53 la copie conditionnelle gagne sur les deux variantes. Le point d'exploration historique perd en B. |
| [Résistance des indices](robustesse.md) | Neuf contrôles réussis sur 48 transformations, y compris les témoins. Une animation d'un pixel suffit pourtant à déclencher un faux essai. |
| [Coût de l'information](cout.md) | Dans 32 configurations construites, ouvrir après une lecture coûte un geste à question stable et accès précoce, cinq si la question change avec récupération, quatre si le verrou oblige à compléter. Compléter d'abord coûte trois. Une sortie trompeuse entraîne 32 erreurs terminales dans le monde piège. |
| [Délais et récupération](delais.md) | À un ou deux gestes d'une échéance d'accès, seul le pari rapide peut encore réussir dans ces suites. À trois, compléter couvre toutes les suites retenues. Les hypothèses de coût sont écrites explicitement. |
| [Relecture et convention](engagement.md) | Même quand les choix ressemblent aux mesures, la relecture élimine 32 erreurs et 32 succès, par abstention. Les 32 erreurs avec motif stable et convention d'exclusion subsistent. Le garde qui suspend tout dépôt perd les 64 succès conditionnels. |

### Pourquoi cela compte pour le SRA

La première décision divergente concerne l'accès au prochain indice. À A2, l'observateur préserve le motif de la goutte tout en cherchant à quitter son reçu. À A9 il dispose de deux raisons indépendantes d'agir différemment. S'il vise l'accès, il essaie le cadre modifié. S'il veut vérifier une influence de la seconde acquisition sur la première mesure, il peut la relire avant de risquer de perdre le lecteur. Le coût et le bénéfice dépendent de la question posée. Une répétition immédiate ne tranchait pas cette rivalité.

Le diagnostic distingue l'acquisition, la visite, l'accès, la récupération, la correspondance et le dépôt. Le calcul des délais s'applique seulement à une famille limitée de suites. La veille n'apprend pas encore la convention de réponse et ne sait pas garantir la sûreté d'un essai. Les hypothèses du correcteur ne sont jamais transmises au calcul. Les journaux des essais locaux et les scores des constructions restent séparés. Aucun de ces chiffres n'est un taux de transfert.

**Verdict de développement.** Preuve d'un changement local de décision sur copies. Aucun gain de parcours autonome établi. Le [verdict de BCA-02](../BCA-02/README.md) demeure. Aucune correction du moteur, aucune session autonome nouvelle, aucune campagne complète, aucune intégration ou publication. Les archives de Prismes ont été contrôlées sans qualification du site actuel.

## Reproduction et traçabilité

Branche `experiment/sic-bca-02d-reversibilite-20261212`. [Base c9db72b1](https://github.com/yannick-fontan-1981/sra-playground/commit/c9db72b10abd18c2640c11734213450bd06efbea) · [Prévisions 2bad834f](https://github.com/yannick-fontan-1981/sra-playground/commit/2bad834f2e69475c5b511a1b3e27b9d5ae495025) · [Source contrôlée 5178dbb3](https://github.com/yannick-fontan-1981/sra-playground/commit/5178dbb35bf301f527600a7b5284b00349f28a27) · [Moteur e2b16336](https://github.com/yannick-fontan-1981/sra-playground/commit/e2b163365c6dbd3c8e41c51d9d56ef4502ce8864) · [main observé 0831c47d](https://github.com/yannick-fontan-1981/sra-playground/commit/0831c47de2efed3467355569a24bf52a3ac141e9).

Une autre branche, `experiment/sic-bca-02d-acces-20261212`, existait au démarrage. Tête observée [9866a440](https://github.com/yannick-fontan-1981/sra-playground/commit/9866a440b9a5bc0499e648e6e5451db8722966f2). Elle reste indépendante. Ne pas superposer les dossiers homonymes.

Sous Node 24.24.0, depuis la racine du dépôt, suivre les [contrôles de reprise de 02c](../BCA-02c/README.md#reproduction), y compris 02 et 02b. Pour les comparaisons historiques prendre comme tête la clôture de l'étape concernée, en particulier c9db72b1 pour le contrôle de périmètre de 02c. Puis vérifier cette branche avec les commandes suivantes.

```bash
export NODE_OPTIONS="--max-old-space-size=384 --max-semi-space-size=4"
d=docs/diagnostics/sic-bca-experiment
git diff --exit-code c9db72b10abd18c2640c11734213450bd06efbea HEAD -- . ":(exclude)$d/REPRISE.md" ":(exclude)$d/BCA-02d/**"
bash "$d/BCA-02d/verifier.sh"
```

[Le vérificateur](verifier.sh) contrôle les échanges puis reproduit sept reçus à l'octet. Les grandes comparaisons conservent des exemples et une empreinte des détails recalculés. Le contrôle d'intégrité utilise deux histoires, les archives quatre fichiers. La comparaison des chemins a été faite avec GitHub sur les références vérifiées, dans un répertoire partiel. Les empreintes Git des sources et des reçus ont été vérifiées.
