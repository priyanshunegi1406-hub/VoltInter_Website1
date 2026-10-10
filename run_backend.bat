@echo off
echo ========================================================
echo  Starting VoltInfer Secure Backend Server (Port 8000)
echo ========================================================
cd backend
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
pause
