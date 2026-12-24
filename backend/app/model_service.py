from pathlib import Path
import joblib
import pandas as pd

MODEL_PATH = Path(__file__).resolve().parents[1] / "models" / "maintainiq_model.joblib"
FEATURES = [
    "temperature",
    "pressure",
    "vibration",
    "operating_hours",
    "maintenance_days",
]

def load_model():
    if not MODEL_PATH.exists():
        raise FileNotFoundError(
            "Trained model not found. Run `python train_model.py` from the backend folder."
        )
    return joblib.load(MODEL_PATH)

def predict_reading(payload: dict):
    model = load_model()
    row = pd.DataFrame([[payload[name] for name in FEATURES]], columns=FEATURES)
    probability = float(model.predict_proba(row)[0][1])
    prediction = "Potential failure risk" if probability >= 0.5 else "No failure risk detected"
    return {
        "prediction": prediction,
        "risk_probability": round(probability, 4),
        "message": (
            "This is a model estimate, not a confirmed diagnosis. "
            "Inspect the equipment and follow your site's maintenance procedures."
        ),
    }
