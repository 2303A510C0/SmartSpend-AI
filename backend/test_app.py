import unittest

from app import app


class SmartSpendApiTests(unittest.TestCase):
    def setUp(self):
        self.client = app.test_client()

    def test_health_endpoint(self):
        response = self.client.get("/api/health")
        self.assertEqual(response.status_code, 200)
        self.assertTrue(response.get_json()["success"])

    def test_pricing_catalog_endpoint(self):
        response = self.client.get("/api/pricing")
        body = response.get_json()
        self.assertEqual(response.status_code, 200)
        self.assertGreater(len(body["models"]), 10)

    def test_analyze_calculates_token_cost(self):
        response = self.client.post("/api/analyze", json={
            "workloads": [{
                "id": "test-1",
                "provider": "Anthropic",
                "model": "Claude Sonnet 5.5",
                "requestsPerMonth": "100000",
                "inputTokens": "1200",
                "outputTokens": "400",
                "taskType": "Chat",
                "qualityRequirement": "Good enough is fine",
                "repeatedPrefixPercent": "30",
                "batchablePercent": "20",
            }]
        })
        body = response.get_json()
        self.assertEqual(response.status_code, 200)
        # 120M input tokens at $2/MTok + 40M output tokens at $10/MTok = $640.
        self.assertAlmostEqual(body["current_monthly_cost"], 640.0, places=6)
        self.assertEqual(body["workload_count"], 1)
        self.assertGreater(len(body["workloads"][0]["alternatives"]), 0)

    def test_unknown_model_returns_supported_list(self):
        response = self.client.post("/api/analyze", json={
            "workloads": [{
                "provider": "Anthropic", "model": "not-a-real-model",
                "requestsPerMonth": 100, "inputTokens": 100, "outputTokens": 100,
            }]
        })
        body = response.get_json()
        self.assertEqual(response.status_code, 422)
        self.assertGreater(len(body["supported_models"]), 0)

    def test_empty_workloads_returns_validation_error(self):
        response = self.client.post("/api/analyze", json={"workloads": []})
        self.assertEqual(response.status_code, 400)


if __name__ == "__main__":
    unittest.main()
