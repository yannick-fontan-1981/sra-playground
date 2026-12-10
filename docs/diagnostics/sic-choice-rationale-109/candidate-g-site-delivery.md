# Candidate G — viewer livré dans Playground 381

**La version 381 est publiée, avec les accès privés existants.** La publication est confirmée par les API de déploiement et de version du Site. L’intégration et la source du Site ont le même arbre que le commit testé par GitHub Actions.

[Ouvrir la revue conservée, ESCT action 85](https://sra-playground.yannick-fontan.chatgpt.site/sic-g-review.html?game=ESCT&action=85). Les douze raccourcis prioritaires sont présents en haut de cette page. La session conserve les parcours L1–L6 et utilise le même renderer Resolution Summary que Playground ; elle lit les reçus existants et ne lance pas un nouveau rejeu.

## Provenance de la livraison

| État | Référence |
| --- | --- |
| Source native G | `81e97572a31cb2b1592d21ab0f71e86de0d32066` |
| Registre d’admission figé | `0c827bf5528733f7d86d3bb5b19717768cae1de3` |
| Code du viewer sauvegardé | `2202585ccb70d73cac335380b5a47fcd8b4ad89b` |
| Tête qualifiée de PR 318 | `3c923cd8b34b422afebbe77fa3ba85a837be32d7` |
| Fusion testée par Actions | `1443a640d1105031801af8e7a97e82c4f35f4b97` |
| Intégration sur main | `966661d1a2537918c5bb9be20f980efafdabd2ef` |
| Version Site | **381** |
| Source du Site | `fb501f8e435257dcec4f3a55cb5cb4c68d826672` |
| Arbre commun tête / test / main / Site | `aca21b630dfefb09a62a188d98d4a1322242b16e` |

La source Site garde son propre historique Git. Son SHA diffère de celui de main, mais les arbres complets sont identiques. Les 89 ressources du paquet envoyé correspondent octet pour octet au bundle vérifié ; le 90e fichier est le manifeste d’hébergement du projet. Le rapport JSON distingue l’archive gzip envoyée de la représentation tar sauvegardée par le service.

## Résultat humain et admission

| Jeu | Why blanc / orange | Check blanc / orange | Observed blanc / orange | Total blanc / orange | Note G /5 |
| --- | ---: | ---: | ---: | ---: | ---: |
| FT09 | 75 / 0 | 75 / 0 | 75 / 0 | **225 / 0** | **4,5** |
| SPOR | 89 / 32 | 102 / 19 | 113 / 8 | **304 / 59** | **3,9** |
| ESCT | 39 / 79 | 101 / 17 | 89 / 29 | **229 / 125** | **3,4** |
| Total | 203 / 111 | 278 / 36 | 277 / 37 | **758 / 184** | — |

Aucun champ affiché n’est absent. Les notes restent provisoires et rattachées aux six niveaux intégralement relus de chaque reçu G : 75, 121 et 118 actions. Elles ne sont pas recalculées d’après le nombre de champs blancs.

Le gel précédent `6f7c4cda` reproduit bien 759 blancs / 183 orange et reste archivé. Un seul des 942 champs change : **Why ESCT 85** revient en orange, car l’ancienne phrase exprime plus clairement le signal attendu et le moment de libérer la pièce. Les 941 autres lignes restent strictement identiques. Check85 et Observed85 restent blancs. Aucun producteur ni reçu natif n’est modifié par ce correctif.

La lecture chronologique complémentaire couvre sept niveaux complets, soit 124 actions et 372 champs. Elle conserve les questions restantes dans le rapport dédié ; elle ne certifie pas les anciennes phrases orange par leur simple maintien.

## Actions exactes à ouvrir

Les numéros globaux sont ceux de la session depuis L1. Le numéro du geste dans le niveau est fourni pour éviter toute ambiguïté. B = blanc composé qualifié ; O = ancienne explication orange.

| Jeu | Niveau | Action globale | Geste dans le niveau | Why / Check / Observed | Point de lecture |
| --- | ---: | ---: | ---: | --- | --- |
| FT09 | 6 | **63** | 1 | B / B / B | Test de deux cellules, contrainte du motif et réparation prévue. |
| FT09 | 6 | **64** | 2 | B / B / B | Réemploi du retour acquis et lien avec le plan initial. |
| FT09 | 6 | **75** | 13 | B / B / B | Changement vert → jaune et confirmation de fin du niveau. |
| SPOR | 2 | **23** | 9 | O / O / B | Tache noire devenue blanche ; transfert encore non confirmé. |
| SPOR | 3 | **31** | 3 | B / B / B | Différence entre pixels gris et verts, sans conclure à un transfert. |
| SPOR | 4 | **48** | 3 | B / B / B | Même distinction et retour vers la preuve du niveau précédent. |
| ESCT | 3 | **40** | 7 | O / B / B | L’échéance absolue reste insuffisamment expliquée. |
| ESCT | 5 | **81** | 5 | O / B / B | Maintien essayé ; observation masquée et incertitude explicite. |
| ESCT | 5 | **82** | 6 | O / B / B | Déplacement vers la case à ouvrir. |
| ESCT | 5 | **83** | 7 | O / B / B | Ouverture observée du passage voisin. |
| ESCT | 5 | **84** | 8 | B / B / B | Retour du curseur après l’ouverture et nouveau repère observé. |
| ESCT | 6 | **115** | 22 | O / B / B | Réouverture ; l’expression « earlier square » reste ambiguë. |
| ESCT, complément | 5 | **85** | 9 | O / B / B | Libération déclenchée par le repère attendu ; Why conservé en orange. |

Pour les douze priorités initiales, les **36 champs** comptent **29 blancs et sept orange**. Les 12 liens principaux ont été suivis effectivement, et les images ont été ouvertes. Le rapport distingue les lectures DOM, les captures visibles et les cibles vérifiées statiquement ; il ne prétend pas que tous les renvois secondaires ont été ouverts.

## Vérifications techniques et natives

- Export exact de 314 résumés natifs et 942 comparaisons ; 79 tests ciblés, TypeScript et build Vite réussis.
- Continuité locale G81 : 27 jeux, 175 niveaux, 8 551 commandes et trois resets ; contrat terminé avec code 0 ; source propre et 4 866 fichiers identiques avant/après. WA30 est réutilisé, les 26 autres jeux ont été collectés en série. Ce lot ne qualifie pas des budgets chronométriques.
- CI sur la fusion 1443a640 : **30/30 jobs de continuité réussis**, y compris le contrôle requis « Executed series and final reconciliation ». Les cohortes vérifiées donnent 27 jeux / 175 niveaux / 8 551 commandes / trois resets. SS08 et SS09 ajoutent chacun huit niveaux, avec 463 et 739 commandes, séparément.
- CI stricte sur 1443a640 : **11/11 jobs réussis** ; 10 jeux, 69 niveaux, 3 308 commandes, zéro reset/undo, dans les budgets d’origine de ce sous-ensemble.

Les archives CI téléchargées et vérifiées sont conservées dans [g-pr318-ci-evidence.tar.gz](g-pr318-ci-evidence.tar.gz). Les SHA des reçus locaux et distants restent distincts, même quand leurs compteurs coïncident. **F reste la dernière campagne complète vérifiée sur 109 jeux et 708 niveaux.**

## Portée du contrôle navigateur

Le contrôle interactif documenté a été effectué dans le viewer local. Le navigateur cloud a rencontré l’accès privé du Site puis un écran de connexion ChatGPT ; aucun compte n’a été connecté pour ce contrôle. La publication hébergée est confirmée par le service, avec le même arbre source et le même contenu du bundle vérifié. Aucun contrôle visuel après authentification sur la version hébergée n’est revendiqué.

## Prochain objectif

Préparer la prochaine amélioration de clarté sans réattribuer les preuves G à un nouveau producteur : préciser le rattachement des coordonnées au repère et le signal attendu d’ESCT 85, l’échéance 40, le maintien masqué 81–83 et la case 115 ; expliquer les changements qui autorisent les retests SPOR ; rendre directs les liens de restauration FT09. Toute phrase candidate modifiée doit être relue séparément dans Why, Check et Observed, avec son reçu et son SHA. Les 17 Check ESCT sans composition et les 106 jeux encore documentés par échantillons F restent explicitement ouverts.

## Pièces de contrôle

- [Admission corrigée](candidate-g-post-chronology-admission-freeze.md)
- [Revue chronologique](candidate-g-priority-chronological-review.md)
- [Viewer, champs, captures et liens](candidate-g-viewer-verification.md)
- [Build et journaux](candidate-g-viewer-build-verification.md)
- [Continuité locale G](candidate-g-continuity-verification.md)
- [Contrôles GitHub et identité des arbres](pr318-gates.md)
- [Reçu structuré de publication](candidate-g-site-delivery.json)
