export interface User {
  id: string;
  email: string;
  full_name: string;
  role: 'user' | 'admin';
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
}

export interface TelemetryMetric {
  value: number | null;
  unit: string;
  reading_type: 'Measured' | 'Estimated' | 'Simulated' | 'Unavailable';
  notes?: string;
}

export interface HardwareTelemetry {
  timestamp: string;
  cpu_percent: TelemetryMetric;
  ram_percent: TelemetryMetric;
  ram_available_gb: TelemetryMetric;
  ram_total_gb: TelemetryMetric;
  gpu_percent: TelemetryMetric;
  temperature_celsius: TelemetryMetric;
  power_watts: TelemetryMetric;
  active_requests: number;
  queue_length: number;
  system_pressure_state: 'Normal' | 'Moderate' | 'High';
}

export interface Integration {
  id: string;
  name: string;
  category: string;
  integration_type: string;
  url: string;
  description?: string;
  is_enabled: boolean;
  allow_localhost: boolean;
  config: Record<string, any>;
  has_api_key: boolean;
  created_at: string;
  updated_at: string;
}

export interface Device {
  id: string;
  registration_id: string;
  nickname: string;
  os: string;
  app_version: string;
  is_active: boolean;
  is_revoked: boolean;
  first_registered_at: string;
  last_seen_at: string;
}

export interface InstallationEvent {
  id: string;
  event_type: 'download' | 'installation' | 'activation' | 'revocation';
  verification_status: 'verified' | 'unverified' | 'pending';
  integration_id?: string;
  device_id?: string;
  details: Record<string, any>;
  created_at: string;
}

export interface BenchmarkRun {
  id: string;
  model_name: string;
  mode: 'baseline' | 'adaptive';
  status: 'pending' | 'running' | 'completed' | 'stopped' | 'failed';
  trial_count: number;
  warmup_count: number;
  config: Record<string, any>;
  summary_metrics: Record<string, any>;
  started_at: string;
  completed_at?: string;
  results_count: number;
}

export interface BenchmarkResult {
  id: string;
  run_id: string;
  prompt_id: string;
  prompt_text?: string;
  trial_number: number;
  latency_ms: number;
  input_tokens: number;
  output_tokens: number;
  hardware_metrics: Record<string, any>;
  meter_start_wh?: number;
  meter_end_wh?: number;
  energy_joules?: number;
  idle_adjusted_joules?: number;
  energy_reading_type: 'Measured' | 'Estimated' | 'Simulated' | 'Unavailable';
  response_text?: string;
  quality_score?: number;
  error_message?: string;
  controller_decision: Record<string, any>;
  created_at: string;
}

export interface DashboardSummary {
  total_devices: number;
  active_devices: number;
  total_benchmarks: number;
  baseline_energy_joules: number | null;
  adaptive_energy_joules: number | null;
  energy_saved_percent: number | null;
  energy_diff_joules: number | null;
  average_latency_ms: number | null;
  recent_activity: Array<{
    id: string;
    event_type: string;
    status: string;
    timestamp: string;
    details: Record<string, any>;
  }>;
  hardware_status: HardwareTelemetry;
}

export interface AdminSummary {
  total_users: number;
  total_devices: number;
  verified_installations: number;
  verified_activations: number;
  total_integrations: number;
  total_benchmarks: number;
  service_health: Record<string, any>;
  recent_errors: Array<Record<string, any>>;
}
