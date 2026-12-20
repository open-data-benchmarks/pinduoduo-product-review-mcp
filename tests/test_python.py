import unittest
from pinduoduo_product_review_mcp import LIVE_PDD_CATALOG, parse_pdd_url, analyze_sku_prices, summarize_reviews, estimate_pdd_tco


class TestPddProd(unittest.TestCase):
    def test_catalog_15(self):
        self.assertEqual(len(LIVE_PDD_CATALOG["endpoints"]), 15)
        self.assertEqual(sum(1 for e in LIVE_PDD_CATALOG["endpoints"].values() if e["sandbox_eligible"]), 9)

    def test_parse(self):
        out = parse_pdd_url("https://mobile.yangkeduo.com/goods.html?goods_id=9876543210")
        self.assertTrue(out["valid"])
        self.assertEqual(out["product_id"], "9876543210")
        self.assertTrue(out["sandbox_eligible"])

    def test_sku_and_reviews(self):
        s = analyze_sku_prices([{"sku_id": "a", "group_price_cny": 12.5, "stock": 4}])
        self.assertEqual(s["min_group_price_cny"], 12.5)
        r = summarize_reviews([{"review_id": "1", "comment": "严重色差退货"}], http_status=429, arm="c")
        self.assertEqual(r["defect_review_count"], 1)
        self.assertEqual(r["recommended_remediation"]["experiment_ref"], "d2-pdd-c-b1")

    def test_tco(self):
        t = estimate_pdd_tco(1000, 1000, 1000, 1000)
        self.assertAlmostEqual(t["total_estimated_usd"], 33.79, places=2)


if __name__ == "__main__":
    unittest.main()
