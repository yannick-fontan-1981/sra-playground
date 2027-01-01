# U823r · Conserver les échecs du premier tirage

[Critères gelés](U823-protocole.md) · [Tirage, extraits d'erreurs et six structures complètes](evidence/U823a-interruption.json.gz) · [Source](https://github.com/yannick-fontan-1981/sra-playground/tree/8491a8fb3a267ec28b9800ceed83a4882696d59b)

Les quatre processus se sont arrêtés dans la vérification du type `rows` de l'atlas, appelé par la restriction des correspondances. Sur cette voie une seule matrice peut compter au plus 512 lignes et 512 colonnes. Les structures d'indices 3, 7, 11, 15, 19 et 23 ont des résultats intégraux antérieurs à la reprise. Le premier essai global est incomplet. Il ne fournit aucun score de campagne.

**Reprise de mesure.** L'examinateur isole uniquement l'exception de type observée dans `binding-domains.mjs` pendant le choix. Il enregistre l'indice, le préfixe de gestes effectivement contrôlés et un échec. Il ne remplace aucune commande. Toutes les autres erreurs continuent de faire échouer le contrôle. Les débits de l'ultime calcul interrompu sont absents, son temps reste compté. Les tests provoquent le même défaut sur 513 lignes indépendantes. Aucune correction du lecteur dans cette révision.

Reprendre depuis le début les mêmes épisodes dans un dossier distinct. Exiger la même version de Node, les mêmes paramètres, la même graine, les mêmes mondes, les mêmes conditions et l'identité des empreintes de tous les modules du lecteur par rapport au premier lancement. Refaire ensuite une seconde fois dans de nouveaux processus. Comparer les six empreintes historiques des trajectoires, puis toutes celles des deux passages complets. Compter chaque exception comme échec au dénominateur prévu. Les comparaisons après correction du lecteur seront qualifiées séparément de développement sur ce tirage devenu exposé.

```sh
node --test --test-concurrency=2 tests/unified/isolated-rejection.test.mjs tests/unified/correspondence-reserve.test.mjs tests/unified/deficit-revisit.test.mjs
node scripts/unified/correspondence-challenge.mjs recover ../u-lab/U823-original 4 ../u-lab/U823-C
node scripts/unified/correspondence-challenge.mjs repeat ../u-lab/U823-again 4 ../u-lab/U823-original
```

Le dossier d'origine ne sert qu'à relire son fichier `origin.json.gz`. Pour une reproduction hors de cet espace, utiliser `read` et `save` de `scripts/unified/harness.mjs` pour enregistrer la propriété `plan` de l'archive d'interruption sous ce nom dans le dossier d'origine. Empreinte de ce plan `9d742fde048142c35b7ac47ca38cbd10223ad29cee59cb92ea850be62c634c54`.