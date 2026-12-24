# MaintainIQ AI — Predictive Maintenance Portfolio Project

A beginner-friendly full-stack starter for an AI-powered industrial predictive-maintenance application.

## What is included
- FastAPI backend
- Scikit-learn Random Forest training pipeline
- Synthetic demonstration dataset generator
- Prediction, model metrics, and feature-importance API endpoints
- React + Vite dashboard
- Basic input validation and error handling

**Important:** The included data is synthetic and is only for software demonstration. Model scores from synthetic data are not evidence of real-world equipment-failure performance. For research, replace it with a documented real dataset such as NASA C-MAPSS (for turbofan degradation/RUL research) or a suitable industrial sensor dataset.

## Architecture
React dashboard → FastAPI REST API → trained ML model → prediction and feature importance.

## Requirements
- Python 3.10+
- Node.js 18+
- npm

## 1. Start the backend (Windows PowerShell)
```powershell
cd backend
py -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python train_model.py
uvicorn app.main:app --reload
```
API docs: http://127.0.0.1:8000/docs

If PowerShell blocks activation, run:
```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
```

## 2. Start the frontend (open a second terminal)
```powershell
cd frontend
npm install
npm run dev
```
Open the Vite URL shown in the terminal (normally http://localhost:5173).

## 3. Try a prediction
Use the dashboard or API docs. Example JSON:
```json
{
  "temperature": 78,
  "pressure": 8.5,
  "vibration": 4.2,
  "operating_hours": 4200,
  "maintenance_days": 45
}
```

## API endpoints
- `GET /health` — service status
- `GET /metrics` — holdout metrics from the demonstration dataset
- `GET /features` — model feature importance
- `POST /predict` — failure-risk prediction

## Research development checklist
1. Select a real dataset and document its provenance/licence.
2. Define the prediction target and prediction horizon precisely.
3. Avoid leakage: split by time, machine, or asset as appropriate.
4. Compare a baseline (e.g. Logistic Regression) with Random Forest and XGBoost.
5. Evaluate precision, recall, F1, ROC-AUC and especially false-negative rate.
6. Use SHAP on a validated model to explain predictions.
7. Test generalisation on unseen machines or later time periods.
8. Document limitations; a risk score is not a maintenance instruction.

## Suggested next improvements
- PostgreSQL for asset and prediction history
- User login and role-based access
- CSV upload for sensor readings
- SHAP explanations for individual predictions
- Docker deployment and automated tests
