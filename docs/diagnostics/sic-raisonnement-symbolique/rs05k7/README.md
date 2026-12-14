# RS-05K.7 · Décision du 14 décembre 2026

[Chantier commun](../CHANTIER-COMMUN.md) · [Résultats par jeu](results.json) · [Contrôle des trajectoires](audit.json) · [28 cohérences](coherences.csv) · [26 opérations et six calculs](operations.md) · [Reproduction](REPRODUCTION.md)

**Garder SIC par défaut et poursuivre la recherche sur la branche commune.** Le pilote retrouve deux crédits dans les sept parcours complémentaires. Sur le catalogue, ses deux lecteurs n’engagent jamais la recherche. Il manque encore un cas de transfert où la nouvelle politique améliore une décision face à une règle directe disposant des mêmes informations.

## Les 111 jeux en une campagne

La [campagne GitHub Actions](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49213394541) a exécuté la révision `c754a3c42` avec le moteur de relations actif, la lecture passive de K.3 et la [recherche K.4](../rs05k4/native.mjs) disponible. Les expériences de mémoire K.5 et K.6 restent séparées de la politique de jeu. La [référence K](../rs05k/RESULTATS.md), `b673164f0`, avait déjà reproduit SIC sur le catalogue. Les traces de référence ont été réutilisées. Il s’agit d’une comparaison historique, avec les mêmes plafonds à chaque niveau.

| Mesure | Référence K | Pilote |
|---|---:|---:|
| Jeux crédités jusqu’à la cible | 111 | 111 |
| Niveaux crédités | 720 | 720 |
| Gestes | 19 632 | 19 632 |
| Applications communes aux sept règles suivies | 84 | 84 |

**0 jeu amélioré, 111 stables, 0 dégradé, 0 incomparable.** Aucun écart sur les empreintes des 720 préfixes, les commandes, les effets enregistrés, les longueurs et types des séries, les stratégies ou les reçus des sept règles actives. Les durées de calcul varient et sont exclues de l’égalité. Aucune recherche de suite K.4 n’a démarré. Cette stabilité ne permet donc pas de prédire son coût sur d’autres jeux où elle s’activera.

Les 29 tâches ont réussi. De la création à la fin du dernier contrôle, **13 min 49 s**, avec 27 lots et un maximum de 20 simultanés. Durée cumulée des lots, 2 h 23 min 37 s, dont 1 h 52 min 13 s de rejeu. Les deux analyses locales relisent les fichiers. Aucune deuxième campagne.

## Où la BCA intervient-elle ?

- **Moteur K en mode actif.** C01 et C02 s’activent ensemble 868 fois sur 54 jeux. C08, C11, C13, C24 et C25 rejoignent les deux premières dans les mêmes 84 expériences. COMB compte 79 applications, TEQU cinq. Les 78 confirmations locales et six crédits terminaux décrivent ces 84 expériences communes. Aucun changement supplémentaire de décision face à K. Le bénéfice propre à chaque règle demanderait un retrait séparé.
- **Lecteur K.3 en observation.** Sur 12 112 examens, C01 s’ouvre 12 069 fois dans 111 jeux. C02 s’ouvre 90 fois, dont 85 sur COMB et cinq sur TEQU. Les 84 questions complètes et les 778 indices de vide géométrique sur 53 jeux ne produisent aucun manque fonctionnel établi. La présence d’objets semblables est très fréquente. Le lecteur dispose encore de peu de moyens pour établir qu’un rôle est nécessaire, absent et vérifiable.
- **Les 21 autres cohérences.** Les cases vides du [tableau](coherences.csv) indiquent une absence de compteur actif dans K. La colonne de condition reprend les formulations historiques du catalogue. La colonne de suivi précise les limites du nouvel examen. Les contrôles ciblés de chaque étape ont leur propre périmètre.

## Les sept parcours supplémentaires depuis L1

Le [banc complémentaire](../rs05k4/README.md) mesure la recherche dans SIC avec les relations en observation. Ses résultats sont distincts de la campagne active. [Détail des niveaux, des plafonds et des contrôles](../rs05k4/niveaux.csv).

| Jeu | Témoin → recherche | Bilan |
|---|---|---|
| SS10 | 7 → 8 | 563 gestes. L8 en 153 avec un plafond de 160 actions par niveau. |
| SS11 | 5 → 6 | 214 gestes jusqu’au crédit L6, puis arrêt au L7. |
| SS12 | 0 → 0 | L1, 240 actions et une annulation. |
| SS13 | 0 → 0 | L1, 240 actions et une reprise. Deux crédits historiques à retrouver. |
| SS14 | 1 → 1 | L1 en 188, puis arrêt au L2. |
| SS15 | 0 → 0 | L1, 240 actions. Un crédit historique à retrouver. |
| PRSM | 6 → 6 | Six niveaux en 28 gestes. |

Le retrait de la recherche aux mêmes plafonds supprime les deux gains. Les lecteurs hérités et le classement restent présents. Les deux crédits étaient déjà connus des pilotes séparés. Ni un gain individuel de la BCA ou d’Inner Voice, ni un transfert spontané sur SS12 à SS15 ne sont démontrés.

## Décision par étape

| Étape | Ce que l’on garde | Limite |
|---|---|---|
| [K.2](../rs05k2/README.md) | Filiation et retrait des preuves | Séparer une proposition retirée d’une commande modifiée. |
| [K.3](../rs05k3/RESULTATS.md) | Prédictions et qualification des retours | Aucun réemploi sur CGWL et ESCT après gel. |
| [K.4](../rs05k4/README.md) | Recherche de suites sous contraintes au banc | Deux gains avec lecteurs spécialisés, aucun déclenchement sur les 111. |
| [K.5](../rs05k5/README.md) | Prix du test et du retour | Aucune économie globale du départage par souvenir. |
| [K.6](../rs05k6/README.md) | Révision locale des prédictions de mouvement | Parité sur SNAR. La généralisation du rôle reste ouverte. |

Le typage et 138 tests ciblés passent. La vérification des tickets et clôtures de continuité a réussi sur les 27 fichiers de référence de K, 28 jeux et 182 niveaux. Les traces chronologiques du pilote vérifient ses effets observables et ses séries. Elles ne fournissent pas tous les tickets exigés pour qualifier son intégration. Aucune bascule du site ou du moteur par défaut.

**Prochaine cible proposée** · [Relève d’une ressource sur SS11 L7](operations.md#prochaine-expérience-proposée). Commencer par les conditions d’ouverture de la recherche et comparer les retraits de la relation de maintien et du jugement de relève, puis réserver une autre famille avant réglage.
