import csv
import io
from datetime import datetime, timezone
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Response
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.models import User, BenchmarkRun, BenchmarkResult, Integration, SystemLog
from app.schemas import (
    BenchmarkCreateRequest,
    BenchmarkRunResponse,
    BenchmarkResultResponse
)
from app.routers.deps import get_current_user
from app.services.inference import inference_engine
from app.services.energy import energy_service
from app.services.telemetry import telemetry_service

router = APIRouter(prefix="/benchmarks", tags=["Energy Benchmarking"])

@router.get("", response_model=List[BenchmarkRunResponse])
def list_benchmark_runs(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    runs = db.query(BenchmarkRun).filter(
        BenchmarkRun.user_id == current_user.id
    ).order_by(BenchmarkRun.started_at.desc()).all()
    
    resp = []
    for r in runs:
        item = BenchmarkRunResponse.model_validate(r)
        item.results_count = len(r.results)
        resp.append(item)
    return resp

@router.post("", response_model=BenchmarkRunResponse, status_code=status.HTTP_201_CREATED)
async def create_and_run_benchmark(
    req: BenchmarkCreateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Check integration if provided
    integration_data = None
    if req.integration_id:
        integ = db.query(Integration).filter(
            Integration.id == req.integration_id,
            Integration.user_id == current_user.id
        ).first()
        if not integ:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Integration not found.")
        integration_data = {
            "url": integ.url,
            "integration_type": integ.integration_type,
            "api_key": integ.api_key_secret
        }

    # Initialize Benchmark Run
    run = BenchmarkRun(
        user_id=current_user.id,
        integration_id=req.integration_id,
        model_name=req.model_name,
        mode=req.mode.lower().strip(),
        status="running",
        trial_count=req.trial_count,
        warmup_count=req.warmup_count,
        config={
            "prompts_count": len(req.prompts),
            "meter_start_wh": req.meter_start_wh,
            "meter_end_wh": req.meter_end_wh,
            "controller_settings": req.controller_settings.dict() if req.controller_settings else {}
        },
        summary_metrics={},
        started_at=datetime.now(timezone.utc)
    )
    db.add(run)
    db.commit()
    db.refresh(run)

    # 1. Warm-up passes (not logged to formal results)
    for w in range(req.warmup_count):
        if req.prompts:
            await inference_engine.execute_inference(
                prompt=req.prompts[0],
                integration_data=integration_data,
                model_name=req.model_name,
                mode=req.mode
            )

    # 2. Benchmark trials
    total_latency = 0.0
    total_tokens = 0
    results_records = []
    trial_counter = 1

    custom_cfg = req.controller_settings.dict() if req.controller_settings else None

    # Calculate distributed meter Wh if batch meter values were provided
    wh_per_trial = None
    if req.meter_start_wh is not None and req.meter_end_wh is not None and req.meter_end_wh >= req.meter_start_wh:
        total_trials = len(req.prompts) * req.trial_count
        if total_trials > 0:
            wh_per_trial = (req.meter_end_wh - req.meter_start_wh) / total_trials

    current_sim_start_wh = req.meter_start_wh

    for prompt_idx, prompt_str in enumerate(req.prompts):
        for t in range(req.trial_count):
            # Compute trial meter slices
            trial_start_wh = None
            trial_end_wh = None
            if wh_per_trial is not None and current_sim_start_wh is not None:
                trial_start_wh = round(current_sim_start_wh, 4)
                trial_end_wh = round(current_sim_start_wh + wh_per_trial, 4)
                current_sim_start_wh = trial_end_wh

            infer_res = await inference_engine.execute_inference(
                prompt=prompt_str,
                integration_data=integration_data,
                model_name=req.model_name,
                mode=req.mode,
                custom_settings=custom_cfg
            )

            dur_sec = infer_res["latency_ms"] / 1000.0
            avg_pwr = infer_res["hardware_telemetry"]["power_watts"]["value"]

            # Energy calculation
            energy_calc = energy_service.calculate_trial_energy(
                meter_start_wh=trial_start_wh,
                meter_end_wh=trial_end_wh,
                duration_seconds=dur_sec,
                avg_power_watts=avg_pwr
            )

            # Heuristic Quality Score (1.0 = normal completion, penalties for errors)
            quality = 1.0 if not infer_res["error_message"] else 0.4

            b_result = BenchmarkResult(
                run_id=run.id,
                prompt_id=f"P{prompt_idx + 1:03d}",
                prompt_text=prompt_str,
                trial_number=trial_counter,
                latency_ms=infer_res["latency_ms"],
                input_tokens=infer_res["prompt_tokens"],
                output_tokens=infer_res["completion_tokens"],
                hardware_metrics=infer_res["hardware_telemetry"],
                meter_start_wh=trial_start_wh,
                meter_end_wh=trial_end_wh,
                energy_joules=energy_calc["energy_joules"],
                idle_adjusted_joules=energy_calc["idle_adjusted_joules"],
                energy_reading_type=energy_calc["reading_type"],
                response_text=infer_res["response_text"],
                quality_score=quality,
                error_message=infer_res["error_message"],
                controller_decision=infer_res["controller_decision"]
            )
            db.add(b_result)
            results_records.append(b_result)

            total_latency += infer_res["latency_ms"]
            total_tokens += infer_res["completion_tokens"]
            trial_counter += 1

    run.completed_at = datetime.now(timezone.utc)
    run.status = "completed"

    count_res = len(results_records)
    avg_lat = round(total_latency / count_res, 2) if count_res else 0.0
    
    # Calculate total energy observed
    sum_joules = sum(r.energy_joules for r in results_records if r.energy_joules is not None)
    total_joules = round(sum_joules, 2) if sum_joules > 0 else None
    
    has_measured = any(r.energy_reading_type == "Measured" for r in results_records)

    run.summary_metrics = {
        "total_trials": count_res,
        "avg_latency_ms": avg_lat,
        "total_tokens_generated": total_tokens,
        "total_energy_joules": total_joules,
        "energy_measurement_type": "Measured" if has_measured else ("Estimated" if total_joules else "Unavailable")
    }

    db.commit()
    db.refresh(run)

    resp = BenchmarkRunResponse.model_validate(run)
    resp.results_count = len(results_records)
    return resp

@router.get("/{run_id}", response_model=BenchmarkRunResponse)
def get_benchmark_run(
    run_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    run = db.query(BenchmarkRun).filter(
        BenchmarkRun.id == run_id,
        BenchmarkRun.user_id == current_user.id
    ).first()
    if not run:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Benchmark run not found.")
    
    resp = BenchmarkRunResponse.model_validate(run)
    resp.results_count = len(run.results)
    return resp

@router.get("/{run_id}/results", response_model=List[BenchmarkResultResponse])
def get_benchmark_results(
    run_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    run = db.query(BenchmarkRun).filter(
        BenchmarkRun.id == run_id,
        BenchmarkRun.user_id == current_user.id
    ).first()
    if not run:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Benchmark run not found.")
    
    return run.results

@router.get("/{run_id}/export")
def export_benchmark_csv(
    run_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    run = db.query(BenchmarkRun).filter(
        BenchmarkRun.id == run_id,
        BenchmarkRun.user_id == current_user.id
    ).first()
    if not run:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Benchmark run not found.")

    output = io.StringIO()
    writer = csv.writer(output)

    # CSV Header
    writer.writerow([
        "Run_ID",
        "Mode",
        "Model",
        "Prompt_ID",
        "Trial_Number",
        "Latency_ms",
        "Input_Tokens",
        "Output_Tokens",
        "CPU_Percent",
        "RAM_Percent",
        "Meter_Start_Wh",
        "Meter_End_Wh",
        "Energy_Joules",
        "Idle_Adjusted_Joules",
        "Energy_Reading_Type",
        "Quality_Score",
        "Error_Message",
        "Controller_Explanation"
    ])

    for res in run.results:
        cpu = res.hardware_metrics.get("cpu_percent", {}).get("value", "N/A")
        ram = res.hardware_metrics.get("ram_percent", {}).get("value", "N/A")
        expl = res.controller_decision.get("explanation", "")

        writer.writerow([
            run.id,
            run.mode,
            run.model_name,
            res.prompt_id,
            res.trial_number,
            res.latency_ms,
            res.input_tokens,
            res.output_tokens,
            cpu,
            ram,
            res.meter_start_wh if res.meter_start_wh is not None else "N/A",
            res.meter_end_wh if res.meter_end_wh is not None else "N/A",
            res.energy_joules if res.energy_joules is not None else "N/A",
            res.idle_adjusted_joules if res.idle_adjusted_joules is not None else "N/A",
            res.energy_reading_type,
            res.quality_score or "N/A",
            res.error_message or "None",
            expl
        ])

    csv_data = output.getvalue()
    filename = f"voltinfer_benchmark_{run.mode}_{run.id[:8]}.csv"
    
    return Response(
        content=csv_data,
        media_type="text/csv",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'}
    )
