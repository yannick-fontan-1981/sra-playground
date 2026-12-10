# Candidate G — vérification finale après la réouverture d’ESCT 85

## Résultat

**La validation technique finale réussit sur le registre d’admission `0c827bf5528733f7d86d3bb5b19717768cae1de3`.** Les quatre étapes ont été exécutées séquentiellement : reconstruction de l’export, 79 tests ciblés, typecheck avec un heap Node de 3 072 MiB, puis bundle Vite. Les 14 empreintes suivies n’ont pas changé pendant les contrôles. Elles correspondent également aux fichiers du commit sauvegardé **`2202585ccb70d73cac335380b5a47fcd8b4ad89b`**.

La source native reste **`81e97572a31cb2b1592d21ab0f71e86de0d32066`**. Aucun jeu ni contrôle de continuité n’a été rejoué par cette validation.

| Contrôle final | Résultat | Temps mural observé |
| --- | --- | ---: |
| Export des sessions conservées | 314 résumés et 942 comparaisons vérifiés ; quatre fichiers publics reproduits octet pour octet | 4.333 s |
| Tests ciblés | **79 réussis**, zéro échec, zéro ignoré | 1.218 s |
| Typecheck, heap 3 072 MiB | **Réussi**, code de sortie 0 | 34.410 s |
| Build Vite | **Réussi**, code de sortie 0 | 6.310 s |

Le nouveau registre donne **758 champs blancs / 184 orange / zéro absent**. L’export porte le nouveau SHA d’admission et le verdict **refusé** pour **Why ESCT, L5, action 85**. Les 36 champs prioritaires restent à **29 blancs / sept orange**. Les preuves d’ouverture des images et des liens appartiennent au rapport navigateur séparé.

## Bundle à publier

Dossier : `/tmp/sic-g-viewer-dist-b18420583d7f`.

- **89 fichiers**, **45,031,983 octets**.
- Entrée `sic-g-review.html` et toutes ses ressources directes présentes.
- Les trois archives de sessions et leur manifeste correspondent exactement aux fichiers publics vérifiés.
- Empreinte de l’inventaire complet : **`b122b9f302f0438068f41b58b4207fc2b08fca582ef341685b5951776127946b`**.

Le [rapport JSON](candidate-g-viewer-build-verification.json) conserve les commandes, les 14 empreintes de source, les différences avec la validation historique et l’inventaire complet du bundle. Le SHA de départ est `0c827bf5` ; le commit a ensuite avancé sans changer ces fichiers validés.

## Journaux conservés dans le dépôt

L’archive [candidate-g-viewer-build-logs.tar.gz](candidate-g-viewer-build-logs.tar.gz) contient uniquement les journaux et les métadonnées de contrôle, **sans `node_modules` ni bundle**.

- Taille : **9,175 octets**.
- SHA256 : **`74a8644c8b01701cfa0f1c5f1ff0fabb6ebf129acd7bba73a9bad759782a5535`**.
- Les journaux finaux sont dans `final-0c827bf5/`.
- Les journaux de l’état précédent sont dans `previous-6f7c4cda/`.
- Chaque membre est inventorié et a été relu après compression pour vérifier l’archive.

## Historique conservé distinctement

La [vérification précédente](candidate-g-viewer-build-verification-6f7c4cda.md) et [son JSON](candidate-g-viewer-build-verification-6f7c4cda.json) conservent l’état antérieur à la suspension d’ESCT 85. Elle portait l’admission `6f7c4cda` et n’est pas utilisée pour qualifier le nouveau registre.

Ses deux arrêts de ressources restent explicitement séparés : premier typecheck tué avec le **code 137**, puis plafond de heap à 1 536 MiB atteint avec le **code 134**. Les succès ultérieurs y sont conservés. Le passage final actuel à 3 072 MiB réussit dès sa première exécution, sans autre contrôle lourd lancé en parallèle par cet agent.

## Portée

L’export reprend les `row.summary` natifs et vérifie chaque clause et chaque ancien texte contre les preuves conservées. Le renderer commun et ses gardes de qualification produisent l’affichage. Les liens d’alignement et des notes sont figés au nouveau SHA d’admission dans la page conservée. Aucun défaut supplémentaire nécessitant une correction n’a été identifié.

Cette validation technique est suffisante pour la publication du lot, conjointement avec les reçus distincts du navigateur et de la continuité. Aucun commit ni push n’a été effectué par l’agent de validation.
