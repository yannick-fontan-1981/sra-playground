# B81 · Audit des 33 recherches d’expressions

[Bilan B77 à B81](B77-B81.md) · [Sorties de B72](INDEX-B72.md)

Chaque ligne indique le principal point à vérifier avant substitution. Les groupes sont une lecture des contrats B3. Ils ne valent ni preuve de réduction complète ni résultat du joueur.

| Repère | Capacité | Groupe | Information à préserver ou à contrôler |
|---|---|---|---|
| [B02](../../../INVENTAIRE.md#famille-b) | Inférer la grille et les motifs | Contexte | Pas, origine et repère si une transformation ultérieure consulte les coordonnées. |
| [B06](../../../INVENTAIRE.md#famille-b) | Segmentations concurrentes | Contexte | Partition et identités des parties. Deux segmentations de même score restent distinctes. |
| [B08](../../../INVENTAIRE.md#famille-b) | Définir un nouveau capteur symbolique | Lignes fixes | Valeur de chaque capteur sur les observations fixées. Conserver les variantes avant validation. |
| [D04](../../../INVENTAIRE.md#famille-d) | Extraire une régularité de plusieurs épisodes | Lignes fixes | Résultat par épisode, sans introduire le cas réservé dans la sélection initiale. |
| [F04](../../../INVENTAIRE.md#famille-f) | Défaut avec exception apprise | Lignes fixes | Gardes et exceptions par ligne, en séparant le faux de l’inconnu. |
| [I03](../../../INVENTAIRE.md#famille-i) | Estimation de phase et période | Contexte | Phase, instant et prédictions après chaque geste, au-delà de la lecture courante. |
| [J02](../../../INVENTAIRE.md#famille-j) | Préconditions, effets et préservation | Lignes fixes | Valeurs des gardes et effets pour chaque transition observée, contexte inclus. |
| [J10](../../../INVENTAIRE.md#famille-j) | Lois quantitatives et dépendances qualitatives | Lignes fixes | Valeurs exactes par ligne et unités dans la sorte. Une tolérance numérique ne suffit pas. |
| [K09](../../../INVENTAIRE.md#famille-k) | Monde hors modèle | Expérience | Extension du vocabulaire et expérience capable de distinguer les explications. |
| [L04](../../../INVENTAIRE.md#famille-l) | Génération de causes latentes | Contexte | État caché et continuations distinguables pour chaque historique. |
| [M03](../../../INVENTAIRE.md#famille-m) | Découverte expérimentale de lois | Expérience | Hypothèses séparables et coût des commandes avant de consulter la réponse. |
| [M05](../../../INVENTAIRE.md#famille-m) | Exceptions et sélection de procédures | Contexte | Garde, résultat, effets secondaires et règles de priorité des procédures. |
| [M07](../../../INVENTAIRE.md#famille-m) | Induction logique relationnelle récursive | Preuve | Transformation des relations et justification de la clôture sur chaque structure. |
| [M08](../../../INVENTAIRE.md#famille-m) | Apprentissage incrémental et dérive de loi | Contexte | Version temporelle de la loi. Ajouter des lignes ne corrige pas une rupture de régime. |
| [M10](../../../INVENTAIRE.md#famille-m) | Apprentissage de modèles d’action | Lignes fixes | Prédictions conditionnelles sur les transitions fixées, en distinguant garde et effet. |
| [N01](../../../INVENTAIRE.md#famille-n) | Inventer un critère entre parties | Lignes fixes | Valeur du critère pour chaque tuple de parties autorisé. |
| [N02](../../../INVENTAIRE.md#famille-n) | Construire une propriété historique | Contexte | Passé accessible et mise à jour après une nouvelle lecture. |
| [N06](../../../INVENTAIRE.md#famille-n) | Invention d’une relation de dépendance | Expérience | Relation proposée et épreuve distinguant dépendance et coïncidence. |
| [N07](../../../INVENTAIRE.md#famille-n) | Invention d’une variable d’état ou d’un compteur | Contexte | Transition de la mémoire et observation prédite, y compris après un préfixe inédit. |
| [P05](../../../INVENTAIRE.md#famille-p) | Inférer la règle de victoire parmi plusieurs | Expérience | Garder les critères concurrents jusqu’à la permutation discriminante. |
| [P06](../../../INVENTAIRE.md#famille-p) | Apprendre depuis des quasi-succès | Lignes fixes | Valeur du critère sur les quasi-succès et contrôles. Vérifier séparément le but véritable. |
| [T05](../../../INVENTAIRE.md#famille-t) | Conception active d’un capteur | Expérience | Lecture, disponibilité et coût de chaque capteur sur les mondes encore possibles. |
| [U02](../../../INVENTAIRE.md#famille-u) | Découvrir les arguments d’une opération | Lignes fixes | Environnements de substitution et gardes. Une variable jamais modifiée reste ambiguë. |
| [U05](../../../INVENTAIRE.md#famille-u) | Synthèse de programmes depuis des exemples | Lignes fixes | Résultats des programmes purs sur les exemples. Horizon et effets exigent un contrat enrichi. |
| [U08](../../../INVENTAIRE.md#famille-u) | Synthèse guidée par contre-exemples | Lignes fixes | Nouvelles coordonnées sur les contre-exemples et productions écartées par préférence de coût. |
| [W08](../../../INVENTAIRE.md#famille-w) | Apprentissage du choix de stratégie | Expérience | Familles réservées, stratégie, ressources et résultat de sa mise en œuvre. |
| [Z03](../../../INVENTAIRE.md#famille-z) | Programmes sur chaînes et langages formels | Contexte | Effet sur suffixes ou état de l’automate si le contexte peut prolonger le mot. |
| [Z04](../../../INVENTAIRE.md#famille-z) | Preuve mathématique structurée | Preuve | Prémisses, portée des variables, preuve des lemmes et vérificateur. |
| [Z10](../../../INVENTAIRE.md#famille-z) | Apprentissage d’une stratégie par récompense différée | Expérience | Retours différés, environnement et interventions sous chaque stratégie. |
| [E3-02](../../E3.md) | Interpolation entre deux théories | Preuve | Vocabulaire commun et implications valides dans les deux théories. |
| [E5-11](../../E5.md) | Synthèse et preuve d’un plan paramétrique | Preuve | Invariant, décroissance et justification pour toutes les valeurs du paramètre. |
| [E7-02](../../E7.md) | Synthèse d’une règle dérivée avec obligations | Preuve | Règle, hypothèses encore ouvertes et preuve de leur décharge. |
| [E25-08](../../passe-3/E25.md) | Inventer les conditions latérales d’une règle | Preuve | Domaine, exactitude de la garde et justification hors des seuls exemples. |
