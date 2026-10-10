import psutil
from datetime import datetime, timezone
from typing import Dict, Any, Optional

class TelemetryService:
    def __init__(self):
        self._active_requests = 0
        self._queue_length = 0

    def increment_active_requests(self):
        self._active_requests += 1

    def decrement_active_requests(self):
        if self._active_requests > 0:
            self._active_requests -= 1

    def set_queue_length(self, count: int):
        self._queue_length = max(0, count)

    def get_hardware_telemetry(self) -> Dict[str, Any]:
        """
        Collects real system hardware telemetry using psutil.
        Labels every metric explicitly as Measured, Estimated, Simulated, or Unavailable.
        """
        # CPU
        try:
            cpu_pct = psutil.cpu_percent(interval=None)
            cpu_metric = {
                "value": round(cpu_pct, 1),
                "unit": "%",
                "reading_type": "Measured",
                "notes": "Sampled via psutil CPU monitor"
            }
        except Exception:
            cpu_metric = {"value": None, "unit": "%", "reading_type": "Unavailable", "notes": "CPU sensor inaccessible"}

        # Memory
        try:
            mem = psutil.virtual_memory()
            ram_pct_metric = {
                "value": round(mem.percent, 1),
                "unit": "%",
                "reading_type": "Measured",
                "notes": "psutil virtual memory usage"
            }
            ram_avail_metric = {
                "value": round(mem.available / (1024 ** 3), 2),
                "unit": "GB",
                "reading_type": "Measured",
                "notes": "Available physical RAM"
            }
            ram_total_metric = {
                "value": round(mem.total / (1024 ** 3), 2),
                "unit": "GB",
                "reading_type": "Measured",
                "notes": "Total physical RAM installed"
            }
        except Exception:
            ram_pct_metric = {"value": None, "unit": "%", "reading_type": "Unavailable"}
            ram_avail_metric = {"value": None, "unit": "GB", "reading_type": "Unavailable"}
            ram_total_metric = {"value": None, "unit": "GB", "reading_type": "Unavailable"}

        # GPU
        gpu_metric = {
            "value": None,
            "unit": "%",
            "reading_type": "Unavailable",
            "notes": "Dedicated GPU telemetry not detected or unsupported on host"
        }

        # Temperature
        temp_val = None
        temp_type = "Unavailable"
        if hasattr(psutil, "sensors_temperatures"):
            try:
                temps = psutil.sensors_temperatures()
                if temps:
                    for name, entries in temps.items():
                        if entries:
                            temp_val = round(entries[0].current, 1)
                            temp_type = "Measured"
                            break
            except Exception:
                pass
        
        temp_metric = {
            "value": temp_val,
            "unit": "°C",
            "reading_type": temp_type,
            "notes": "Hardware thermal sensor" if temp_type == "Measured" else "Thermal sensors unavailable on host OS"
        }

        # Power estimation model (TDP-based estimate: idle ~15W, max ~65W)
        cpu_val = cpu_metric.get("value") or 10.0
        # Estimated power = Base Idle (15W) + Dynamic load (up to 50W proportional to CPU utilization)
        est_power_watts = round(15.0 + (cpu_val / 100.0) * 50.0, 1)
        power_metric = {
            "value": est_power_watts,
            "unit": "W",
            "reading_type": "Estimated",
            "notes": "Host CPU TDP load model (15W base idle + dynamic load). Use external power-meter for Measured wall energy."
        }

        # Pressure state
        cpu_pressure = (cpu_metric["value"] or 0) > 75.0
        ram_pressure = (ram_avail_metric["value"] or 10.0) < 2.0
        pressure_state = "High" if (cpu_pressure and ram_pressure) else ("Moderate" if (cpu_pressure or ram_pressure) else "Normal")

        return {
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "cpu_percent": cpu_metric,
            "ram_percent": ram_pct_metric,
            "ram_available_gb": ram_avail_metric,
            "ram_total_gb": ram_total_metric,
            "gpu_percent": gpu_metric,
            "temperature_celsius": temp_metric,
            "power_watts": power_metric,
            "active_requests": self._active_requests,
            "queue_length": self._queue_length,
            "system_pressure_state": pressure_state
        }

telemetry_service = TelemetryService()
