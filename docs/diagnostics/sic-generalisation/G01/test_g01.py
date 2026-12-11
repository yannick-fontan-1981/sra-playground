"""Régressions sur archives et perturbations ciblées. Aucun moteur de jeu."""
from collections import Counter
from copy import deepcopy
import csv
import io
import json
import unittest

import catalogue as cat
import inventaire as inv
import indices


class Archives(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.rows = cat.entries()
        cls.obs = inv.blob(inv.ARCH + "strategies-observees.md")
        cls.prop = inv.blob(inv.ARCH + "composition-des-98-strategies.md")

    def test_exact(self):
        files = inv.build()
        self.assertEqual(len(files), 6)
        for name, body in files.items():
            self.assertEqual((inv.HERE / name).read_bytes(), body.encode(), name)
        data = json.loads(files["mesures.json"])
        self.assertEqual((data["jeux_F"], data["niveaux_F"], data["gestes_F"],
                          data["reprises_F"]), (109, 708, 19768, 5))
        self.assertEqual((data["recus_F"], data["effets_controles"]), (68, 10520))
        self.assertFalse(data["qualification_explicative_rapport_F"])
        self.assertEqual(sum(data["retours"].values()), 98)
        self.assertEqual(sum(data["comparaison"].values()), 98)
        self.assertEqual(data["gestes_sans_critere"], 636)
        self.assertEqual(sum(data["par_jeu_sans_critere"].values()), 636)
        for name, n, actions in [("criteres", 609, 19132), ("familles", 119, 19768)]:
            items = list(csv.DictReader(io.StringIO(files[name + ".csv"])))
            self.assertEqual(len(items), n)
            self.assertEqual(sum(int(x["gestes"]) for x in items), actions)
            for item in items:
                counts = dict(pair.split("=") for pair in item["detail"].split())
                self.assertEqual(len(counts), int(item["jeux"]))
                self.assertEqual(sum(map(int, counts.values())), int(item["gestes"]))

    def test_compositions(self):
        entries, operations = inv.inventory(self.obs, self.prop)
        self.assertEqual([p["mentions"] for p in operations],
                         [98, 43, 66, 49, 18, 20, 18, 40, 32, 35, 98, 98, 1, 14, 3])
        self.assertEqual(entries[37]["retour"], "Contredite")
        self.assertEqual(Counter(x["corpus"] for x in entries), {"ouvertures": 95, "ciblé": 3})
        self.assertEqual(sum(x["usages_session"] for x in entries[:95]), 1519)

    def test_changed_label(self):
        with self.assertRaisesRegex(ValueError, "alignement"):
            inv.inventory(self.obs.replace(b"Identifier la commande", b"Inverser la commande"), self.prop)

    def test_unknown_primitive(self):
        with self.assertRaisesRegex(ValueError, "P99"):
            inv.inventory(self.obs, self.prop.replace("→ P12".encode(), "→ P99".encode()))

    def test_no_relabelled_local_proof(self):
        proof = dict(game="SPOR", sourceSha=inv.ENGINE, kind="clean_local_native_replay",
                     runId=inv.RUN)
        with self.assertRaises(ValueError):
            inv.receipt(b"", proof, {"code": "SPOR"}, {})

    def test_damaged_receipt(self):
        proof = dict(game="LS19", sourceSha=inv.ENGINE, kind="github_actions_native_replay",
                     runId=inv.RUN, receiptSha256="0" * 64)
        with self.assertRaisesRegex(ValueError, "empreinte"):
            inv.receipt(b"{}", proof, {"code": "LS19"}, {})

    def test_comparison(self):
        rows = {r["observation"]["id"]: r["position_F"] for r in self.rows}
        self.assertEqual(rows["D91"]["constat"], "autre_niveau")
        self.assertEqual(rows["D91"]["commande_f"], "")
        self.assertEqual(rows["D94"]["constat"], "recu_du_run_absent")
        self.assertEqual(rows["D83"]["constat"], "commande_distincte")
        self.assertEqual(rows["D97"]["carte_f"], "P05")
        self.assertEqual(rows["D97"]["constat"], "meme_identifiant")
        self.assertEqual(rows["D78"]["constat"], "clic_cible_v8_inconnue")
        self.assertEqual(rows["D98"]["constat"], "clic_distinct_documente")
        self.assertEqual(rows["D98"]["commande_v8"], rows["D98"]["commande_f"])

    def test_changed_click(self):
        row = self.rows[-1]["observation"]
        op = {"level": 1, "criterion": None, "locations": {"executed": {"sha256": "a" * 64}}}
        with self.assertRaisesRegex(ValueError, "clic DICO"):
            inv.compare(dict(row, geste=1, niveau=1), op,
                        [[6, {"x": 25, "y": 36}, None, None, None, 1, None, None]])

    def test_explicit_links(self):
        rows = indices.build()
        self.assertEqual((cat.HERE / "indices.csv").read_bytes(), inv.table(rows).encode())
        self.assertEqual(Counter(x["retour_rapporte"] for x in rows),
                         {"immobile": 9, "marque_couverte": 8,
                          "deplacement_hors_marque": 1, "non_identifie": 1})
        self.assertEqual(sum(x["clic_deplace"] is True for x in rows), 5)
        self.assertEqual(sum(x["commande_test"] == 6 for x in rows), 7)

    def test_unrecognized_result(self):
        with self.assertRaisesRegex(ValueError, "examiner"):
            indices.label("The piece was detected.")

    def test_reference_out_of_order(self):
        sample = {"game": "TEST", "decisionRef": "c", "facts": {
            "rule": "subject_reaches_visible_indicator", "preview": {
                "basis": "observed_in_previous_level", "witness": {"before": "a", "after": "b"}}}}
        refs = {("TEST", key): {"sequence": i, "level": level}
                for key, i, level in [("a", 1, 1), ("b", 2, 1), ("c", 2, 2)]}
        with self.assertRaisesRegex(ValueError, "ordre"):
            indices.link(sample, refs, {})

    def test_filters(self):
        self.assertEqual(len(cat.select(self.rows, "P04")), 49)
        self.assertEqual(len(cat.select(self.rows, "LS19")), 3)
        self.assertEqual([x["observation"]["id"] for x in cat.select(self.rows, "r04")],
                         ["D80", "D91"])
        self.assertEqual(len(cat.select(self.rows, "D01")), 1)
        self.assertFalse(cat.select(self.rows, "P99"))
        self.assertEqual((cat.HERE / "INDEX.md").read_bytes(), cat.index(self.rows).encode())

    def test_unlinked_trial(self):
        def column(name, key):
            return {x[name][key]: deepcopy(x[name]) for x in self.rows}
        trials = column("proposition", "demarche")
        trials["D80"]["regle"] = "R99"
        with self.assertRaisesRegex(ValueError, "inconnue"):
            cat.assemble(column("regle", "regle"), trials, column("observation", "id"),
                         column("position_F", "id"))


if __name__ == "__main__":
    unittest.main()
