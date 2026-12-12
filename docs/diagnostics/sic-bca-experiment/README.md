# Bibliothèque de cohérences attendues · Expérience PRSM

[BCA-02 · Verdict et preuves](BCA-02/README.md) · [Prochain prompt](BCA-02/PROMPT-BCA-02b.md)

[Site vérifié · version 388](LIVRAISON.md) · [Plan BCA-02 à BCA-10](CHANTIER.md) · [Prompt de reprise](PROMPT-BCA-02.md)

Le moteur de référence obtient un crédit. La version expérimentale termine les six niveaux en **4, 4, 4, 4, 7 et 6 gestes**. Les deux partent du premier niveau sans parcours fourni. [Bilan scientifique](BILAN.md) · [Journal des 29 décisions](PARCOURS.md) · [Reprise](REPRISE.md).

## Explorer ce qui existe

- [119 automatismes de SIC](inventaire/AUTOMATISMES.md) relient chacun une observation à une hypothèse, à son test, au retour et à une limite, avec le code source correspondant.
- [109 jeux et 609 critères](inventaire/README.md) séparent les choix attestés, les reconstructions et les inconnues de la campagne F.
- [14 pistes de cohérence](MECANISMES.md) regroupent les mécanismes par relation. Une piste peut contribuer à plusieurs programmes de décision.
- [Attentes encore ouvertes](LACUNES.md) réunit les lacunes concrètes et les observations qui feraient réviser la généralisation.
- [Pilote rétrospectif de 23 situations](https://github.com/yannick-fontan-1981/sra-playground/tree/f3ea22ce8a93cece31b43d226680d86434e62d1d/docs/diagnostics/sic-coherences-attendues) reste sur sa branche documentaire.

## Contrôler le dossier sans relancer de campagne

Depuis la racine du dépôt avec Node 24, Python 3.10+ et Git, sur un checkout contenant les archives de F ou leurs objets Git. Le premier script examine les 109 jeux archivés. Le deuxième examine les entrées de code. Les scripts Node rejouent les commandes de six parcours PRSM archivés, vérifient le journal et reproduisent la paire d’historiques. Le dernier test utilise des scènes construites.

```bash
d=docs/diagnostics/sic-bca-experiment
python3 -B "$d/inventaire/inventaire.py"
python3 -B "$d/inventaire/catalogue.py"
python3 -B "$d/inventaire/catalogue.py" --jeu DICO --piste C13
node "$d/verifier.mjs"
node "$d/journal.mjs"
node "$d/memoire.mjs" > /tmp/bca-memoire.json
cmp /tmp/bca-memoire.json "$d/preuves/memoire.json"
node --test tests/sic-expected-coherence.test.ts tests/sic-linked-displays-transfer.test.ts
```

## Produire de nouvelles décisions

Le [banc](../../../scripts/probe-prismes.mjs) lance une nouvelle session native de SIC à chaque appel. Il attend l’arrêt normal. Pour une reproduction au même SHA, prendre un checkout propre de `4f77fab42b9dcc02ee7f7533954dfdd91181dbad`. Les reçus et outils documentaires ajoutés après ce SHA sont conservés sur la tête de la branche. Pour la référence, utiliser le banc sans argument sur `e11361eafc109901e2beeaf1a0eb017d51dd500e`. Le temps actif et les identifiants de session peuvent varier.

```bash
GITHUB_SHA=$(git rev-parse HEAD) node scripts/probe-prismes.mjs > /tmp/bca-actif.json
for option in without-gain without-transfer without-retention without-value
do
  GITHUB_SHA=$(git rev-parse HEAD) node scripts/probe-prismes.mjs "$option" > "/tmp/bca-$option.json"
done
```

Le [contrôle distant](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48905292694) inclut le Playground compilé, l’interface Chromium et les cohortes protégées. Pour essayer la branche en local, installer les dépendances avec `npm ci`, démarrer le projet avec `npm run dev` puis ouvrir `/?game=PRSM#playground` sur l’adresse Vite. Choisir Agent, SIC, Solve All. Aucune installation de ce candidat sur le site hébergé.
