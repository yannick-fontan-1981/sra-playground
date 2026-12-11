"""Altérations volontaires du pilote. Lancer depuis lot-01."""
import unittest

from verifier import read, verify


class Pilot(unittest.TestCase):
    def setUp(self):
        self.items = read()
        self.by_id = {f["id"]: f for f in self.items}

    def reject(self):
        with self.assertRaises(ValueError):
            verify(self.items)

    def test_scopes(self):
        counts = verify(self.items)
        self.assertEqual(sum(counts.values()), 23)
        self.assertEqual(counts["retour_rapporte", "compatible"], 8)
        self.assertEqual(counts["retour_rapporte", "contredite"], 10)
        self.assertEqual(counts["retour_rapporte", "indeterminee"], 1)

    def test_duplicate(self):
        self.items[-1] = self.items[0]
        self.reject()

    def test_missing(self):
        self.items.pop()
        self.reject()

    def test_recr_tracking_loss(self):
        self.by_id["R11-RECR-A090"]["relation_observee"] = "contredite"
        self.reject()

    def test_motion_not_hit(self):
        self.by_id["R11-WA30-A548"]["relation_observee"] = "compatible"
        self.reject()

    def test_substituted_click(self):
        d = self.by_id["R17-D63"]
        d["cible_v8"] = d["contraste_F"]["xy"]
        self.reject()

    def test_invented_v8_credit(self):
        self.by_id["R17-D78"]["apres"]["credit"] = "Passage"
        self.reject()

    def test_switched_session(self):
        self.by_id["PRSM-A124"]["session"] = "natif 555"
        self.reject()

    def test_future(self):
        self.by_id["R11-ZIPP-A024"]["temoins"] = [23, 24]
        self.reject()

    def test_wrong_port_witness(self):
        self.by_id["R11-PORT-A099"]["temoins"] = [49, 50]
        self.reject()

    def test_foreign_evidence(self):
        self.by_id["R11-G50T-A028"]["sources"][2]["fichier"] = "other.json"
        self.reject()

    def test_incorrect_sha(self):
        self.items[0]["sources"][0]["sha"] = "e" * 40
        self.reject()

    def test_no_rival(self):
        self.items[0]["hypotheses"][0]["rivale"] = ""
        self.reject()

    def test_unexplained_unknown(self):
        self.by_id["PRSM-A059"]["limites"] = ["Résumé incomplet"]
        self.reject()

    def test_different_receipt(self):
        self.by_id["PRSM-A059"]["natif"]["xy"] = [48, 37]
        self.reject()

    def test_false_citation(self):
        self.by_id["R11-CAVA-A008"]["preuve_F"]["citations"] = {}
        self.reject()

    def test_wrong_projection(self):
        self.by_id["R11-GIGO-A025"]["preuve_F"]["test"]["sha256"] = "0" * 64
        self.reject()

    def test_false_witness_box(self):
        self.by_id["R11-CGWL-A126"]["preuve_F"]["temoin"]["boite"] = [0, 0, 1, 1]
        self.reject()


if __name__ == "__main__":
    unittest.main()
