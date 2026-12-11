"""Negative controls on copies of the compact receipts. No solver or game."""
import unittest
from copy import deepcopy
from physical import audit
from verify import load

class Reader(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.active=load('candidate-sic')[1][154:]
        cls.deprived=load('deprived-sic')[1][154:]

    def test_truncation(self):
        # A plan mentioning the passage cannot demonstrate a future entry.
        obs=audit(self.active[:184-154])
        self.assertFalse(any(site.get('entries') for site in obs['sites']))

    def test_missing_geometry(self):
        rows=deepcopy(self.active)
        for r in rows:r['summary']={}
        self.assertEqual(audit(rows),{'unknown':'missing_public_geometry'})

    def test_occlusion(self):
        obs=audit(self.deprived)
        self.assertIn(178,[event[0] for event in obs['unknown']])
        self.assertFalse(any(site.get('entries') for site in obs['sites']))

    def test_gap_before_entry(self):
        obs=audit([r for r in self.active if r['sequence']!=185])
        self.assertIn([186,'discontinuity_or_recovery'],obs['unknown'])
        self.assertFalse(any(e.get('entry')==186 for s in obs['sites'] for e in s['events']))

    def test_incomplete_floor(self):
        rows=deepcopy(self.active)
        a,b=rows[185-155],rows[186-155]
        x,y=b['summary']['choice']['facts']['expected']
        ink=a['publicBefore']['frame'][y][x]
        a['publicAfter']['frame'][y][x]=ink
        b['publicBefore']['frame'][y][x]=ink
        obs=audit(rows)
        self.assertTrue(any(q[:2]==[186,'floor_not_verified_before_entry'] for q in obs['unknown']))
        self.assertFalse(any(e.get('entry')==186 for s in obs['sites'] for e in s['events']))

if __name__=='__main__':unittest.main()
