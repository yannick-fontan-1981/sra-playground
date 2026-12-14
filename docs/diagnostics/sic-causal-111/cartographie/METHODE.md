# Provenance et méthode

Les 25 questions sont celles de l’[inventaire précédent](../inventaire/README.md), avec le même identifiant. L’opération testable de chaque fiche borne son verdict. P01 qualifie la détection d’un désaccord prédictif, P15 la recherche d’une position accessible, P17 la composition d’effets déjà spécifiés. Ces trois verdicts ne portent ni sur la découverte autonome de tous les modèles ni sur l’apprentissage de leur représentation. P26 à P32 sont des propositions de classement issues de la lecture du code. Elles ne représentent pas sept inventions du moteur.

### 1. Figer le périmètre

Les liens de code visent l’arbre 5bbf04f17d0d2889691533cab76d7e218460b621 de la fusion RS-05I. Le contrôle des modifications ultérieures se limite au diff sous src jusqu’au commit 084843f4eb2584825b901f50d18db78b04caf34b. La modification expérimentale de la branche de travail sur les jonctions n’est jamais chargée par les sondes.

Le fichier jeux.csv inclut les 111 jeux, les 720 niveaux et les 119 familles d’origine. Une association désigne une situation à examiner. Le verdict est celui de l’opération auditée et ne doit pas être interprété comme une mesure par jeu. Les associations P26 à P32 dans generer.py sont des pistes de contrôle. P29 ne revendique aucun jeu.

### 2. Examiner ce qui décide

Le classement est une lecture humaine des sources et des tests, consignée dans verdicts.psv. Il est possible de la contester. Une étiquette C, une phrase d’explication ou une fonction exportée ne suffisent pas. On cherche les données d’entrée, le calcul, le lieu qui en consomme le résultat et le comportement en cas de contradiction. Les 93 renvois visent les zones de code et de tests pertinentes. La liste de jeux et les repères rétrospectifs proviennent de la première étude. Les exemples sur UPST et les substitutions sur trois jeux proviennent du [banc de recherche](../jonctions/README.md), extérieur à la référence. Aucun texte du rapport ne provient du Resolution Summary.

Le statut général demande un usage commun et une sonde positive et négative du calcul. La sonde ne prouve pas son rôle causal sur chaque partie. Une généralisation plus large que l’opération décrite reste à établir. Un principe peut être explicitement nommé en partie et néanmoins avoir un aspect implicite. Pour P21, le temps est explicite, la substitution de boucles reste implicite.

### 3. Rechercher les contre-exemples

Le script parcourt les 1 242 fichiers .ts sous src de la révision figée pour les recherches complémentaires P05, P10, P20 et P29. Les expressions figurent dans generer.py. [Les occurrences](recherche.csv) sont des indices, y compris les commentaires et les projections. Le contrôle des mécanismes proches et de leurs consommateurs est manuel. Les trois conclusions négatives sont bornées. Un comportement exprimé autrement, un appel dynamique ou un programme externe pourrait les réfuter.

- P05. Une référence de transport partagée, la provenance d’une correspondance et la déduplication de deux mesures ne reconstruisent pas nécessairement l’ascendance commune de deux décisions.
- P10. Le retrait des deux éléments lors d’une égalité, une prévision contrefactuelle ou la compensation d’un effet ne démontrent pas la détection d’un sous-but causé par le plan lui-même.
- P20. Lire une animation transitoire, reconnaître un effet répété et mesurer la valeur d’une information sont trois briques distinctes. L’opérateur recherché relie la substituabilité des commandes à l’éventuelle différence d’information.
- P29. La seule occurrence trouvée sous src pour le symbole ou le nom de son module est la définition. Les tests appellent cette fonction directement.

### 4. Reproduire les contrôles

Depuis la racine du dépôt avec Git, Python 3.10 ou plus récent et Node 24, exécuter les commandes suivantes.

~~~powershell
$d='docs/diagnostics/sic-causal-111/cartographie'
python -B "$d/verifier.py" --court
python -B "$d/verifier.py"
python -B "$d/generer.py"
~~~

Le contrôle court vérifie les [12 sondes](sondes.mjs) sur un export isolé de RS-05I. La version complète réexécute aussi les [230 tests sélectionnés](tests.txt). Les deux séries de 228 et 2 tests ont leurs numérotations TAP séparées. Les premiers essais d’export incomplet ont signalé des modules V6 et des scènes expérimentales manquants. Les séries retenues comprennent ces dépendances. Le générateur vérifie les bornes des liens, l’index, le rattachement des sondes et réécrit les tableaux et la page locale. Les vérifications de cette passe ne constituent pas une nouvelle campagne native autonome de 111 jeux.
