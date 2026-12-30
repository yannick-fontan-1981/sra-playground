# HT11 · Résultats réservés

[Protocole](reserve.md) et [programme](../../../scripts/unified/transport-reserve.mjs) gelés à [bdc635e1c6](https://github.com/yannick-fontan-1981/sra-playground/commit/bdc635e1c6925c3bb23d09e20b0b0ce37c67e0e5). Le SHA complet fournit la semence du [registre](reserve.json.gz). Les contrôles suivants sont symboliques. Ils ne sont jamais présentés au pilote des jeux.

| Épreuve | Conception | Tirages réservés | Verdict réservé |
| --- | ---: | ---: | --- |
| Représentation | 128 | 512 dont 509 entrées distinctes | Les deux prévisions et les deux choix inverses sont préservés pour les 32 couples |
| Trajet | 36 | 128 dont 127 entrées distinctes | 52 impossibilités par affectation. 35 impasses supplémentaires à découvrir par le trajet réel |
| Préfixes | 36 | 128 distincts | 62 impossibilités détectées. Un cas sans solution reste ouvert après réduction |
| Retrait et reprise | 36 | 128 distincts | 639 baisses de satisfaction avec retour du compte. 2 804 commandes dans les suites validées |
| Fermeture et ressources | 36 | 128 distincts | 128 réemplois après validation. 128 preuves refusées après apparition d’une sortie. Tous les prêts restitués |

Les tirages sont effectués avec remise. Une entrée est le contenu de `input` de chaque ligne. Pour les recodages, l’empreinte porte sur le couple de cas transformés. Une modification de constante ne vaut pas apprentissage d’une nouvelle loi.

## Ce qui a résisté aux contrôles

- Les 151 chemins complets et 112 solutions de préfixes énumérés restent possibles. Les retraits portent sur 139 arcs sans affectation et 300 valeurs de préfixe. Une instance entièrement impossible est comptée à part. Il reste 315 arcs sans chemin physique et 36 valeurs sans solution conjointe dans les projections positives.
- Pour les reprises, le témoin indépendant paie chaque sélection, dépôt et éventuelle confirmation. Dans chaque tirage, la suite est refusée avec une unité de moins, une étape absente, ou une commande ajoutée après la fin. La suppression d’une autorisation rend la suite initiale invalide. L’attribution d’une place de remplacement puis le rejeu rétablissent une suite licite au même prix.
- Dans le test à deux conditions, les 512 sondes coûtent 1 001 unités symboliques. Sans la réponse décisive il reste deux explications possibles à chaque tirage. La sonde suivante redemande cette réponse, puis la distinction se ferme. Un retour contradictoire la rouvre. L’exercice sonde une loi construite dans l’atelier.
- Le receveur d’une fermeture ne peut pas conclure dans le petit budget en retirant la preuve. L’ajout d’une sortie réfute cette même fermeture. Les droits de mémoire sont vérifiés en unités entières, avant et après restitution. Le contrôle de conception avait d’abord omis le reste de la division par le poids. Ce calcul de l’examinateur a été corrigé avant le gel.

## Deux limites observables

Le premier graphe réservé relie directement 1 à 3. Les sites 0, 2, 4 et 5 forment à côté un circuit fermé. Chaque obligation trouve un prédécesseur distinct. Aucun trajet partant de 1 ne peut pourtant visiter tous les sites et terminer en 3.

Sur les comptes croisés, treize tirages admettent des ensembles de cellules compatibles avec les marges, sans préfixes qui réalisent ces ensembles. La propagation rejette douze d’entre eux. Dans le dernier elle propose encore une priorité. La recherche conjointe reste donc obligatoire **avant** l’émission du clic.

Les [tests complémentaires](../../../tests/unified/transport-reserve.test.mjs) rejouent ces mêmes tirages après mesure. Les planificateurs de trajet et de préfixes retrouvent le verdict exhaustif sur les 256 tirages. Aucune de ces relectures n’augmente la taille de l’échantillon réservé.

Exécuter `node scripts/unified/transport-reserve.mjs --check` et `node --test tests/unified/transport-reserve.test.mjs` à la racine. L’option `--design` reproduit l’atelier de conception. Le mode de création du registre refuse d’écraser un résultat.
