import time
import httpx
from typing import Dict, Any, Optional
from app.services.telemetry import telemetry_service
from app.services.controller import adaptive_controller

class InferenceEngine:
    """
    Executes inference across registered endpoints (Ollama, OpenAI-compatible, custom HTTP)
    or fallback local engine, wrapping requests in hardware-aware controller decisions.
    """

    async def execute_inference(
        self,
        prompt: str,
        integration_data: Optional[Dict[str, Any]] = None,
        model_name: str = "default",
        mode: str = "adaptive",
        user_max_tokens: int = 1024,
        temperature: float = 0.7,
        custom_settings: Optional[Dict[str, Any]] = None
    ) -> Dict[str, Any]:
        """
        Executes a single inference request with adaptive control and telemetry tracking.
        """
        telemetry_service.increment_active_requests()
        start_time = time.perf_counter()
        
        # 1. Evaluate controller plan
        cpu_thresh = 75.0
        min_ram = 2.0
        max_concurrent = 4
        if custom_settings:
            cpu_thresh = custom_settings.get("cpu_pressure_threshold", cpu_thresh)
            min_ram = custom_settings.get("min_ram_gb", min_ram)
            max_concurrent = custom_settings.get("max_concurrent_requests", max_concurrent)

        plan = adaptive_controller.evaluate_inference_plan(
            prompt=prompt,
            mode=mode,
            user_max_tokens=user_max_tokens,
            cpu_threshold=cpu_thresh,
            min_ram_gb=min_ram,
            max_concurrent=max_concurrent
        )

        effective_max_tokens = plan["applied_max_tokens"]
        effective_temp = plan["applied_temperature"]

        response_text = ""
        prompt_tokens = len(prompt.split())
        completion_tokens = 0
        error_msg = None

        try:
            # Check if an external integration was provided
            if integration_data and integration_data.get("url"):
                url = integration_data["url"]
                itype = integration_data.get("integration_type", "local_service")
                api_key = integration_data.get("api_key")

                headers = {"Content-Type": "application/json"}
                if api_key:
                    headers["Authorization"] = f"Bearer {api_key}"

                async with httpx.AsyncClient(timeout=30.0) as client:
                    if itype == "openai_compatible":
                        payload = {
                            "model": model_name if model_name != "default" else "gpt-3.5-turbo",
                            "messages": [{"role": "user", "content": prompt}],
                            "max_tokens": effective_max_tokens,
                            "temperature": effective_temp
                        }
                        target_url = url if "/v1/" in url else f"{url.rstrip('/')}/v1/chat/completions"
                        resp = await client.post(target_url, json=payload, headers=headers)
                        if resp.status_code == 200:
                            data = resp.json()
                            choices = data.get("choices", [])
                            if choices:
                                response_text = choices[0].get("message", {}).get("content", "")
                            usage = data.get("usage", {})
                            prompt_tokens = usage.get("prompt_tokens", prompt_tokens)
                            completion_tokens = usage.get("completion_tokens", len(response_text.split()))
                        else:
                            error_msg = f"HTTP {resp.status_code}: {resp.text[:200]}"

                    elif itype == "local_service":  # Ollama format
                        payload = {
                            "model": model_name if model_name != "default" else "llama3",
                            "prompt": prompt,
                            "stream": False,
                            "options": {
                                "num_predict": effective_max_tokens,
                                "temperature": effective_temp
                            }
                        }
                        target_url = url if "/api/generate" in url else f"{url.rstrip('/')}/api/generate"
                        resp = await client.post(target_url, json=payload, headers=headers)
                        if resp.status_code == 200:
                            data = resp.json()
                            response_text = data.get("response", "")
                            prompt_tokens = data.get("prompt_eval_count", prompt_tokens)
                            completion_tokens = data.get("eval_count", len(response_text.split()))
                        else:
                            error_msg = f"Local service error {resp.status_code}: {resp.text[:200]}"
                    else:
                        # Generic custom HTTP
                        payload = {
                            "prompt": prompt,
                            "max_tokens": effective_max_tokens,
                            "temperature": effective_temp
                        }
                        resp = await client.post(url, json=payload, headers=headers)
                        if resp.status_code == 200:
                            data = resp.json()
                            response_text = data.get("response", data.get("text", str(data)))
                            completion_tokens = len(response_text.split())
                        else:
                            error_msg = f"Custom endpoint error {resp.status_code}: {resp.text[:200]}"
            else:
                # Built-in High-Efficiency Local Inference Simulation
                # Generates realistic structured responses with proportional token budgets
                response_text, prompt_tokens, completion_tokens = self._generate_builtin_response(
                    prompt=prompt,
                    max_tokens=effective_max_tokens,
                    mode=mode,
                    complexity=plan["prompt_complexity"]
                )

        except Exception as e:
            error_msg = f"Inference execution failed: {str(e)}"
            response_text = f"[VoltInfer Fallback Response]: Request encountered an upstream error: {str(e)}"
            completion_tokens = len(response_text.split())

        end_time = time.perf_counter()
        latency_ms = round((end_time - start_time) * 1000.0, 2)
        telemetry_service.decrement_active_requests()

        current_telemetry = telemetry_service.get_hardware_telemetry()

        return {
            "response_text": response_text,
            "model": model_name,
            "mode": mode,
            "prompt_tokens": prompt_tokens,
            "completion_tokens": completion_tokens,
            "latency_ms": latency_ms,
            "error_message": error_msg,
            "hardware_telemetry": current_telemetry,
            "controller_decision": plan,
            "applied_settings": {
                "max_tokens": effective_max_tokens,
                "temperature": effective_temp
            }
        }

    def _generate_builtin_response(self, prompt: str, max_tokens: int, mode: str, complexity: str) -> tuple[str, int, int]:
        """
        Built-in deterministic response generator for standalone testing and lightweight environments.
        """
        p_tokens = max(1, len(prompt.split()))
        
        # In adaptive mode with Low complexity, answers are concise and to the point
        if mode == "adaptive" and complexity == "LOW":
            answer = f"VoltInfer Adaptive Answer: Direct solution to '{prompt[:40]}...'. Analyzed and rendered within optimized {max_tokens} token budget."
        elif mode == "adaptive" and complexity == "MEDIUM":
            answer = (
                f"VoltInfer Adaptive Answer: Synthesized explanation for query: {prompt[:50]}.\n"
                f"- Key finding: System resources stabilized.\n"
                f"- Efficiency: Bounded generation to {max_tokens} tokens to prevent runaway compute waste."
            )
        elif mode == "baseline":
            answer = (
                f"VoltInfer Baseline Answer: Detailed complete evaluation for prompt: {prompt}.\n"
                f"Expanded generation path: In baseline mode, the inference engine allocates the maximum unconstrained token buffer ({max_tokens} tokens), "
                f"simulating standard full-context generation without hardware pressure backpressure or early stopping."
            )
        else:
            answer = f"VoltInfer Answer: Comprehensive response to query '{prompt[:60]}...' generated under {complexity} complexity profile."

        # Simulate small compute time proportional to tokens
        sim_tokens = min(max_tokens, max(12, len(answer.split())))
        return answer, p_tokens, sim_tokens

inference_engine = InferenceEngine()
