from pathlib import Path

import joblib
import pandas as pd


BASE_DIR = Path(__file__).resolve().parent
MODEL_PATH = BASE_DIR / "models" / "risk_model.joblib"


FEATURES = [
    "severity",
    "category",
    "high_signal_count",
    "medium_signal_count",
    "low_signal_count",
    "description_length",
    "location_present",
    "location_risk",
    "incident_density",
    "environmental_risk",
    "historical_risk",
]


_model = None


def get_model():
    global _model

    if _model is None:
        if not MODEL_PATH.exists():
            raise FileNotFoundError(
                "ML model not found. Run 'python train.py' first."
            )

        _model = joblib.load(MODEL_PATH)

    return _model


def predict_risk(data: dict):
    model = get_model()

    row = {
        "severity": data["severity"],
        "category": data["category"],
        "high_signal_count": data.get("high_signal_count", 0),
        "medium_signal_count": data.get("medium_signal_count", 0),
        "low_signal_count": data.get("low_signal_count", 0),
        "description_length": data.get("description_length", 0),
        "location_present": data.get("location_present", 0),
        "location_risk": data.get("location_risk", 0.5),
        "incident_density": data.get("incident_density", 0.0),
        "environmental_risk": data.get("environmental_risk", 0.0),
        "historical_risk": data.get("historical_risk", 0.0),
    }

    df = pd.DataFrame([row], columns=FEATURES)

    prediction = model.predict(df)[0]

    probabilities = model.predict_proba(df)[0]
    classes = model.classes_

    confidence = float(max(probabilities))

    probability_map = {
        str(label): round(float(probability), 4)
        for label, probability in zip(classes, probabilities)
    }

    return {
        "riskLevel": str(prediction),
        "confidence": round(confidence * 100, 2),
        "probabilities": probability_map,
    }