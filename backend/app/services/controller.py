import re
from typing import Dict, Any, Tuple
from app.services.telemetry import telemetry_service

class AdaptiveController:
    """
    Hardware-Aware Adaptive Inference Controller.
    Classifies prompt complexity and adjusts generation parameters dynamically
    based on real-time CPU utilization and available RAM.
    """
    
    # Reasoning patterns that denote high cognitive/token requirements
    COMPLEX_PATTERNS = [
        r"\b(?:explain in detail|step by step|compare and contrast|derive|prove|synthesize)\b",
        r"\b(?:algorithm|implementation|architecture|refactor|benchmark|analyze)\b",
        r"\b(?:code|function|class|def |import |SELECT |WHERE |JOIN )\b",
        r"\b(?:mathematical|formula|equations?|calculate|proof)\b"
    ]
    
    MODERATE_PATTERNS = [
        r"\b(?:summarize|describe|outline|list|examples?|advantages?|disadvantages?)\b",
        r"\b(?:how to|why does|what is the difference|history of)\b"
    ]

    def classify_prompt_complexity(self, prompt: str) -> Tuple[str, Dict[str, Any]]:
        """
        Evaluates prompt complexity into LOW, MEDIUM, or HIGH.
        Based on length, vocabulary richness, and domain reasoning triggers.
        """
        text = prompt.strip()
        words = text.split()
        word_count = len(words)
        char_count = len(text)
        
        # Count regex complexity matches
        high_matches = sum(len(re.findall(pat, text, re.IGNORECASE)) for pat in self.COMPLEX_PATTERNS)
        mod_matches = sum(len(re.findall(pat, text, re.IGNORECASE)) for pat in self.MODERATE_PATTERNS)

        score = 0.0
        
        # Word count contribution
        if word_count > 150:
            score += 3.0
        elif word_count > 50:
            score += 2.0
        elif word_count > 15:
            score += 1.0
        
        # Keyword pattern contribution
        score += high_matches * 1.5
        score += mod_matches * 0.8
        
        # Question/Code complexity
        if "```" in text or "def " in text:
            score += 2.5
        
        if score >= 4.0:
            classification = "HIGH"
            recommended_budget = 1536
        elif score >= 2.0:
            classification = "MEDIUM"
            recommended_budget = 768
        else:
            classification = "LOW"
            recommended_budget = 256
            
        details = {
            "score": round(score, 2),
            "word_count": word_count,
            "char_count": char_count,
            "high_markers_found": high_matches,
            "mod_markers_found": mod_matches,
            "recommended_budget": recommended_budget
        }
        return classification, details

    def evaluate_inference_plan(
        self,
        prompt: str,
        mode: str = "adaptive",
        user_max_tokens: int = 1024,
        cpu_threshold: float = 75.0,
        min_ram_gb: float = 2.0,
        max_concurrent: int = 4
    ) -> Dict[str, Any]:
        """
        Determines the execution strategy and parameters for an inference request.
        """
        mode_clean = mode.lower().strip()
        telemetry = telemetry_service.get_hardware_telemetry()
        
        curr_cpu = telemetry["cpu_percent"]["value"] or 0.0
        curr_ram_avail = telemetry["ram_available_gb"]["value"] or 8.0
        active_reqs = telemetry["active_requests"]
        
        cpu_pressured = curr_cpu >= cpu_threshold
        ram_pressured = curr_ram_avail <= min_ram_gb
        concurrency_saturated = active_reqs >= max_concurrent

        complexity_class, complexity_info = self.classify_prompt_complexity(prompt)

        # 1. BASELINE MODE (unadjusted, maximal static parameters)
        if mode_clean == "baseline":
            applied_max_tokens = max(user_max_tokens, 1024)
            applied_temp = 0.7
            explanation = (
                f"Baseline Mode active: Executing with static maximum token budget ({applied_max_tokens}) "
                f"without hardware telemetry throttling or prompt-complexity budgeting."
            )
            return {
                "mode": "baseline",
                "prompt_complexity": complexity_class,
                "complexity_details": complexity_info,
                "cpu_pressure_detected": cpu_pressured,
                "ram_pressure_detected": ram_pressured,
                "applied_max_tokens": applied_max_tokens,
                "applied_temperature": applied_temp,
                "throttled": False,
                "explanation": explanation,
                "telemetry_snapshot": telemetry
            }

        # 2. ADAPTIVE MODE (hardware-aware & complexity-scaled)
        base_budget = complexity_info["recommended_budget"]
        token_budget = min(user_max_tokens, base_budget)
        applied_temp = 0.7
        throttled = False
        reasons = []

        reasons.append(f"Prompt classified as {complexity_class} complexity (budget baseline: {base_budget} tokens)")

        # Hardware-aware pressure mitigation
        if cpu_pressured:
            token_budget = int(token_budget * 0.75)
            applied_temp = 0.5  # Lower temperature reduces exploratory decoding steps
            throttled = True
            reasons.append(f"High CPU pressure ({curr_cpu}% >= {cpu_threshold}% threshold): reduced token budget by 25%")
        
        if ram_pressured:
            token_budget = int(token_budget * 0.70)
            throttled = True
            reasons.append(f"Low available RAM ({curr_ram_avail}GB <= {min_ram_gb}GB threshold): constrained memory allocation")

        if concurrency_saturated:
            reasons.append(f"Concurrent requests ({active_reqs}) reached capacity limit ({max_concurrent})")

        # Ensure sensible lower and upper boundaries
        applied_max_tokens = max(64, min(token_budget, user_max_tokens))

        explanation = "; ".join(reasons) + f". Final budget allocated: {applied_max_tokens} tokens."

        return {
            "mode": "adaptive",
            "prompt_complexity": complexity_class,
            "complexity_details": complexity_info,
            "cpu_pressure_detected": cpu_pressured,
            "ram_pressure_detected": ram_pressured,
            "applied_max_tokens": applied_max_tokens,
            "applied_temperature": applied_temp,
            "throttled": throttled,
            "explanation": explanation,
            "telemetry_snapshot": telemetry
        }

adaptive_controller = AdaptiveController()
