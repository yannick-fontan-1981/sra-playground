# TEQU et TR87 — revue finale sur 8c289c99

Source native : `8c289c99fb7b31258f3e5cf169e4ba15d622db12`. Run [48481924547](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48481924547), job148931358692. Artefact16369628862, SHA256 `727b9bc35dd96a7cb2488bebfa83f708d0280e37b6a2d8bf55ce4848b1e531b9`.

## Résultat vérifié et portée

TEQU termine six niveaux et106actions, TR87 six niveaux et199actions. Leurs commandes, retours publics, préfixes par niveau et budgets restent identiques à F. Typage et30tests de la série passent. Aucun choix invalide, preuve future, étrangère ou non traçable dans ces reçus.

Les305actions sont relues dans l'ordre. Les deux textes de chaque action, hérité et composé, sont conservés dans les ledgers ; le texte581 de la même action sert de comparaison de delta. Les305ancres brutes ont été rehachées et les305ensembles publics avant/après comparés à581 avant la coupure de l'exécuteur. Les95pointeurs différés TR87 ont été vérifiés jusque dans la ligne publiée, son empreinte, son chemin JSON et les références avant/après. Ils ne justifient jamais rétrospectivement un Why.

| Jeu | Why candidat | Check candidat | Observed actif candidat | Observed propre proposé | Note du composé actif |
|---|---:|---:|---:|---:|---:|
| TEQU |102/106|106/106|4/106|102/102, tous immédiats|4,0/5|
| TR87 |195/199|187/199|0/199|187/187, dont95différés|4,0/5|

«Candidat» est un verdict éditorial sur ce champ, pas une admission en blanc dans le registre commun. La note exclut les retours proposés qui ne sont pas raccordés. Les notes F, fondées sur des échantillons, restent respectivement2,0 et2,1 et conservent leur source.

## Corrections et suivi du raisonnement

TEQU conserve maintenant l'alignement horizontal, distingue le repère source de la couleur effectivement déposée et relie chaque stade au test suivant. Les40placements nomment largeur et contacts du plan ; les24redimensionnements disent pourquoi préparer la largeur avant l'alignement ; les30retours d'alignement conservent la largeur mesurée. Le cas A8 ne dispose d'aucun témoin visuel de l'effet final sur l'ancien plateau : les deux marques déjà réunies sont un fait antérieur, la fin du niveau un retour officiel distinct.

TR87 explique les quatre tests d'un symbole déjà correct, la dérivation de la cible depuis la source et les règles, et les étapes intermédiaires des règles composées. A132 teste le premier effet d'une route, sans inventer un classement des contrôles. A151/153/156/159/162 préparent un futur test inconnu sans attribuer à une table provisoire une compatibilité non mesurée. A170 sépare l'arrivée immédiate du curseur de la cible du test ultérieur. Trente-trois retours nomment désormais le symbole qui vient de devenir correct.

Deltas relus : TEQU102Why,4Check,33retours proposés ; TR87187Why,88Check,33retours proposés. Les187faits de retour TR87 restent identiques à581. Les faits TEQU ajoutent seulement le contexte de préparation/stade, sans changer les gestes.

## Exemples avant/après et preuves

### TEQU — L1, action A1

- Hérité, observed : « The new layer below the source mark at row 30, column 5 carries a blue mark at row 47, column 3. »
- Composé actif : « 333 pixels changed. »
- Retour propre proposé : « The new layer at pixel (15, 48) appeared under the dark gray mark at pixel (5, 30). The new layer at pixel (15, 48) carried the blue mark at pixel (3, 47). The plan needs the test of 1 missing contribution. »
- Preuve : `lot5-artifacts/series-6-final.jsonl.audit.jsonl`, offset 0, 78668 octets, SHA256 `893be93678a8f331bf83b089d423db5414a09d62e4f255dcdfa0f3b01816f407`. Références avant/après et faits dans le ledger.
- Décision : The source mark is dark gray and the deposited contribution is blue. Check requests a visible mark without predicting the deposited color. The outline only needs horizontal coverage.

### TEQU — L1, action A4

- Hérité, observed : « The outline moved to cover the selected mark horizontally. »
- Composé actif : « 88 pixels changed. »
- Retour propre proposé : « The outline moved from pixel (51, 40) to pixel (35, 40). The horizontal span of the outline covers the reference at pixel (33, 22). SIC can test the combination of the observed contributions. »
- Preuve : `lot5-artifacts/series-6-final.jsonl.audit.jsonl`, offset 269623, 111281 octets, SHA256 `fbafc097f8a0bbf876889ddbeb000c4e5606f9a00d00aff8cad0570569500b3a`. Références avant/après et faits dans le ledger.
- Décision : Reference alignment authorizes the combination test. It does not assert that the reference is a source contribution.

### TEQU — L1, action A8

- Hérité, observed : « Before the final input, one layer held all the combined marks and the outline spanned the reference. The game recorded another completed level. »
- Composé actif : « SIC completed level 1. »
- Retour propre proposé : « The earlier layer at pixel (31, 32) carried 2 combined marks. The horizontal span of the outline at pixel (31, 24) covered the reference at pixel (33, 22). The exact effect of the final input remains unconfirmed. The game confirmed the completion of level 1. »
- Preuve : `lot5-artifacts/series-6-final.jsonl.audit.jsonl`, offset 774362, 231815 octets, SHA256 `d71dd7ba9470a43329f42aef2de433c8c876eb01b0b9c5204d1c6212c126ce41`. Références avant/après et faits dans le ledger.
- Décision : The before board proves two combined marks and horizontal coverage. No old-board final witness exists; exact final effect stays unconfirmed and official completion is reported separately.

### TEQU — L3, action A41

- Hérité, why : « The 7-unit outline lines up with the planned placement at row 32, column 39. After this placement, the model puts the bridge load on the contacts at row 37, column 27 and row 37, column 49. »
- Composé actif : « The outline has the width of 7 cells. The width and the position match the planned support and the modeled span can share the load between 2 lateral bearings. The plan uses the placement at pixel (39, 32) to connect both foundations. The modeled span would share the load between the contact at pixel (27, 37) and the contact at pixel (49, 37). »
- Preuve : `lot5-artifacts/series-6-final.jsonl.audit.jsonl`, offset 9408398, 285794 octets, SHA256 `2ff96cb94f89ea5caa86e619213c89009221ebc3528c4a0300ab6de1a38515f2`. Références avant/après et faits dans le ledger.
- Décision : The two lateral contacts (27,37) and (49,37) belong to the modeled load-sharing plan. Observed only claims measured span appearance and stock1→0.

### TR87 — L1, action A10

- Hérité, why : « The symbol in slot 1 already matches. SIC continues from that symbol to learn the next step of an edit it can use on the other slots. »
- Composé actif : « The pattern of the slot at pixel (18, 55) matches the required pattern. SIC tests Up at the slot at pixel (18, 55) to measure the next step of the cycle for the other slots. »
- Preuve : `lot5-artifacts/series-6-final.jsonl.audit.jsonl`, offset 29187756, 172998 octets, SHA256 `80ea6a319abfa80696c3c075f4e50922a2be9ca893029354ef216a863db979b5`. Références avant/après et faits dans le ledger.
- Décision : An already correct symbol is deliberately changed to measure the next cycle step for other slots. The higher mismatch count is a measured information cost.

### TR87 — L6, action A170

- Hérité, why : « This command prepares the test at rule 2’s output. As SIC looks for a table that turns the fixed source into the target, this is the shortest route it found to an unmeasured edit. It will test Up at rule 2’s output. »
- Composé actif : « Right prepares the test of Up at the result of the rule at pixel (52, 9) to move the selection from the result of the rule at pixel (26, 9) to the input of the rule at pixel (42, 9). The selected route minimizes the cost of the test of Up at the result of the rule at pixel (52, 9) over 3 commands. »
- Preuve : `lot5-artifacts/series-6-final.jsonl.audit.jsonl`, offset 92356405, 373071 octets, SHA256 `b093116272be9f90098edf36ff82f42de2776805abc099c3b1dedba1a70bf9ff`. Références avant/après et faits dans le ledger.
- Décision : Right immediately moves to the input at (42,9). The later test concerns the result at (52,9), after the remaining preparation.

### TR87 — L6, action A197

- Hérité, observed : « The cursor moved from rule 5’s input to rule 4’s output. The symbols stayed the same. »
- Composé actif : « 28 pixels changed. »
- Retour propre proposé : « The symbols stayed unchanged. The selection moved from the input of the rule at pixel (13, 33) to the result of the rule at pixel (52, 21). 1 mismatch remains. The fixed examples stayed unchanged. »
- Preuve : `lot5-artifacts/series-6-final.jsonl.audit.jsonl`, offset 105544970, 520308 octets, SHA256 `b35258ae2f828d238c392270274211bae72bd79bd0e00109cdd7249e6423cea8`. Références avant/après et faits dans le ledger.
- Décision : The next edit at (52,21) is derived from the fixed target at (15,57); this command only moves selection.


## Réserves communes conservées en orange

TEQU A27/A28/A50/A51 : le Why composé omet que la même commande avait produit l'arrivée antérieure. Check reste valable : les listes de pairs sont vides dans les trois premiers cas, et le pair réel reste nommé àA51. ÀA28, l'arrivée(60,62.5) contredit la cible(44,62.5) ; cette contradiction est préservée.

TR87 A27–30 : le Why commun perd les positions, la relation d'apparence ou le témoin de zéro mouvement du contrôle couplé. Les12Check communs A1–4,A27–30,A161,A163,A165,A166 sont absents. Les199Observed actifs restent génériques. Les cas et tests proposés sont remis dans le dossier d'intégration commune.

## Preuves visuelles

Quatorze paires TEQU et dix-huit TR87 ont été inspectées avant la coupure du shell. Les cinq planches sont régénérées depuis ces mêmes archives, avec les matrices complètes et les crops du résumé. Elles n'attestent pas un nouveau passage du viewer commun.

- [TEQU — stages](images/tequ-stages-8c289c99.png) : A1–8.
- [TEQU — supports](images/tequ-supports-8c289c99.png) : A27,A28,A41,A50,A51,A106.
- [TR87 — apprentissage](images/tr87-learning-8c289c99.png) : A9,A10,A16,A35,A70,A95.
- [TR87 — règles](images/tr87-rules-8c289c99.png) : A129,A132,A151,A170,A180,A197.
- [TR87 — fins](images/tr87-witnesses-8c289c99.png) : A26,A63,A91,A121,A150,A199 ; Frame1 de chaque action terminale.

## Actions à ouvrir et prochaine action exacte

Démarrer SIC depuisL1 ; g est le geste dans le niveau, A le compteur global.

- **TEQU** : L1g1–8 ; L2g4/A12 ; L3g1–2/A27–28 etg15/A41 ; L4g1–2/A50–51 ; L6g20/A106.
- **TR87** : L1g9–10 ; L2g17/A43 ; L5g11/A132 ; L6g1/A151,g20/A170,g47–49/A197–199.

Prochaine action commune : raccorder les retours typés immédiats/différés en conservant leur disponibilité temporelle, puis projeter les verdicts par champ et vérifier les mêmes images et liens dans le viewer. Ne pas attribuer de blanc ni publier le site depuis ce lot.
