# RS-05K — Moteur de relations visibles

[Protocole](PROTOCOLE.md) · [Mesures](RESULTATS.md) · [Matrice de la campagne](matrix.csv) · [Reçus consolidés](report.json)

## Comparer les modes

Dans **Solve with SRA → Planning**, **SIC** conserve le chemin de J. **SIC + BCA (observe)** évalue le nouveau moteur sans lui donner la main. **SIC + BCA (active)** autorise ses propositions. SIC contient déjà des mécanismes BCA historiques. Le nouveau sélecteur distingue donc deux architectures de décision. Il conserve aussi l’option SIC Fallback pour les expériences antérieures.

Repartir du même état initial et d’une nouvelle session pour comparer deux politiques. Changer le sélecteur invalide la session précédente. Le sélecteur permet de jouer et de comparer les gestes. Les compteurs détaillés restent dans le banc de mesure.

Pour comparer **sans exécuter de partie**, utiliser les reçus chronologiques JSONL de deux versions. Le dernier argument facultatif borne la comparaison à un préfixe depuis L1. Le script refuse les budgets différents, les contrôles sans autorité et les résultats incomplets. La première différence entre les commandes est distincte d’une divergence d’empreinte qui peut aussi porter sur les images ou le crédit.

```sh
d=docs/diagnostics/sic-raisonnement-symbolique/rs05k
node "$d/compare.mjs" COMB reference.jsonl active.jsonl
node "$d/compare.mjs" COMB reference.jsonl observe.jsonl 1
node "$d/dashboard.mjs" "$d/report.json" comparaison.html
```

Le tableau HTML autonome se consulte hors ligne. Il distingue les détections, les propositions appliquées et les changements effectifs de trace. Pour produire **seulement une mesure manquante** depuis la racine avec Node 24, choisir la commande correspondante ci-dessous et un fichier de sortie neuf. Le pilote ajoute une ligne par partie. Employer la même version des références et les mêmes conditions d’exécution. La campagne complète est réservée à GitHub Actions.

```sh
export SIC_REPLAY_REFERENCES=docs/architecture/sic-replay-reference-levels-20261126.json
node scripts/check-sic-chronological.mjs COMB auto reference.jsonl 1 sic
node scripts/check-sic-chronological.mjs COMB auto observe.jsonl 1 sic observe
node scripts/check-sic-chronological.mjs COMB auto active.jsonl 1 sic active
```

## Où intervient le nouveau moteur

1. [Le runtime](../../../../src/logos-engine/v6-native-runtime.ts) crée une instance par session volontaire. Avant de consulter les groupes de stratégies, il lui transmet l’observation publique, les lignes de pixels et les faits déjà acquis. Une même référence ne relance pas l’examen si le choix est repris. Les modes appartiennent à la configuration et à l’identité du moteur.
2. [Les lecteurs](../../../../src/sic/relation-engine.ts) proposent des relations. Un alignement régulier de rectangles identiques avec un seul intervalle double ouvre une question sur une lacune. Une zone uniforme peut aussi être un décor. Cette lecture seule ne commande rien. [Le lecteur de pairs](../../../../src/sic/visible-peer-change.ts) recherche un clic qui a modifié un unique élément dans un groupe aligné, sans modification extérieure. Si un seul autre élément diffère encore, il est candidat à une expérience. Les lecteurs du catalogue et des supports fournissent de leur côté des configurations, des traces et des choix physiquement compatibles.
3. [Les conditions et l’arbitrage](../../../../src/sic/relation-hypotheses.ts) sont indépendants des noms de jeux. Chaque règle a ses propres conditions. Le premier contrat d’expérience exige les sept règles ensemble. Ajouter une huitième règle à la bibliothèque ne la rend pas obligatoire pour les expériences existantes. Les lecteurs spécialisés restent nécessaires pour certaines propositions.
4. Inner Voice examine les prémisses et les prédictions concurrentes. Pour un catalogue, une recherche bornée privilégie une suite capable de visiter les valeurs manquantes sans répéter d’état. Une recherche infructueuse ne prouve pas l’impossibilité. Les supports réutilisent la géométrie, les coûts et les ordres admissibles de J. Pour un groupe de pairs, le départage est limité à des commandes immédiates à égalité, après les priorités déjà justifiées. Une proposition doit passer les contrôles natifs de la famille avant tout geste.
5. Après exécution réelle, le moteur vérifie l’édition et la valeur protégée. Un crédit terminal est distingué d’une mesure physique. Une réfutation lisible peut déprioriser le même clic dans [l’exploration ordinaire](../../../../src/sic/public-input-exploration.ts) à l’observation suivante. Le refus expire après ce choix. Un retour illisible suspend le jugement. Aucun effet durable sur une autre scène n’est acquis par ce seul essai.

| Règle | Fait minimal dans cette première version |
| --- | --- |
| C01 · Correspondance | Éléments appariés par le lecteur selon leurs attributs et leur organisation. |
| C02 · Complétude | Correspondance et élément manquant ou ensemble inachevé. |
| C08 · Dépendance | Une seule composante de l’état observé varie et son retour reste actuel. |
| C11 · Cohérence causale | Intervention exécutée et changement isolé reliés au même retour. L’attribution reste hypothétique. |
| C13 · Information | Deux prédictions incompatibles sur la valeur à protéger pour une même action. |
| C24 · Provenance | La commande et les deux références du fait coïncident avec celles du ticket exécuté. |
| C25 · Persistance conditionnelle | Les valeurs du dernier retour sont encore observées et leur provenance est valide. |

## Ajouter une capacité

Nommer d’abord le rôle envisagé et le retour qui pourrait le contredire. Ajouter les faits observables et le prédicat dans le registre, puis définir un contrat explicite sans élargir implicitement les autres. Fournir un lecteur si nécessaire, la projection d’une action admissible, deux retours distinguables et un contrôle après le ticket. Valider un cas positif, une prémisse manquante, une ambiguïté et une contradiction. Comparer le geste avec SIC et en observation seule. Pour conclure à un bénéfice, comparer également l’effet du retrait à connaissances égales et le coût des trajectoires.

```sh
node --test tests/sic-relation-engine.test.ts
node "$d/native.mjs"
node "$d/native.mjs" --peers
```

[Les scènes natives](fixtures.json) reprennent le transport de l’agent du navigateur. [Le test d’interface](browser.mjs) utilise Playwright, facultativement désigné par PLAYWRIGHT_MODULE et BROWSER_CHANNEL. Le banc des témoins séparés se lance avec `node "$d/controls.mjs" sortie.json SS10`, ou avec SS11 ou PRSM. Ces contrôles se limitent aux niveaux précédemment crédités par le banc de calibration.