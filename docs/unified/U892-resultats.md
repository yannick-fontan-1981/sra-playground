# U892b · Que restera-t-il de ma mesure après le calcul suivant ?

[Protocole](U892-protocole.md) · [Gel 2b0e5f42f](https://github.com/yannick-fontan-1981/sra-playground/tree/2b0e5f42f4c9f7bc7b9dc309f05384f4658606af) · [Apprentissage](evidence/U892b-school.json.gz) · [Enquêtes](evidence/U892b-plans.json.gz) · [Réemploi](evidence/U892b-transfer.json.gz) · [Audit](evidence/U892b-report.json.gz)

## Verdict

Dans le laboratoire C, choisir les opérations qui accompagnent une mesure améliore l’apprentissage suivant. Sur les 240 lignes appariées, le changement de composition rend possibles 36 réponses supplémentaires après redémarrage, sans perte, par rapport au meilleur arrangement constant parmi les 80 examinés. À l’inverse, changer secrètement la convention de réception conduit à exclure la loi vraie 96 fois. Cette limite concerne exactement les 96 expériences que l’élève a cru concluantes.

Les 240 lignes croisent dix restitutions avec six ensembles initiaux de lois et quatre problèmes présents. Les deux demandes suivantes donnent **douze couples distincts avec les mémoires initiales**. Les lignes sont corrélées. Il s’agit d’une épreuve d’acquisition N3 en C, sur données construites. Aucune nouvelle réussite native, aucune mémoire importée en partie.

## Premier changement

À l’indice 26, les lois qui autorisent une passation libre, imposent un recouvrement ou demandent une délégation aboutissent respectivement à oui, non et non. Il faut départager la première des deux autres. Le résultat de ce test sera regroupé avec quatre autres et seul le résumé sera visible.

Le classifieur de CATL a appris sur des affectations de longueur deux à quatre que, dans cette série, le résumé vaut un si toutes les opérations réussissent. Avec quatre échecs comme témoins, les deux futurs produisent zéro. L’élève produit donc **quatre témoins positifs**, vérifie leur issue sous toutes les lois restantes et place l’expérience en tête. Les deux lectures prévues deviennent zéro et un. La réponse observée vaut un. Seule la passation libre demeure compatible. Dans un processus neuf et sans accès à l’exemple, la demande suivante est autorisée. Le contrôle à préparation égale ne peut conclure.

Le rapprochement entre le risque de perdre un indice dans DICO et la perte d’un contraste au cours d’un calcul a été proposé par le développeur. Il fournit les opérations de classification, d’affectation, de transformation des témoins et d’arrangement. L’élève infère les prédicats, constate le désaccord pertinent, compose l’expérience, la décode et révise les lois. Aucun nom de restitution ni aucune réponse individuelle n’est accessible à cet élève.

## Mesures

Chaque colonne de résultat porte sur 240 lignes par bras. « Inverse » est une autre demande avec autorisation opposée. « Perte » compte les exclusions de la loi vraie au moment de l’apprentissage. Sondes et transitions couvrent le choix et son retour avant réemploi.

| Bras | Présent | Suite | Erreurs suite | Inverse | Erreurs inverse | Perte | Sondes | Transitions |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| informed | 216 | 96 | 0 | 32 | 0 | 0 | 480 | 389592 |
| backward | 216 | 96 | 0 | 32 | 0 | 0 | 480 | 389592 |
| fixed | 180 | 60 | 0 | 20 | 0 | 0 | 480 | 361371 |
| opposite | 156 | 36 | 0 | 12 | 0 | 0 | 480 | 342557 |
| unlinked | 120 | 0 | 0 | 0 | 0 | 0 | 0 | 313952 |
| forgotten | 120 | 0 | 0 | 0 | 0 | 0 | 480 | 320096 |
| flat | 216 | 96 | 0 | 32 | 0 | 0 | 480 | 389592 |
| short | 180 | 60 | 0 | 20 | 0 | 0 | 300 | 435771 |
| cold | 120 | 0 | 0 | 0 | 0 | 0 | 0 | 198080 |
| unaware | 204 | 84 | 36 | 40 | 12 | 36 | 600 | 381714 |
| contradicted | 120 | 0 | 0 | 0 | 0 | 0 | 0 | 198080 |
| retrained | 216 | 96 | 0 | 32 | 0 | 0 | 480 | 389592 |
| drift | 204 | 84 | 12 | 32 | 4 | 12 | 480 | 388996 |
| reversed | 120 | 0 | 96 | 32 | 32 | 96 | 480 | 396952 |

- Les prédicats issus des 28 historiques par régime prédisent les 32 configurations à cinq éléments de chacune de huit restitutions. Abstention pour la parité et le signal constant. Les historiques raccourcis (short) ou contradictoires (contradicted) réduisent les possibilités. Leur réordonnancement (retrained) préserve les résultats.
- Quatre témoins négatifs (fixed) conservent au mieux cinq des huit distinctions accessibles, quatre positifs (opposite) en conservent trois. Les contrôles à combinaison fixe refont toute la préparation, à coût identique avant retour. Les réponses interprétables entraînent ensuite plus de calcul. L’ordre de recherche inversé (backward) change les 96 envois sans perte. Le calcul direct (flat) reproduit les choix. La valeur causale démontrée porte sur la composition conditionnée au résumé appris.
- Sans émission (unlinked), sans mémoire après lecture (forgotten) ou à froid (cold), aucune suite résolue. Assimiler le résultat résumé au résultat local (unaware) aboutit à 36 fausses réponses. L’inversion de l’ordre des éléments (drift) et celle du bit reçu (reversed) montrent combien une bonne réponse ailleurs peut masquer une hypothèse fausse.
- La préparation et la réception libres engagent 96 enquêtes, 480 sondes, 2 192 développements, 389 592 transitions, 8 896 tests et un maximum de 30 branches sur 32. Le réemploi coûte 235 808 transitions et aucune sonde. Sur ce passage, p95 par appel dans les deux temps de 0,447 et 0,393 ms, hors lancement des processus. L’apprentissage initial séparé consomme 19 468 transitions. Aucune hausse des plafonds.

## Patrimoine, limites et contrôle suivant

Le parent « préserver une distinction jusqu’à sa lecture » se spécialise ici en préparation de témoins adaptés à une opération ultérieure. Lien horizontal entre classifier et expérimenter. Lien transversal entre affectation et passation. Réemploi réflexif sur le propre raisonnement de GSA, N3 V2 dans cette épreuve. Les huit restitutions correctement identifiées ne constituent pas huit nouveaux archétypes. Aucune preuve de transfert autonome depuis DICO. Le problème de lecture de sa troisième ouverture reste entier.

Il reste à construire un contrôle de la convention **avant** de supprimer des lois et à distinguer le cas où ce contrôle serait lui-même ambigu. L’élève dispose au maximum de douze sondes. Vérifier le prix d’une lecture supplémentaire, les erreurs évitées et les abstentions.

## Vérification

Node 24, depuis la racine. L’audit contrôle les empreintes des trois fichiers, reconstruit chaque choix et chaque retour, recalcule la prévision même sur les bras fautifs et vérifie les témoins de chaque composition. Pour les nouvelles exécutions séparées, reprendre les commandes du protocole au gel. Les temps dépendront de la machine.

```sh
node scripts/unified/relational/measurement-report.mjs
node --test --test-concurrency=1 tests/unified/composed-services.test.mjs tests/unified/invent-observations.test.mjs tests/unified/service-acquisition.test.mjs tests/unified/disagreement-value.test.mjs tests/unified/prospective-inquiry.test.mjs tests/unified/forecast-report.test.mjs tests/unified/evidence-preservation.test.mjs tests/unified/measurement-report.test.mjs
```
