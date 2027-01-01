# U862a · Extraire une règle de classement au moment de l’emploi

[HK](U850-distillation.md) · [Apprentissage](U860-apprentissage.md) · [Réception U859](U859-resultats.md) · [Propriétés E](U861-relations.md) · [Cours sans exemples](instruction/classes.json) · [Relevé extérieur](evidence/U862a-relations.json.gz)

## Ce qui est enseigné

Dans le relevé H conservé de [U858a](evidence/U858a-linked.json.gz), 48 interventions de CATL présentent un exemple à classer, plusieurs classes déjà illustrées et des marques distinctes permettant de répondre. Le traitement [hors décision](../../scripts/unified/transmission/transfer-classes.mjs) sépare la sous-prévision de nouvel exemple du verdict global. D’autres effets prévus au même instant peuvent être démentis. LOGI et HOLE ne montrent pas le même besoin dans ce relevé. Le développeur a examiné les sources et écrit la conversion, les capteurs et la grammaire. Ces trois jeux sont exposés.

Le cours passe de quinze à dix-sept propositions. Déterminer ce qui distingue des groupes illustrés, puis essayer d’associer une commande à une classe par correspondance avec une marque. Aucun exemple, opérande de règle cible, seuil, index, geste ou trajet ne traverse la séparation de K. Le vocabulaire de calcul est disponible dans le même code pour les contrôles.

- **G** [reconstruit les groupes et une requête indépendante](../../src/gsa/knowledge/common/labelled-collections.mjs). Il peut faire varier la taille des signes entre les exemples et la requête. Une palette seule ne crée pas un but.
- **M** [compose des prédicats](../../src/gsa/knowledge/common/descriptive-classes.mjs) par égalité, seuil ou comparaison de propriétés sur des listes. Il cherche une conjonction si aucun prédicat seul n’explique les étiquettes. Il conserve les hypothèses de coût minimal et s’abstient en cas de désaccord. Le langage, le coût de description et les deux relations nécessaires à cette demande sont fournis. Le contenu des prédicats et leur liaison aux marques sont locaux. Les tests de colonnes sont débités en calcul avant sélection et chaque hypothèse retenue en branches. Le budget général limite la recherche.
- **R** [confronte les attentes](../../src/gsa/knowledge/common/applied-classes.mjs) de remplacement du mot et de conservation. La conformité d’un changement n’établit pas la correction de l’étiquette. Une fin sans image demeure sans mesure. La première soumission est également débitée en enquête et en sonde. Le lecteur doit réinduire sa règle pour un autre niveau. Rien ne persiste entre les parties.

Le prototype sans valeur informative trouvait le premier label mais perdait l’arbitrage devant un clic exploratoire extérieur. Ce geste supprimait ensuite la projection non liée. En signalant le contraste avant la décision, l’essai de développement a franchi les six niveaux en 48 commandes. L’enquête peut donc se trouver dans une action productive. Une première privation de la composition de conditions s’arrête au sixième niveau. Ces observations orientent les contrôles. Elles ne sont pas des transferts indépendants.

## Comparaison gelée

[Conditions](../../scripts/unified/transmission/classes.mjs). Cinq bras sur les 40 développements, K vide, instruit, sans autorité du cours, sans liaison, et nouveau départ instruit. Comparer aussi au gel antérieur. Les 19 bras ciblés portent sur les six départs du protocole HK. Croiser description et désignation avec le cours U859b comme socle. Examiner retrait de la conjonction, de l’ordre, du décompte, de la variété et des comparaisons. Contrôler l’inversion des rôles, la réponse par exemplaire exact, la proximité, la reconstruction à chaque commande, le direct, la recherche à plat et la permutation des producteurs.

La condition initiale retire l’annonce de la mesure, la condition discount conserve le calcul de la mesure mais retire sa préférence propre, et neutral neutralise l’apport de toutes les mesures dans la comparaison. Ce dernier contrôle peut reproduire le choix actif en modifiant aussi les rivaux. Contrôler les débits jusqu’à la première divergence et conserver les échecs, y compris une éventuelle interférence passive. Préserver l’intégralité des 18 fins de K instruit et des 15 du témoin, à budget inchangé. Aucun changement du pilote de référence, de H, de D, de U447z, des autorisations ou du site. Aucune connaissance de C.

```sh
node scripts/unified/transmission/transfer-classes.mjs
node --test tests/unified/label-induction.test.mjs
```
