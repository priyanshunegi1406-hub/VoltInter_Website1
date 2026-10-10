from typing import Optional, Dict, Any, Tuple

class EnergyService:
    """
    Handles energy computation, meter calculations, and savings analysis.
    Explicitly distinguishes Measured (external power meter) vs Estimated (TDP model) vs Unavailable.
    """
    IDLE_BASE_WATTS = 15.0  # Laptop average idle power in watts

    @staticmethod
    def calculate_trial_energy(
        meter_start_wh: Optional[float],
        meter_end_wh: Optional[float],
        duration_seconds: float,
        avg_power_watts: Optional[float]
    ) -> Dict[str, Any]:
        """
        Calculates wall energy in Joules and idle-adjusted energy.
        """
        # Case 1: Valid external power-meter readings provided
        if meter_start_wh is not None and meter_end_wh is not None and meter_end_wh >= meter_start_wh:
            delta_wh = meter_end_wh - meter_start_wh
            wall_joules = delta_wh * 3600.0  # Joules = Wh * 3600
            idle_joules = EnergyService.IDLE_BASE_WATTS * duration_seconds
            idle_adjusted_joules = max(0.0, wall_joules - idle_joules)
            return {
                "energy_joules": round(wall_joules, 2),
                "idle_adjusted_joules": round(idle_adjusted_joules, 2),
                "reading_type": "Measured",
                "notes": f"Measured directly via external meter (ΔWh: {delta_wh:.4f})"
            }
        
        # Case 2: Estimated via host power model
        if avg_power_watts is not None and avg_power_watts > 0:
            wall_joules = avg_power_watts * duration_seconds
            idle_joules = EnergyService.IDLE_BASE_WATTS * duration_seconds
            idle_adjusted_joules = max(0.0, wall_joules - idle_joules)
            return {
                "energy_joules": round(wall_joules, 2),
                "idle_adjusted_joules": round(idle_adjusted_joules, 2),
                "reading_type": "Estimated",
                "notes": f"Estimated via CPU load TDP model ({avg_power_watts:.1f}W over {duration_seconds:.2f}s)"
            }

        # Case 3: Unavailable
        return {
            "energy_joules": None,
            "idle_adjusted_joules": None,
            "reading_type": "Unavailable",
            "notes": "No valid meter reading or power telemetry available"
        }

    @staticmethod
    def calculate_energy_savings(
        baseline_joules: Optional[float],
        adaptive_joules: Optional[float]
    ) -> Dict[str, Any]:
        """
        Calculates percentage savings:
        Energy saved (%) = ((baseline energy − adaptive energy) / baseline energy) × 100
        Returns None if valid comparable energy measurements are missing.
        """
        if baseline_joules is None or adaptive_joules is None or baseline_joules <= 0:
            return {
                "energy_saved_percent": None,
                "difference_joules": None,
                "is_valid": False,
                "status": "Not available (requires both baseline and adaptive energy measurements)"
            }

        diff_joules = baseline_joules - adaptive_joules
        saved_pct = (diff_joules / baseline_joules) * 100.0

        return {
            "energy_saved_percent": round(saved_pct, 2),
            "difference_joules": round(diff_joules, 2),
            "is_valid": True,
            "status": "Calculated"
        }

energy_service = EnergyService()
