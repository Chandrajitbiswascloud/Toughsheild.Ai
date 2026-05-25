import unittest
import json
from app import app

class ToughshieldTestCase(unittest.TestCase):
    def setUp(self):
        app.config['TESTING'] = True
        self.client = app.test_client()

    def test_home(self):
        """Test home endpoint response."""
        response = self.client.get('/')
        self.assertEqual(response.status_code, 200)
        self.assertIn(b"TOUGHSHIELD.AI", response.data)

    def test_analyze_url_safe(self):
        """Test that a legitimate URL is classified with low risk."""
        payload = {"url": "https://www.google.com"}
        response = self.client.post('/analyze-url', 
                                    data=json.dumps(payload),
                                    content_type='application/json')
        self.assertEqual(response.status_code, 200)
        data = response.get_json()
        self.assertIn("analysis", data)
        self.assertIn("Safe", data["analysis"])

    def test_analyze_url_malicious(self):
        """Test that a suspicious/dangerous phishing URL is detected."""
        payload = {"url": "http://g00gle.com/login-verify-wallet-recover"}
        response = self.client.post('/analyze-url', 
                                    data=json.dumps(payload),
                                    content_type='application/json')
        self.assertEqual(response.status_code, 200)
        data = response.get_json()
        self.assertIn("analysis", data)
        # Should be classified as Dangerous or Suspicious due to spoof domain and keywords
        self.assertTrue("Dangerous" in data["analysis"] or "Suspicious" in data["analysis"])

    def test_analyze_message_safe(self):
        """Test that a standard conversational message is classified as safe."""
        payload = {"message": "Hey there! Let's catch up tomorrow afternoon."}
        response = self.client.post('/analyze-message', 
                                    data=json.dumps(payload),
                                    content_type='application/json')
        self.assertEqual(response.status_code, 200)
        data = response.get_json()
        self.assertIn("analysis", data)
        self.assertIn("Safe", data["analysis"])

    def test_analyze_message_scam(self):
        """Test that a scam/spam message triggers warnings."""
        payload = {"message": "URGENT: Your bank account is blocked. Verify account immediately by clicking the link to send OTP."}
        response = self.client.post('/analyze-message', 
                                    data=json.dumps(payload),
                                    content_type='application/json')
        self.assertEqual(response.status_code, 200)
        data = response.get_json()
        self.assertIn("analysis", data)
        self.assertTrue("Scam" in data["analysis"] or "Suspicious" in data["analysis"])

    def test_analyze_wallet_safe(self):
        """Test that normal crypto-related queries are marked low risk."""
        payload = {"text": "I am interested in learning more about blockchain and ethereum technology."}
        response = self.client.post('/analyze-wallet', 
                                    data=json.dumps(payload),
                                    content_type='application/json')
        self.assertEqual(response.status_code, 200)
        data = response.get_json()
        self.assertIn("analysis", data)
        self.assertIn("Low Risk", data["analysis"])

    def test_analyze_wallet_scam(self):
        """Test that seed phrase/wallet connection scams are caught."""
        payload = {"text": "Claim your airdrop reward now! Connect wallet and enter your seed phrase to approve transaction."}
        response = self.client.post('/analyze-wallet', 
                                    data=json.dumps(payload),
                                    content_type='application/json')
        self.assertEqual(response.status_code, 200)
        data = response.get_json()
        self.assertIn("analysis", data)
        self.assertTrue("Scam" in data["analysis"] or "Suspicious" in data["analysis"])

if __name__ == '__main__':
    unittest.main()
