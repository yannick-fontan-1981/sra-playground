# GSA unifié · Apprendre un modèle, éprouver son usage

Ce document est le point de reprise de la convergence HID × GSA. Branche `feat/gsa-world-models`. Départ vérifié au [9c10ff97d](https://github.com/yannick-fontan-1981/sra-playground/commit/9c10ff97d6c2c4fd4253fddbfe3b6817598c5489). Les travaux AN et HID restent les témoins historiques. La recherche et les mesures suivantes portent des numéros U. Aucune livraison du site ni intégration à main.

**Reprise U03.** L’audit est reproductible. La première décision est de mettre l’observation et la conservation des preuves en amont de la compétition entre politiques. Prochaine épreuve, reproduire les variantes locales du repère, de l’écoute et du report de l’exploration avant leur intégration. Voir le [registre d’audit](evidence/U00-03.json) et le [graphe des dépendances au départ](evidence/U00-imports.json).

## Critères

Un jeu terminé exige une partie chronologique du niveau 1 au retour public `WIN`. Une exécution neuve par jeu, une seule décision à la fois, graine et plafonds par niveau issus du [panel AN741](../diagnostics/gsr-algebra/cooperation/integration/AN741-panel.json). Aucune action fournie par SIC, un oracle, un humain ou un LLM. Les conditions d’apprentissage et de contrôle sont distinctes. Un jeu bloqué rend ses niveaux suivants inaccessibles. Une projection visuelle reste le même univers. Les mesures sont détaillées par jeu, y compris le coût des échecs.

Chaque allégation doit distinguer le contrat, le programme accessible, son appel effectif, la production d’une proposition exploitable, son influence puis sa contribution causale. Un retrait s’effectue en rejouant la décision autonome à budget égal. Les mouvements d’un témoin ne servent qu’au contrôle après la partie. Pour deux mécanismes, l’interaction sur chaque variable vaut le résultat conjoint moins les deux résultats individuels plus celui du socle. L’unité de mesure et le signe comptent. Une victoire nécessitant A et B exige une victoire conjointe et un échec en retirant chacun des deux à tour de rôle. Les victoires natives et les transferts sur une vue transformée ont des décomptes séparés.

Nous visons 50 jeux entiers, 350 niveaux, aucune perte native, au moins 20 victoires sur les 22 représentations transformées, cinq victoires nécessitant une nouvelle coopération et une progression opérationnelle vérifiable des contrats. Les jeux connus ne constituent pas un test d’univers inconnus.

## U00–U03 · Audit comparatif

**U00. Patrimoine et frontières.** Le [catalogue B261](../diagnostics/gsr-algebra/cooperation/exhaustivite/base/suite/INDEX-B261.md), les liaisons I3, AN217 et AN306 concordent sur 443 contrats. La [bibliothèque](../../src/sic/gsa-catalog.mjs) résout 293 méthodes distinctes et 47 formules. 163 fiches partagent leur méthode avec au moins une autre. Les prémisses et les résultats attendus les distinguent. Les constructeurs et les preuves ont donc besoin d’identifiants et de rôles explicites. `capacity/C01` associe des observations, tandis que `coherence/C01` suggère de varier une marque pour mesurer une réponse liée.

La [base pratique](../diagnostics/gsr-algebra/cooperation/exhaustivite/base/suite/B271.md) est D̥ pour la clôture relationnelle positive, G̥ pour la génération du successeur, N̥ pour le test de non-intersection sur des relations closes. La minimalité par retrait de B265 est relative à la représentation. B268 donne aussi une classe à deux générateurs. Logos fournit l’[observation native](../../src/logos-engine/v6-native-observer.ts), la [canonisation](../../src/logos-engine/canonical.ts) et les opérations de [termes](../../src/logos-engine/kernel.ts). La participation du premier n’atteste pas celle de tous les autres.

**U01. De l’inventaire à l’appel.** Sur AN228c, 56 identifiants ont une activité enregistrée en réunissant les différents canaux, dont 45 avant la décision. Le compteur strict de routage en contient 42, celui de prévision ou révision en contient cinq. Ces canaux se recoupent. [AN306](../diagnostics/gsr-algebra/cooperation/integration/AN306-register.json) isole 333 liaisons à construire, 54 problèmes de routage, 11 de temporalité et 45 d’attribution causale. Le registre des 57 modules TypeScript contient 34 opérations observées dans huit modules sur cette campagne. Un import ne mesure pas un appel et ces chiffres historiques ne préjugent pas du pilote actuel.

Les [28 cohérences](../../src/sic/coherence-patterns.json) ont toutes trouvé un déclencheur dans AN228c. 26 ont été reliées à une commande, 17 ont porté une question principale et sept ont coïncidé avec un crédit. C12 demande d’isoler le temps d’un geste, C25 de libérer une cause présumée sans en changer plusieurs. C18 demande de distinguer les deux mouvements d’une compensation. Un essai sans condition discriminante donne un verdict inconnu. [AN429](../diagnostics/gsr-algebra/cooperation/integration/AN429.json) porte sur un banc construit. Le retrait doit être renouvelé en partie.

**U02. Chemins exécutables.** À la révision initiale, 86 des 205 fichiers de code de `src/gsa` sont reliés par des imports internes aux trois entrées `Autonomous`, `controller` et `compose`. Cette borne structurelle ne couvre ni le code des outils d’étude ni toutes les dépendances transitives de SIC. L’[arbre des relations](../../src/gsa/knowledge-tree.mjs), l’[ontologie](../../src/gsa/world-schema.mjs), l’[analogie](../../src/gsa/inquiry-analogy.mjs) et les [attentes](../../src/gsa/expectations.mjs) disposent de chemins exécutables. Les épisodes et familles d’entraînement sont regroupés par pli. Il reste à vérifier l’absence d’équivalents du jeu testé pour qualifier un transfert. Les [preuves révisables](../../src/gsa/revisable-world.mjs), l’[invention](../../src/gsa/invention.mjs), l’[apprentissage de méthodes](../../src/gsa/method-learning.mjs) et l’[arbitrage de modèles](../../src/gsa/model-arbitration.mjs) sont des prototypes hors de ces trois chemins au départ. Aucun gain du pilote ne leur est imputé.

Sur les 11 901 commandes observées de la combinaison initiale, on dénombre 93 étiquettes de stratégie, 493 prévisions de composition et 3 422 de révision. Le [pilote](../../src/gsa/autonomous.ts) peut renvoyer un plan de pose avant l’arbitrage de l’extension (83 gestes), et la [composition](../../src/gsa/composition.mjs) peut décider avant l’appel au pilote (493 gestes). Le collecteur historique perd le détail de `vote.library`. L’écoute des gestes d’autrui est partielle et le changement de repère de HID ne bénéficie pas à toutes les compétences. L’architecture doit transmettre un seul couple observation et commande dans un repère stable puis réconcilier le retour public, même quand le proposeur cesse de décider.

**U03. Attribution de référence.** [Rapport commun et retraits](../diagnostics/gsr-algebra/cooperation/integration/AN753-SYNC-HID13.md) sur 138 jeux, 931 niveaux catalogués.

| Configuration | Jeux terminés | Niveaux | Gestes |
|---|---:|---:|---:|
| Socle HID‑12 | 20 | 195 | 9 503 |
| Composition | 30 | 236 | 9 263 |
| Révision HID‑13 | 30 | 259 | 12 138 |
| Combinaison | 40 | 300 | 11 901 |

Les gains des deux options sont disjoints, l’interaction en niveaux vaut zéro sur chaque jeu. Seul HDL2 consomme trois gestes de plus que la meilleure variante individuelle. Le premier écart a lieu au geste 81, après trois niveaux de prévisions confirmées. Une exploration de changement de vue est choisie avant qu’un trajet déjà étayé soit examiné. Au geste 84 elle rejoint le retour que la révision seule obtenait au 81ᵉ. Le retrait général de cette exploration fait perdre REWI. Il faut mesurer l’arbitrage sur les deux cas.

Sur PORT, l’écoute de deux traversées (gestes 5 et 8) puis du crédit (16) change la décision 17 et permet à la carte de prendre la main 94 fois. Le score passe de 3 à 6 niveaux. Ce transfert entre compétences du socle existe déjà sans HID‑13. Une image tournée peut empêcher cette coopération. Sur SERI, une colonne colorée de quatre marques rivalise avec une bande de six graduations. La décision de repère doit être contestable. Le retour d’une bande déjà suivie prime sur la saillance du moment.

## Plan de reprise par séquence

| Lots | Ce que l’on veut obtenir | Épreuve de sortie |
|---|---|---|
| U00–03 | Dépendances, protocoles, lacunes et registres | Concordance des sources et séparation des niveaux de preuve |
| U04–07 | Témoins, chronologie, coûts et protocole de retrait | Rejeu natif et répétition autonome des variantes locales |
| U08–11 | Perception et repère commun avant les décisions | Commandes réversibles, ambiguïtés, vues transformées, contrôle natif |
| U12–15 | Observation transmise à toutes les compétences | Coupures, filtre ouvert, crédits isolés et essai croisé |
| U16–19 | Arbitrage par preuves, désaccord et coût | Cas concurrents, retrait par mécanisme, campagne de 138 jeux |
| U20–23 | Arbre commun des états et relations causales | Preuves alternatives, réfutations, restauration et transfert d’un état |
| U24–27 | Cohérences donnant des enquêtes réalisables | Test discriminant ou motif explicite d’abstention, retour vérifié |
| U28–31 | Mémoire structurelle persistante | Exclusion préalable du jeu et de ses équivalents, témoin permuté |
| U32–35 | Invention et réorganisation des concepts | Prédiction tenue sur des observations ultérieures et témoin sans concept |
| U36–39 | Intentions, conditions de victoire et causalité | Effets spontanés et contrôlés, préconditions et contrefactuels |
| U40–43 | Plans de plusieurs compétences | Comparer les futurs, vérifier chaque retour, mesurer les retraits croisés |
| U44–47 | Diagnostic des erreurs | Distinguer des défauts injectés puis documenter des cas réels |
| U48–51 | Distillation SIC, humaine et LLM | Conversion en hypothèses réfutables, séparation stricte du pilote |
| U52–55 | Révision des méthodes | Propositions bornées, essai sur données tenues à part et retour arrière |
| U56–59 | Qualification et limites | Rejeu indépendant, résultats par jeu et par organe, bilan des cibles |

## Vérifier l’audit

Depuis la racine du dépôt avec Node 24.22.3 et les dépendances du projet, lancer `node scripts/unified/audit.mjs`. Ajouter `--graph` pour reconstruire les dépendances Git au SHA de départ. L’option `--write` régénère les fichiers de preuves. Les tests de référence sont `an753-sync-hid.test.mjs`, `i3-library.test.mjs` et `i3-probes.test.mjs` dans le [laboratoire AN](../diagnostics/gsr-algebra/cooperation/integration/).
