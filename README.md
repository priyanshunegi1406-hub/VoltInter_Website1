# VoltInfer — Full-Stack Hardware-Aware Adaptive LLM Inference & Energy Benchmarking Platform

VoltInfer is an end-to-end full-stack web platform designed to bridge high-parameter LLM inference with live host physical telemetry and real-world energy benchmarking.

It dynamically adapts token generation budgets, enforces CPU and thermal backpressure limits, routes traffic across local engines (Ollama) and OpenAI-compatible gateways, and captures external watt-hour measurements without unverified claims or fake layer pruning.

---

## Architecture & Technology Stack

### Backend
- **Python 3.11+ / FastAPI**: Asynchronous REST API with OpenAPI/Swagger documentation.
- **SQLAlchemy 2.0**: Relational ORM mapping with SQLite database for local development (PostgreSQL compatible).
- **Argon2id (`argon2-cffi`)**: Cryptographically secure, memory-hard password hashing.
- **PyJWT**: Secure signed Bearer token authentication.
- **psutil 7.2+**: Direct hardware telemetry sampling (CPU load %, physical memory, thermal sensors).
- **Adaptive Controller**: Prompt-complexity classification (`LOW`, `MEDIUM`, `HIGH`) and dynamic hardware backpressure mitigation.
- **SSRF Defense**: Strict URI scheme, loopback authorization flags, and private cloud metadata network blocking.

### Frontend
- **React 18 & TypeScript**: Component-driven SPA architecture.
- **Vite 5**: Optimized HMR development server and production bundler.
- **Tailwind CSS**: Dark technical interface with glassmorphism, glowing telemetry indicators, and navy/cyan palette (`#070C18`, `#00E5FF`).
- **Recharts**: Interactive trial energy distribution and latency charts.
- **Lucide Icons**: Technical iconography.

---

## Core Features

1. **User Authentication & Role Isolation**
   - User registration with unique email validation and password confirmation.
   - Argon2id password hashing — raw passwords are never stored or recoverable.
   - Resource isolation: user devices, integrations, and benchmarks are isolated from other users.
   - Administrative panel with user status control and system audit logs.

2. **Software & Integration Gateway**
   - Register endpoints: Local Ollama (`/api/generate`), OpenAI-compatible APIs (`/v1/chat/completions`), Custom HTTP services, or Software download links.
   - Live "Test Connection" latency probe with HTTP status reporting.
   - "Run Test Inference": Routes prompts directly through VoltInfer's adaptive proxy.
   - Anti-SSRF protection blocking unauthorized internal network traversal.

3. **Hardware-Aware Adaptive Controller**
   - Compares **Baseline** (unconstrained static allocation) vs **Adaptive** mode.
   - Dynamic token budgeting scaled to prompt complexity.
   - Thermal & memory throttling when CPU exceeds pressure threshold or RAM drops below minimum limits.
   - Transparent explanations provided for every routing decision.

4. **Honest Telemetry & Energy Benchmarking**
   - Strict label classification: **Measured**, **Estimated**, **Simulated**, or **Unavailable**.
   - No fake layer-skipping or simulated physical temperatures.
   - External watt-hour meter input: Calculates exact wall energy in Joules:
     $$\text{Energy in Joules} = \Delta\text{Wh} \times 3600$$
     $$\text{Energy Saved (\%)} = \left(\frac{\text{Baseline Energy} - \text{Adaptive Energy}}{\text{Baseline Energy}}\right) \times 100$$
   - Displays unavailable metrics as "Not available", never zero.
   - One-click CSV export of raw benchmark trial data.

5. **Device Management & Activation Audit**
   - Privacy-preserving random registration identifiers (`volt-dev-xxxx`).
   - Clearly separates download events, installation events, verified activations, and active devices.

---

## Quick Start on Windows

### 1. Prerequisites
- Python 3.11+
- Node.js v18+ & npm

### 2. Backend Setup
From the root workspace:
```powershell
cd backend
python -m pip install -r requirements.txt
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```
API Documentation will be live at: `http://127.0.0.1:8000/docs`

Default Admin Credentials:
- **Email:** `admin@voltinfer.internal`
- **Password:** `AdminSecurePassword123!`

### 3. Frontend Setup
In a second terminal window:
```powershell
cd frontend
npm install
npm run dev
```
Open your browser at `http://localhost:5173`.

### 4. Running Automated Tests
Run the comprehensive backend test suite:
```powershell
python -m pytest backend/tests/test_all.py -v
```

---

## API Endpoints Summary

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/auth/register` | Register new user account with Argon2id hash |
| `POST` | `/api/auth/login` | Authenticate user and issue JWT Bearer token |
| `POST` | `/api/auth/logout` | Revoke session |
| `GET` | `/api/users/me` | Retrieve authenticated profile |
| `PATCH` | `/api/users/me` | Update profile information |
| `POST` | `/api/users/me/change-password` | Update account password |
| `GET` | `/api/dashboard/summary` | Account KPI metrics, wall energy, and live status |
| `GET` | `/api/telemetry/current` | Live host CPU %, RAM, power model, and pressure state |
| `GET` | `/api/integrations` | List registered software endpoints |
| `POST` | `/api/integrations` | Register software/model with SSRF validation |
| `POST` | `/api/integrations/{id}/test` | Test endpoint connectivity |
| `POST` | `/api/integrations/{id}/infer` | Run test inference through VoltInfer adaptive proxy |
| `DELETE`| `/api/integrations/{id}` | Remove integration |
| `GET` | `/api/devices` | List registered devices |
| `POST` | `/api/devices/register` | Issue random `volt-dev-xxxx` registration credentials |
| `POST` | `/api/devices/{id}/revoke` | Revoke device authorization |
| `POST` | `/api/benchmarks` | Launch comparative baseline/adaptive trial run |
| `GET` | `/api/benchmarks` | List benchmark history |
| `GET` | `/api/benchmarks/{id}` | Retrieve run summary and results |
| `GET` | `/api/benchmarks/{id}/export` | Download trial results as CSV |
| `GET` | `/api/admin/summary` | Aggregate cluster metrics and health (Admin only) |
| `GET` | `/api/admin/users` | Manage registered accounts (Admin only) |
| `POST` | `/api/admin/users/{id}/toggle-status` | Toggle user active/suspended status |
| `GET` | `/api/admin/logs` | Security and audit log feed (Admin only) |
| `GET` | `/api/health` | Service health check |
