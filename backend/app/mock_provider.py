
import time


class MockModelProvider:
    """Simulates an AI model for ModelTrace testing."""

    def __init__(self, model_version="mock-v1"):
        self.model_version = model_version

    def generate_response(self, prompt):
        """Generate a simulated response for a prompt."""

        start_time = time.time()

        if self.model_version == "mock-v1":
            response = "Paris"

        elif self.model_version == "mock-v2":
            response = "London"

        else:
            response = "I don't know"

        latency_ms = (time.time() - start_time) * 1000

        return {
            "response": response,
            "model_version": self.model_version,
            "latency_ms": latency_ms
        }
