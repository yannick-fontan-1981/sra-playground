# Historique des gels du lot 4

Les points de reprise ci-dessous sont datés par leur source. Lire [progress.md](progress.md) pour l’état courant.

Les [quatre liens GRIL](series-18/links-final.json) ont été revérifiés sur la source 19e5f602, [Chromium 45b093dc](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48616085196). Les 24 champs et les 24 images concordent. Les quatre liens PIPE restent couverts par la première vérification du gel a6c98319.

| Série | Source vérifiée | Portée |
|---|---|---|
| [23](series-23/README.md) | a2a65831 et c0b8c90f | 228 commandes. PORT 110 retours proposés, SERI 33, TICT 49. |
| [25](series-25/GABA.md) | [c0b8c90f](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48615755273) | GABA A1–447. Les 439 mouvements intermédiaires ont leur constat. 310 retours proposés. |
| [26](series-26/CRAF.md) | [911c85c9](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48615840036) | 259 gestes, 34 tests. 93 retours CRAF, 93 [MIND](series-26/MIND.md), 60 [HANO](series-26/HANO.md). |

[Série 27](series-27/README.md) vérifiée sur [394c4680](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48615742940) puis [f5674073](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48616184057). CN04, SC25 et S5I5 conservent leurs 645 commandes. 618 Why, 625 Check et 480 Observed proposés. A196 de S5I5 distingue l’allongement de la rotation de A195. [Série 28](series-28/README.md) vérifiée sur [a4fe005c](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48615648677) et [f494cb81](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48617003732). 328 gestes, 312 Why, 321 Check et 247 Observed proposés. HPDL distingue le bleu intermédiaire du cyan à A44–45. Prochain contrôle sur le [contrat de continuité](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48616356921) puis rapprochement des 18 retraits proposés.

## Historique de travail

Branche `codex/sic-clarity-lot-4`, issue de main après la PR #318 `966661d1a2537918c5bb9be20f980efafdabd2ef`. Dernier gel de code vérifié `df61125cbbc05a50ab896a0842747e6c99190f7e`, [run 48560920199](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48560920199). Dernier commit de matrices contrôlé `84e37299d7872f45e08f1eba6cb337608c4f51b0`.

[Remise et notes par jeu](delivery.md) · [Actions dans Playground](playground-actions.md) · [Index](review-index.json) · [Cas communs](common-integration.md) · [Vérification](checked.json)

## Deuxième passe · [GRIL](series-18/README.md) vérifié

[19e5f602](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48613939492) a reproduit les 74 gestes de GRIL et les 447 de GABA. GRIL passe à 4,2 sur 5 avec 55 Why, 60 Check et 57 Observed proposés. Le Why de A72 est résolu par A61. Prochain contrôle dans Chromium sur ces reçus exacts. Pour GABA, la mesure de chaque position intermédiaire doit être publiée dans le préfixe avant la fin du déplacement.

Le typage a détecté un conflit de nom dans la lecture du badge avant tout geste sur 080f7b3d, 275a7e47, 1e5de63a et d91e959b. Correction sur a4fe005c. Les essais de reprise portent sur les mêmes jeux depuis L1.

## Deuxième passe · retours et positions

[0552cd36](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48613515330) a reproduit les 259 commandes de CRAF, MIND et HANO. Le retour des trente sélections HANO attendait la fin de la paire. Il doit être consigné dès la sélection. Les assertions sur l'ordre des adjectifs de GRIL (6e655d6f) puis sur le début de séquence MIND (19b7cd9e) ont interrompu ces essais avant la première commande. [Nouvel essai GRIL et GABA](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48613939492) sur 19e5f602.

Les matrices de PORT (110/116/110) et SERI (7/49/33) sont déposées dans series-23. L'ordre est Why, Check, Observed. Prochaine vérification sur FOGW L6 A135–138, HPDL L6 A44–45 et ZIPP L6 A101. Contrôler le badge au retour avant de lire le choix suivant.

## Deuxième passe · contrôles en cours

Le [rejeu a2a65831](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48612507907) confirme les 228 gestes de PORT, SERI et TICT. PORT A104 nomme l’entrée, la sortie et la paire active après le passage. SERI A29 situe les deux cartes. À TICT A48, revoir l’article et distinguer le rôle des deux marques avant de proposer la phrase. Sur WA30, 282 retours supplémentaires sont proposés après mesure, dont sept contradictions. Le registre de production reste intact.

Prochain contrôle sur [6e655d6f](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48613229451) avec GRIL A72 puis GABA A356–358. Dans la série suivante, contrôler CRAF A5, MIND A32 et HANO A42.

## Deuxième passe · vérifications du 10 décembre

| Source vérifiée | Portée | Résultat |
|---|---|---|
| [a6c98319](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48609286466) | GRIL, [GARE](series-19/GARE.md), [PIPE](series-20/README.md) | 214 commandes, 18 niveaux, 72 tests. Les 16 raisons manquantes sont produites. |
| [73390649](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48610737817) | Navigateur sur a6c98319 | [Huit liens](series-18/links.json), 48 champs et 48 images. GRIL A40→29, A41→32, A42→35, A72→61. PIPE A49–51→42, A84→61. Registre conservé. |
| [4eb95e1c](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48609588446) | [SKBN](series-21/SKBN.md) et contrôle SK48 | 109 et 348 gestes, 14 niveaux, 3 tests. [Trois autres familles](series-21/README.md) examinées sur les preuves intégrées. |
| [254fc266](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48610143593) | [WA30](series-22/WA30.md) | 613 gestes, neuf niveaux. A558 mesure deux cases, dont une contredit le plan. |
| [0c2e214e](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48611288458) | PORT, SERI et TICT | 228 gestes. Répétition de deux positions après « at » sur PORT, retours TICT identiques à l’héritage. À réviser. |
| [9ea32ec6](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48611304467) | GRIL | L’ancre visible de A57 est conservée. Ordre des mots à revoir pour les rangs des cartes. |

Le typage et la comparaison native passent à chaque gel ci-dessus. Les matrices nouvelles contiennent des propositions et aucune admission. Les 25 écarts de GARE et les 43 de PIPE face à F portent sur la taille des listes de preuves. Les effets des 214 commandes, tous les préfixes et budgets concordent. Le [reconstructeur](matrix.py) vérifie chaque ligne, ses preuves, son texte hérité et ses deux observations. Paramètres dans l’ordre, ZIP du contrôle publié, ZIP du rejeu et fichier de décisions du jeu.

Prochaine action exacte — vérifier la nouvelle formulation de PORT L6 A104, SERI L6 A29 et TICT L6 A48–49 puis les cinq et six premières positions de la banque jaune à GRIL A72.

## Deuxième passe · référence intégrée

Le 10 décembre, branche avancée de `38018880` à `8ba33093ab9a5df17b87dfc1e78ff1cf37d76a65` par avance rapide après vérification de l’ascendance. La PR #319 inclut les cinq sources et la version privée 382. Le registre et la projection publiés sont désormais la référence de comparaison. Les chiffres ci-dessous restent les décisions historiques du premier lot. Les travaux ci-dessous ne republient rien.

[Reproduction du registre](pass-2.md) validée sur `de5de44c8b2c38b6753ed5469a3ea9751202bd7a`, [run 48607263988](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48607263988). Sur les trois priorités, GARE A1–16 sont les seules raisons manquantes au gel commun. Le petit test de GRIL sur `0432dfbf` passe les tests de rôle mais échoue au typage avant le rejeu. Les annotations sont corrigées à `6a111622`.

Séries 18–20, [gel a6c98319](https://github.com/yannick-fontan-1981/sra-playground/commit/a6c98319b45392a6d1a211f9e7feab9b589e70af) et [contrôle commun aux trois jeux](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48609286466). L5 A29 → L6 A40 relie le contour aux deux coordonnées. La comparaison jaune de L6 A61 conserve l’élimination de la cinquième carte pour la soumission A72. GARE sépare les deux horizons. PIPE mesure chaque pas avant la clôture du préfixe. Revoir les trois matrices avant de modifier les propositions.

Prochaine action exacte — relire SKBN L2 A24–28 puis L3 A43–46 avec SK48 comme contrôle du transfert. Rapprocher les 1 148 actions de la série 13 avec les reçus intégrés. Ne pas généraliser un déplacement à partir d’un centre déjà occupé.

Contrôle initial — reproduire les couleurs des 21 jeux depuis les archives de [la campagne commune](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48573613590) sur `fb3ba515` avec le lecteur intégré, puis comparer les témoins de GRIL L5 A29, 32, 35 aux actions L6 A40–43. Sur les cinq branches, le transfert de la préparation est partagé avec le lot 5. Préserver ses autres rôles. Le raccord des mesures est partagé avec le lot 2.

## Première passe · point historique

Au rapprochement des cinq lots, ouvrir **GRIL L5 A29 puis L6 A40–43**, avec [ces quatre images](gril/selector-40-43.md). Sur A40, vérifier que la source du clic antérieur est le retour de A29 en (27, 5) et que la cible actuelle est le bouton bleu en (22, 5). Confirmer le rôle du cadre blanc et le changement des six cartes, sans attribuer à A40 le but de A43. Garder les trois champs de A40 orange tant que ce test ne passe pas. Enchaîner avec GARE L5 A39–41, PIPE L5 A42→49 puis WA30 L9 A558→559.

Les 21 revues textuelles sont terminées. Les journaux complets sont dans les artefacts des runs. Réutiliser les reçus individuels avant toute nouvelle exécution. Les prochains changements concernent le rapprochement commun, le rendu, le viewer et les décisions d’admission. Aucun changement de main ni publication.

## Résultat vérifié

- **3 882 actions sur 136 niveaux**, 11 646 champs évalués séparément. 4 727 candidats au blanc, dont 2 126 Why, 2 578 Check et 23 Observed. 6 918 orange et un Why ouvert, GRIL L6 A72, en repli. Aucune activation. Les 444 repères du guide correspondent aux matrices.
- Sur les 128 raisons absentes des trois priorités, 111 sont produites. Les 17 restantes appartiennent aux producteurs communs, GARE A1–16 et PIPE A13.
- En série 17, 613 gestes sur neuf niveaux, 56 tests, trace, effets, préfixes et budgets identiques à F. Le Check générique de WA30 A558 situe à présent les deux conditions. La pièce à bord noir en (4, 13) explique la reprise A559. Les [preuves et décisions](series-17/WA30-full-df61125c.md) incluent la pièce distante de A81 et les témoins anciens A612–613.
- Les [quatre jeux communs](series-13/README.md) sont relus sur `4f9d2632957dfafcb9752a870435ca91d6ac4bc4` et gardent F comme seule source. Les 17 jeux rejoués restent rattachés aux SHAs individuels. Pour GARE et PIPE, les effets physiques concordent malgré `sameEffects=false` sur le compte de preuves. SERI a terminé dans un ancien run en échec sur CN04. CN04 a depuis réussi séparément.

## Reçus depuis le palier cb6c65ca

| Série | SHA et run | Jeux | Actions | Tests |
|---|---|---|---:|---:|
| [08](series-08/README.md) | [16bdfeec](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48549299005) | GABA, MIND | 540 | 52 |
| [09](series-09/README.md) | [10fd60d6](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48550738326) | GABA, HANO, HPDL | 561 | 63 |
| [10](series-10/README.md) | [a60842f2](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48552165913) | GABA, MIND, HANO | 600 | 68 |
| [11](series-11/README.md) | [6568ecba](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48553431672) | GABA, CRAF, ZIPP | 654 | 101 |
| [12](series-12/README.md) | [0cbd3acd](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48555376899) | PORT, S5I5, SC25 | 521 | 26 |
| [14](series-14/README.md) | [39bb2c62](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48556879253) | S5I5, WA30 | 865 | 70 |
| [15](series-15/README.md) | [e09ef02a](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48559107195) | S5I5, WA30, FOGW | 1038 | 112 |
| [16](series-16/README.md) | [ff6c10c2](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48559430935) | CN04 | 240 | 18 |
| [17](series-17/README.md) | [df61125c](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48560920199) | WA30 | 613 | 56 |

Ne pas additionner les passages successifs d’un même jeu. Le premier essai de la série 15 sur `f304b755` s’est arrêté au typage avant le rejeu. Il est documenté dans la [série 15](series-15/README.md). La série 16 rétablit les suites de tests distinctes de PORT et CN04. Les [remises historiques](delivery-d34b1d49.md) restent consultables. Les actions et les notes courantes sont celles de [l’index consolidé](review-index.json).
