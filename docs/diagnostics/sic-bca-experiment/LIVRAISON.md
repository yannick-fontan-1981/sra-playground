# Prismes · Livraison de la bibliothèque de cohérences attendues

[Prismes sur le Site](https://sra-playground.yannick-fontan.chatgpt.site/?game=PRSM#playground) · [PR 328](https://github.com/yannick-fontan-1981/sra-playground/pull/328) · [Bilan scientifique](BILAN.md) · [Feuille de route](CHANTIER.md) · [Prochaine étape](PROMPT-BCA-02.md)

Sur la version **388**, SIC termine les six niveaux en **29 clics** depuis L1 en mode SIC, soit **4, 4, 4, 4, 7 et 6**. Aucun préfixe n’est fourni. La session native compte 12 mesures confirmées, 5 essais contredits, 6 changements de demande et 6 crédits officiels. Les 29 décisions sont unitaires. La référence antérieure s’arrêtait avec un seul niveau. Le [parcours manuel de contrôle](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48918011006/job/150449801760) se termine en 26 gestes. Ce dernier est une démonstration de jouabilité, sans garantie d’optimalité.

| Repère | Valeur vérifiée |
| --- | --- |
| Tête poussée sur `experiment/sic-bca-prsm-20261211` | [`2223efa916ab7c36fc0578a453d536589408455b`](https://github.com/yannick-fontan-1981/sra-playground/commit/2223efa916ab7c36fc0578a453d536589408455b) |
| Source expliquée avant synchronisation | `fe07da95e41fdef7ce367acaf63b586d34a156d8` |
| Fusion d’essai enregistrée dans le reçu natif | `381182515ce8194b44c19bbd6f0840ea7a8f1c6c` |
| Fusion d’essai de la branche à jour | `284bc68f5730ba0fc7060f0574b21bb614095736` |
| GitHub main et construction locale | [`e2b163365c6dbd3c8e41c51d9d56ef4502ce8864`](https://github.com/yannick-fontan-1981/sra-playground/commit/e2b163365c6dbd3c8e41c51d9d56ef4502ce8864) |
| Source du Site, version 388 | `52c2469ba97db1009e7bd29a2b7e1c8fec26b207` |
| Arbre Git identique des deux essais, de la branche à jour, de main et du Site | `5217a7afa5b641c025d8a1c57a3184a2ae981ec9` |
| Archive de déploiement SHA-256 | `66639d3468ec56e6fd31b3ce68f6c11bff65f227bd65bff0ee1d8acea596dc35` |

La [qualification PRSM](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48918011006) inclut TypeScript, 11 tests, une exécution native et le navigateur. La [continuité SIC](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48918011015) couvre 26 cohortes, SS08 et SS09, les contrats et la réconciliation. Les [rejeux stricts](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48918011045) couvrent 10 jeux et 69 niveaux sous leurs plafonds d’origine, sans Undo ni Reset. Les 43 jobs de la PR ont réussi. La première série sur le même arbre avait également réussi avant synchronisation. Aucun nouveau passage des 109 jeux. Les qualifications G01–G03 et EBG gardent leur périmètre historique.

Le Site reprend la version 387 qui contenait déjà le lot 2. L’accès est inchangé. Les deux historiques Git ont des identifiants de commit différents. La vérification porte sur les arbres complets et sur huit ressources téléchargées depuis l’URL active, dont les programmes de l’agent et du jeu. Le HTML peut inclure un script d’hébergement ajouté au transport. Voir les [empreintes et reçus](preuves/deploiement.json).

## Comment le vérifier soi-même

Dans [Prismes](https://sra-playground.yannick-fontan.chatgpt.site/?game=PRSM#playground), ouvrir **SRA Agent**, conserver **SIC**, partir du premier niveau et cliquer sur **Solve All**. Après la victoire, ouvrir **Current decision → Resolution summary → Full timeline**. Choisir le niveau dans le résumé. Le sélecteur de relecture laisse la partie inchangée.

| Où regarder | Ce que dit la décision | Comment la mettre en défaut |
| --- | --- | --- |
| L1 A2 et L2 A6 | Même manque, gestes différents. Au L1 le lecteur opposé vise la source inconnue. Au L2 le lecteur déjà utilisé vient de changer de cible. | Une politique qui interdit les répétitions ne peut pas justifier A6. Une politique qui répète systématiquement ne peut pas justifier A2. |
| L2 A7 | Le bord désigne la source gauche. La mesure d’A6 était un anneau. Une seule réponse reproduit cette mesure. | L’égalité des formes se teste sur tout l’échantillon. Les noms de formes servent à la lecture. Une apparence ambiguë doit empêcher cette famille de choisir. |
| L5 A17 et L6 A25 | L’indicateur de mesure en haut du champ ne change pas. Les deux lecteurs visent maintenant des sources distinctes. | Une proposition est démentie et l’autre est vérifiée. Le moteur marque la mesure contredite. Une réorganisation visible n’autorise aucune valeur supplémentaire en mémoire. |
| L5 A19 à A21 | La lecture droite est confirmée. A20 échoue à confirmer la gauche. A21 cite le fait d’A19 et la contradiction d’A20, change de lecteur et confirme un deuxième losange. | Deux valeurs égales doivent conserver des provenances distinctes. Un effacement global aurait fait disparaître la mesure droite. |

### Captures du Site

Session Chromium 141.0.7390.37 du 11 décembre 2026, heure de Recife. Le verdict apparaît après 81,872 secondes. Les 29 lignes relevées sont identiques à celles du contrôle local. Le navigateur ne rapporte aucune erreur.

[Verdict](preuves/bca-status.png) · [A2](preuves/bca-A2.png) · [A6](preuves/bca-A6.png) · [A7](preuves/bca-A7.png) · [A17](preuves/bca-A17.png) · [A20](preuves/bca-A20.png) · [A21](preuves/bca-A21.png) · [A24](preuves/bca-A24.png) · [A25](preuves/bca-A25.png) · [A29](preuves/bca-A29.png)

![Le lecteur change après l’échec de la tentative gauche. La mesure droite d’A19 est toujours citée.](preuves/bca-A21.png)

### Une attente encore trop grossière

À A17, la silhouette reconnue reprend le rôle d’A13. Les deux lecteurs visaient la gauche. Ils visent à présent des sources distinctes. Pourtant aucun champ ne confirme une valeur. Le vérificateur inspecte la mémoire de la famille avant et après son enregistrement de ce retour. La préférence de séparation (`changedLink`) est supprimée et aucune valeur n’est inscrite. Le constat sur le partage des liaisons reste disponible dans la nouvelle image.

Il y a donc deux questions distinctes. Le lecteur a-t-il séparé les liaisons ? A-t-il livré une mesure attribuable ? Une entrée de bibliothèque pourrait conserver chacune avec sa propre preuve, sa portée et ses motifs de révision. **La suppression du rappel est attestée dans le rejeu de la famille. Son coût éventuel reste inconnu.** Aucune économie de geste ne peut lui être attribuée sans nouvelle comparaison causale. Cette piste vient après l’essai indépendant déjà prévu.

### Ce que l’explication fait réellement

Le choix produit **Why** et **Check** à partir des alternatives classées, des mesures connues, des tentatives exclues et du rappel éventuel. Le contrôle du retour produit **Observed** ou **Outcome**. La phrase sur le geste suivant exprime une attente. La trace du geste suivant établit ce qui en a été fait.

Les 87 champs sont orange, marqués **Prewritten explanation**. Leur contenu est paramétré par les observations. Aucune admission éditoriale n’a été ajoutée. Le résumé commun peut ajouter des constatations d’animation ou de crédit. La mention de l’incertitude sur la condition exacte de victoire reste distincte du résultat officiel WIN.

**Un test qui peut faire échouer l’explication.** Dans deux historiques construits à partir du début de L1, modifier seulement la première lecture laisse la justification et la prévision d’A1 identiques et change le constat. À A3 l’intégralité de l’image de réponse est identique. Dans un cas la croix mémorisée justifie la droite. Dans l’autre l’anneau mémorisé justifie la gauche. La commande et la raison changent ensemble. Cette intervention s’arrête au choix. Aucun crédit du jeu n’est attribué à une observation reconstruite.

### Trois preuves distinctes

- La [session native](preuves/integration.json) vient du banc exécuté sur la fusion testée, sans parcours fourni. L’empreinte des observations, animations comprises, est celle du [candidat initial](preuves/all.json). Les identifiants de session peuvent différer.
- Le [relevé Chromium sur le Site](preuves/site.json) provient des commandes ordinaires, dans une session neuve. Il contient le texte rendu, les étiquettes et les nombres de gestes. Il ne contient aucun accès privilégié.
- Le [vérificateur](verifier-livraison.mjs) relance la famille sur les observations publiques et confronte ses choix aux tickets de la session native. Il compare les 29 raisons et les 29 prévisions à l’identique, avant d’exécuter chaque commande. Il recherche ensuite le constat du moteur dans les 29 retours affichés, qui peuvent comporter des compléments. Il n’attribue aucune décision sur la seule base de la réussite. Il ne rejoue pas l’arbitrage des autres familles.

Depuis la racine, avec Node 24 et les sources de la livraison, exécuter les commandes suivantes.

```bash
node docs/diagnostics/sic-bca-experiment/verifier-livraison.mjs
node docs/diagnostics/sic-bca-experiment/mutations-livraison.mjs
```

Le deuxième script vérifie le refus d’une mauvaise cible à A6, d’un constat futur présenté comme prévision à A7, d’une fausse confirmation à A20 et d’un fait mal référencé à A21. La [feuille de route](CHANTIER.md) décrit les étapes proposées. Le [prompt de reprise](PROMPT-BCA-02.md) limite le prochain essai à un changement indépendant de représentation.
