"""Exercise AI readiness polling without downloading or loading a model."""
import unittest
from unittest.mock import Mock, patch

from scripts.docker_smoke import check_health


def health_response(available):
    response = Mock()
    response.json.return_value = {
        'status': 'healthy',
        'local_ai': {'available': available, 'reason': 'Model is not installed'},
    }
    return response


class DockerSmokeReadinessTests(unittest.TestCase):
    def test_baseline_does_not_wait_for_model(self):
        session = Mock()
        session.get.return_value = health_response(False)
        with patch('scripts.docker_smoke.time.sleep') as sleep:
            status = check_health(session, 'http://localhost:3000', require_ai=False)
        self.assertFalse(status['local_ai']['available'])
        session.get.assert_called_once_with('http://localhost:3000/health', timeout=10)
        sleep.assert_not_called()

    def test_ai_waits_for_model_to_become_available(self):
        session = Mock()
        session.get.side_effect = [health_response(False), health_response(True)]
        with patch('scripts.docker_smoke.time.monotonic', side_effect=[0, 0]), patch('scripts.docker_smoke.time.sleep') as sleep:
            status = check_health(session, 'http://localhost:3000', require_ai=True)
        self.assertTrue(status['local_ai']['available'])
        self.assertEqual(session.get.call_count, 2)
        sleep.assert_called_once_with(2)

    def test_ai_timeout_reports_last_model_status(self):
        session = Mock()
        session.get.return_value = health_response(False)
        with patch('scripts.docker_smoke.time.monotonic', side_effect=[0, 30]), self.assertRaisesRegex(
            SystemExit, 'Model is not installed'
        ):
            check_health(session, 'http://localhost:3000', require_ai=True)


if __name__ == '__main__':
    unittest.main()
