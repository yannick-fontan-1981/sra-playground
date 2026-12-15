# Algèbre symbolique commune · Lot 00

[Plan de chantier](../../../architecture/gsr-algebre-symbolique-commune.md) · [Protocole figé](../../../../tests/fixtures/gsr-algebra/protocol.json) · [Référence exécutable](reference.mjs) · [Transmission RS-11I](https://github.com/yannick-fontan-1981/sra-playground/blob/c90656f17/docs/diagnostics/sic-raisonnement-symbolique/rs11i/ALGEBRE-SYMBOLIQUE.md)

**Décision du 15 décembre 2026.** Commencer le lot 01 par la comparaison de deux épisodes aux effets incompatibles. Les deux essais contiennent déjà la différence visible qui manque à la règle. Aucune modification du moteur dans ce lot. Base `main` à `e080d81bb`, augmentée uniquement du plan, puis du protocole `c9f904031`. La branche expérimentale RS-11I reste séparée.

## Reproduction hors jeu

Depuis la racine avec Node 24, lancer `node docs/diagnostics/gsr-algebra/00/verify.mjs`. Le contrôle exécute deux fois le diagnostic et compare les sorties octet par octet, relit les témoins PRSM par le vérificateur historique, puis lance sept fichiers de tests existants. Aucun lancement de jeu, appel réseau ou solveur externe. Les assertions caractérisent le moteur de référence. Pour les lots suivants, comparer une voie candidate distincte avant de modifier cette référence.

## Première erreur reproductible

Le banc transmet au [module des propriétés](../../../../src/logos-engine/v6-transition-learning.ts) deux entités mesurées et la commande pointée. Chaque essai restaure la cible à 1 et conserve les règles apprises. La prévision admissible est calculée **avant** la présentation du résultat. Le tableau de valeurs complet est réservé au contrôle indépendant.

| Essai | Position | Voisin | Effet mesuré | Prévision admissible | État après mesure |
| --- | --- | --- | --- | --- | --- |
| 1 | 2 | 6 | 3 | Aucune | Candidate |
| 2 | 5 | 6 | 3 | Aucune | Acquise |
| 3 | 2 | 7 | 4 | 3 | Deux règles réfutées |
| 4 à 8 | 2 ou 5 | 6 ou 7 | 3 ou 4 | Aucune | Deux règles toujours réfutées |

**Témoin constant.** À entrées identiques, si le résultat vaut toujours 3, six prévisions sur six sont correctes après les deux acquisitions initiales. Dans la variante conditionnelle, une prévision sur les six occasions, contredite, puis cinq abstentions. Le défaut se situe dans le raffinement des conditions de cette famille de règles. La scène synthétique ne teste ni la segmentation des images ni la décision finale de GSR.

**Contrôle indépendant.** L’énumération des sous-ensembles minimaux sur les colonnes fournies retrouve le voisin seul. Son retrait ne laisse aucune solution. Un leurre corrélé laisse deux explications. Avec voisin 6 et leurre 17, les hypothèses prévoient 3 et 4 respectivement. Les deux retours possibles sont testés séparément. Un cas de disjonction exclusive nécessite deux colonnes. Ce calcul rétrospectif connaît les colonnes et ne démontre aucune découverte autonome.

## Trois contrôles issus du chantier en pause

| Cas | Ce qui est effectivement vérifié | Limite |
| --- | --- | --- |
| [PRSM, RS-10L](../../sic-raisonnement-symbolique/rs10l/verify.mjs) | Vérificateur existant, 228 tickets sur huit traces. Au 17e retour ordinaire, l’accès reste établi alors que la valeur n’est pas acquise. | Relecture et retraits sur archives. Aucun nouveau crédit. |
| [SS10, RS-05H](../../sic-raisonnement-symbolique/rs05h/spatial.json) | P32 retrouve le choix commun sur quatre variantes. Le test coûte 30 au total sur deux modèles sans scénario sauvé. Dans le contrôle synthétique où le trajet commun perd une issue, le calcul préfère investir. | Les coûts et possibilités sont fournis. Pas de reconstruction de la recherche du trajet. |
| [HDL3 L4, RS-11H](../../sic-raisonnement-symbolique/rs11h/next.json) | Première divergence du préfixe au geste 26. Le garde accepte le départ, le contrôle du retour rejette la transformation. Les quatre pixels de la prise à droite se retrouvent en bas, exactement aux positions obtenues par quart de tour. | Compatibilité géométrique locale. Le moteur de référence n’avait pas proposé cette rotation parmi ses deux réponses. |

La [paire HDL3](../../../../tests/fixtures/gsr-algebra/hdl3-l4-26.json.gz) est le seul fichier repris de RS-11I, à l’identique. Le contrôle compare son identifiant Git et les deux empreintes d’images. L’état antérieur sert uniquement à reproduire le lecteur historique. Masquer un pixel donne une mesure indéterminée dans le diagnostic local. Il s’agit d’un test de visibilité du banc. Le mécanisme du jeu et la nécessité d’une rotation ne sont pas démontrés.

## Contrat minimal pour le lot 01

- **Fait** — Lier la mesure datée à son objet, son rôle, son domaine, sa visibilité et sa source. Les observations 1 et 3 partagent la position, la commande et la valeur de la cible. Le voisin et le résultat diffèrent.
- **Présupposition** — Dans des contextes comparables, une propriété observable avant l’action pourrait expliquer l’écart. Un état caché reste possible.
- **Conclusion conditionnelle** — Dans la classe des fonctions déterministes d’une variable testée, le voisin est compatible. Une autre propriété corrélée oblige à conserver les deux explications. Une valeur non vue reste inconnue.
- **Révision** — Réutiliser [les justifications](../../../../src/sic/inner-voice-support.ts), [P24](../../../../src/sic/inner-voice-histories.ts) et [P26](../../../../src/sic/inner-voice-refutations.ts). Pour [P18](../../../../src/sic/inner-voice-joint-assignments.ts), le banc distingue une affectation unique, une impossibilité, un domaine absent et un budget épuisé. Un fait manquant ne réfute pas une possibilité.

La première sortie attendue est la paire d’épisodes avec les différences antérieures à l’action et les références de preuve. La relation pertinente ne sera pas transmise au candidat. Comparer chaque préfixe à connaissances égales, sans accès aux résultats futurs. Reporter l’induction au lot 03 et le choix d’une expérience au lot 04. La verbalisation devra être évaluée séparément par composition à partir des faits.

## Réserve et limites

Le [protocole](../../../../tests/fixtures/gsr-algebra/protocol.json) borne le banc à quatre colonnes, deux conditions, une transition projetée et seize nœuds pour P18. Ces plafonds de calcul ne changent aucun budget de jeu. [PORT](../../sic-raisonnement-symbolique/rs10t/jeux.csv) et ses variantes sont réservés hors développement de l’algèbre. Les 116 gestes historiques sur six niveaux servent de repère. PORT était déjà connu de GSR. Pour une épreuve réellement inédite, réserver la première famille indépendante à effet conditionnel fournie après gel du lot 03, avant d’en examiner les traces. Cette épreuve reste à réaliser.
