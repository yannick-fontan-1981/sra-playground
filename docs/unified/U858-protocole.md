# U858a · Réviser les raccordements et les contributions

[Mandat HK](GSA-distillation-systematique-H-vers-K.md) · [Avancement](U850-distillation.md) · [Comparaison précédente](U857-resultats.md)

## Ce qui est transmis

Le [dossier de trois admissions](evidence/U858a-linked.json.gz) rapproche les questions de H, l’examen U769 et le K isolé de référence. Six parcours depuis l’ouverture ont été rejoués, 139 commandes de H et 19 de K. Deux des admissions, CATL et HOLE, sont encore sans crédit chez cet élève. On ne déduit aucun lien commun de leur seule interface de clic. Sur LOGI, le professeur obtient six crédits en seize gestes. Le retrait historique de l’itinéraire conserve les six crédits mais exige 239 gestes. L’enseignement vise à la fois le nombre de niveaux et le coût en essais.

Dans les seize questions à H, les modèles font intervenir plusieurs entrées et des lois sensibles à leur nombre. Les prévisions sur les récepteurs sont partielles dix fois. Dans neuf des dix suites immédiatement observables du même niveau, le nombre de raccordements ambigus diminue. Douze décisions évoquent un réemploi. Ces indices de travail ont motivé deux propositions de développement. Les empreintes, les présences et les révisions sont vérifiées côté [examinateur](../../scripts/unified/transmission/transfer-relays.mjs). La conversion reste explicite.

1. Une connexion dessinée est provisoire. Les changements discordants entre extrémités la réfutent et conduisent à réviser toutes les liaisons qui en dépendaient.
2. Une contribution peut dépendre de la combinaison d’autres causes. Les entrées sont échangeables tant que permuter les rôles à nombre égal ne change pas la réponse. Une réfutation laisse les cas individuels disponibles.

Le [cours](instruction/relays.json) a quinze propositions, 9 709 octets compacts. Extraction et contrôle du [reçu](evidence/U858a-relations.json.gz) hors chargement en 547 ms, 625 ms CPU. Les positions, glyphes, règles locales, votes, buts proposés, choix et images de H n’entrent pas dans K. La référence U852a reste relisible avec sa liste d’origine. Les trois admissions supplémentaires sont nommées par l’examinateur séparé, sous le même contrôle de droits.

## Ce que le noyau fournit et ce que le modèle doit construire

- **G** reçoit un [capteur de populations](../../src/gsa/knowledge/common/relay-fields.mjs), la primitive d’affectation déjà admise et un [calcul de relations finies](../../src/gsa/knowledge/common/conditional-fields.mjs). K doit extraire des populations opposées et des relais, identifier une position de lecture par sa compatibilité avec les retours, proposer un but d’accord et trouver une combinaison accessible. La cible initiale privilégie par convention un état distinct de l’état commun des commandes. Cette préférence peut être réfutée.
- **M** doit lier le besoin à des effets médiés et réunir plusieurs commandes sous une même question. Toute prévision incertaine agissante requiert une sonde, y compris une ambiguïté de raccordement. Le plafond d’enquêtes est commun avec les autres projets. La [participation à la commande d’autrui](../../src/gsa/knowledge/common/contextual-influence.mjs) coûte une prévision avant son exécution et ne lance pas une seconde enquête.
- **R** vérifie les changements annoncés, écarte les connexions démenties et [reconstruit des lignes mesurées](../../src/gsa/knowledge/common/conditional-rows.mjs) selon le contexte. Une réponse compatible avec une projection partielle ne certifie pas les valeurs non prédites. Au crédit, seules les lignes acquises avant la réponse finale, classées par inscription, convention et arité, sont réutilisables dans cette partie. Le changement d’apparence ou une contradiction locale peut invalider ce rappel.

Le capteur de formes encadrées et d’indicateurs binaires, l’hypothèse de leviers distincts, le traitement des ensembles et le classement par distance et incertitude sont fournis. Le moteur ne découvre pas ici ces primitives. Le calcul symbolique associe à chaque relais deux ensembles d’affectations compatibles, une colonne inconnue admet les deux valeurs. La propagation peut surestimer les possibilités à cause de corrélations perdues. Chaque recherche paie aussi le nombre total d’affectations dans les développements. Le plafond local de huit entrées borne les tableaux. Ce contrôle ne démontre pas de passage à une grande arité.

## Comparaison gelée

L’essai exploratoire avec interruption après la première décision extérieure retrouve 2/6. Avec la projection de la commande effective, 6/6 en 26 commandes. Ces essais de mise au point ont précédé le resserrement du décompte des sondes ambiguës. Les [conditions gelées](../../scripts/unified/transmission/relays.mjs) reprennent à zéro, cinq bras sur A+B, dix-neuf sur les six développements. Croiser connexion fixe ou révisée et rôle ordonné ou échangeable. Mesurer séparément l’absence de projection dans le choix, de géométrie fine, de participation à l’action concurrente, de réemploi et l’exigence d’une enquête à chaque essai. Vérifier la sensibilité à une inversion de départage, aux liaisons conjecturales, à la méthode de consultation et à sa position dans le calcul.

85 tests ciblés, dont une commande extérieure, une situation transposée, un exemple où l’ordre des entrées compte, une convention inversée et une interruption. Aucun élargissement de droits. C séparé, D fermé. Aucune modification de H, de U447z, du défaut ni du site.

```powershell
node scripts/unified/transmission/linked-faculty.mjs --replay
node scripts/unified/transmission/transfer-relays.mjs
node --test tests/unified/contextual-influence.test.mjs
```
