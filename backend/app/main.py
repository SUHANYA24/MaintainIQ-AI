from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pathlib import Path
import json

from .schemas import MachineReading, PredictionResponse
from .model_service import predict_reading, MODEL_PATH

app = FastAPI(
    title="MaintainIQ AI API",
    description="Predictive-maintenance demonstration API. Synthetic training data is used in this starter.",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origin_regex=r"https?://(localhost|127\.0\.0\.1)(:\d+)?",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

BASE_DIR = Path(__file__).resolve().parents[1]

@app.get("/")
def root():
    return {"name": "MaintainIQ AI", "docs": "/docs", "status": "running"}

@app.get("/health")
def health():
    return {"status": "ok", "model_ready": MODEL_PATH.exists()}

@app.get("/metrics")
def metrics():
    path = BASE_DIR / "models" / "metrics.json"
    if not path.exists():
        raise HTTPException(status_code=404, detail="Metrics not found. Train the model first.")
    return json.loads(path.read_text(encoding="utf-8"))

@app.get("/features")
def features():
    path = BASE_DIR / "models" / "feature_importance.json"
    if not path.exists():
        raise HTTPException(status_code=404, detail="Feature importance not found. Train the model first.")
    return json.loads(path.read_text(encoding="utf-8"))

@app.post("/predict", response_model=PredictionResponse)
def predict(reading: MachineReading):
    try:
        return predict_reading(reading.model_dump())
    except FileNotFoundError as exc:
        raise HTTPException(status_code=503, detail=str(exc))
