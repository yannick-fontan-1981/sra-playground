# Intégration de la campagne 10

## Projection et reconstitution

La projection commune passe par `withTenthCampaign`, qui appelle `withNinthCampaign`, puis les campagnes antérieures. Le registre du lot ne remplace pas le registre partagé. Pour reconstruire C9, inverser C10 avec `ninthRegistry`; pour C8, inverser ensuite C9 avec `eighthRegistry`; pour C7, inverser ensuite C8 avec `seventhRegistry`. Chaque inversion vérifie les signatures, les empreintes des avis et les longueurs initiales des tableaux creux.

La [présence des candidats C9](../campaign-9/checks/candidate-fields.json) a été extraite du corpus C9 avant l’évolution des lecteurs : 71 actions et 139 champs sans candidat. Les quatre Check CWSE renouvelés en C10 appartenaient à ces absences. Le filtre appartient exclusivement à la reconstitution historique; il ne supprime aucun candidat de la campagne courante. Les listes de C7 et C8 restent conservées.

Les reçus natifs restent séparés : `bdb3c184bbfdb9cd1a26e931571075f5c1c4da31` pour les 21 jeux hors SS07 et `bfd8373355acf35ddb00ad0db7a2c67112d58462` pour SS07. Les nouveaux lecteurs interprètent les faits archivés; la qualification de campagne vérifie que leur transmission et les décisions natives restent compatibles.

## Références et recouvrement

Le [contrôle C10](checks/compare.py) utilise un dépôt bare isolé sous `/tmp`, sans checkout des branches étrangères et sans modification de leurs références. Il respecte les fichiers omis par le checkout sparse. Exemple depuis la racine :

```sh
python docs/diagnostics/sic-clarity-lot-2/campaign-10/checks/compare.py --refresh --cache /tmp/lot2-c10-overlap --output docs/diagnostics/sic-clarity-lot-2/campaign-10/checks/overlap.json --require-final
```

Le drapeau `--require-final` exige les douze positions effectivement relues : quatre Observed RE86 (A25, A78, A139, A164), quatre champs SK48 (Check et Observed A96–97) et quatre Check CWSE (A51–52, A113–114). Il exige aussi 10 142 signatures du lot, huit admissions et quatre reformulations, à partir des 10 134 admissions de C9. Sans ce drapeau, le fichier indique explicitement son statut de préaudit.

Le [contrôle du registre final](checks/overlap.json), après le [préaudit](checks/overlap-pre.json), confirme exactement douze changements : huit admissions et quatre reformulations, 10 142 signatures du lot et 11 336 signatures externes préservées. Les références ci-dessous ont été relevées avant le premier push de qualification; elles seront relues après les contrôles GitHub.

| Branche | SHA relevé |
|---|---|
| main | `1e48ce6c03513fe87ef14be3f751fe5031a7fd01` |
| lot 1 | `898717c9d4ce4b7fd6212dfa4e476bc69cd22a2c` |
| lot 2 | `f37a475fe74f4f3c4b5cb87b691b48bc0b8d566c` |
| lot 3 | `78ff8aac5f8bcfe869777f02f1c1a9fe6ad6ea95` |
| lot 4 | `d74f659ae1e18bb2f40b314f3fff7dafbfd32ed0` |
| lot 5 | `cc9f92067419788319676db00cff9a8ef0c85a05` |

Aucune des douze positions prévues ou effectivement modifiées de C10 ne recoupe les deltas des autres branches de lot. Entre les deux relevés, le delta de registre du lot 3 passe de 2 326 à 2 362 positions sans créer de recouvrement C10. Les 11 336 signatures extérieures aux 22 jeux sont toutes identiques à C9. Les 219 Check partagés SS07 restent distincts, les 23 cas historiques restent identiques et aucune position SS07 n’est modifiée par C10.

À ce stade avant commit, `matchesLocalHead` et `matchesRemoteLot2` valent `false` puisque le code de campagne est encore dans le checkout. La clôture doit renouveler ce contrôle après le push et vérifier la concordance des sources.

## Les deux renouvellements successifs du lot 5

Le lot 5 a renouvelé à nouveau ses 26 Check SS07 à texte identique pendant sa campagne 6. Le reçu de campagne 5 ne pouvait donc plus rejoindre directement les signatures courantes. Le contrôle C9 signalait ce décalage : sa preuve de campagne 5 seule donnait zéro extrémité courante concordante sur 26.

Le contrôle C10 vérifie désormais les deux liens individuels, sans importer les signatures du lot 5 :

| Reçu du lot 5 | Source | Run | Liens vérifiés |
|---|---|---:|---:|
| `campagne-5-signatures.json` | `817d3b1ba8c21b86c501dad71ad486b0b0e6d5db` | 48700193413 | 26 |
| `campagne-6-signatures.json` | `2c26eef61de36a482495b4e143317d7f056ac7aa` | 48710417075 | 26 |

Pour chacun des 26 gestes, le texte précédent égale le texte renouvelé, la signature `before` rejoint l’extrémité précédente et la dernière signature égale celle de la branche actuelle. Les 52 liens et les empreintes de texte sont enregistrés dans le contrôle. Un renouvellement ultérieur non documenté échouera à nouveau; aucune signature n’est acceptée par simple appartenance à une famille.

## Limites de la comparaison

Les registres sans recouvrement ne prouvent pas la compatibilité de toutes les sources. La comparaison à trois voies constate encore des conflits dans les grammaires communes, la projection et, selon les branches, le rendu et le contrôle de conservation. Les détails par fichier restent dans les JSON. Une fusion générale des cinq branches devra réconcilier les producteurs, les preuves et les registres, puis vérifier le code combiné.

La campagne 10 ne fusionne aucune branche étrangère et ne publie pas le site. La synchronisation depuis `main` et sa comparaison distante après qualification sont consignées dans le bilan de clôture. Les contrôles de conservation, continuité et Chromium qualifient le code de campagne; ils ne simulent pas la future fusion générale des cinq lots.

## Vérification après le push

Le [relevé de clôture](checks/overlap-close.json) retrouve le code et le registre de `69491465ac3511f0f5d14b43fdd1098a4f01bf69` localement et à distance. Les douze positions modifiées sont disjointes des changements des autres lots. Les 219 Check SS07 restent distincts. Les 23 cas historiques et les 52 liens individuels du lot 5 sont vérifiés sur les nouvelles têtes. Les conflits de code entre branches demeurent à traiter lors de l’intégration coordonnée.
