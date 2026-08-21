from pathlib import Path
import json
import random

import joblib
import numpy as np
import pandas as pd

from sklearn.compose import ColumnTransformer
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix,
    f1_score,
    precision_score,
    recall_score,
)
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder


BASE_DIR = Path(__file__).resolve().parent

RAW_DIR = BASE_DIR / "dataset" / "raw"
MODEL_DIR = BASE_DIR / "models"

RAW_DIR.mkdir(parents=True, exist_ok=True)
MODEL_DIR.mkdir(parents=True, exist_ok=True)

DATASET_PATH = RAW_DIR / "safety_risk.csv"
MODEL_PATH = MODEL_DIR / "risk_model.joblib"
METRICS_PATH = MODEL_DIR / "metrics.json"

random.seed(42)
np.random.seed(42)


CATEGORIES = [
    "Disaster",
    "Health",
    "Agriculture",
    "Cyber Threat",
    "Public Safety",
    "Other",
]

SEVERITIES = ["Low", "Medium", "High"]

CATEGORY_RISK = {
    "Disaster": 15,
    "Health": 12,
    "Agriculture": 7,
    "Cyber Threat": 14,
    "Public Safety": 10,
    "Other": 3,
}


def generate_dataset(n=3000):
    rows = []

    for _ in range(n):
        category = random.choice(CATEGORIES)
        severity = random.choice(SEVERITIES)

        severity_score = {
            "Low": 20,
            "Medium": 50,
            "High": 75,
        }[severity]

        high_signal_count = np.random.poisson(1.0)
        medium_signal_count = np.random.poisson(1.5)
        low_signal_count = np.random.poisson(0.8)

        high_signal_count = min(high_signal_count, 5)
        medium_signal_count = min(medium_signal_count, 5)
        low_signal_count = min(low_signal_count, 4)

        description_length = random.randint(20, 300)

        location_present = random.choice([0, 1, 1, 1])

        location_risk = round(random.uniform(0.05, 1.0), 3)
        incident_density = round(random.uniform(0.0, 1.0), 3)
        environmental_risk = round(random.uniform(0.0, 1.0), 3)
        historical_risk = round(random.uniform(0.0, 1.0), 3)

        score = severity_score

        score += high_signal_count * 8
        score += medium_signal_count * 4
        score -= low_signal_count * 3

        score += CATEGORY_RISK[category]

        score += location_risk * 12
        score += incident_density * 10
        score += environmental_risk * 8
        score += historical_risk * 8

        if severity == "High" and high_signal_count >= 2:
            score += 8

        score = int(np.clip(score, 0, 100))

        if score >= 85:
            risk_level = "CRITICAL"
        elif score >= 65:
            risk_level = "HIGH"
        elif score >= 40:
            risk_level = "MEDIUM"
        else:
            risk_level = "LOW"

        rows.append(
            {
                "severity": severity,
                "category": category,
                "high_signal_count": high_signal_count,
                "medium_signal_count": medium_signal_count,
                "low_signal_count": low_signal_count,
                "description_length": description_length,
                "location_present": location_present,
                "location_risk": location_risk,
                "incident_density": incident_density,
                "environmental_risk": environmental_risk,
                "historical_risk": historical_risk,
                "risk_score": score,
                "risk_level": risk_level,
            }
        )

    return pd.DataFrame(rows)


def train_model():
    print("Generating synthetic safety dataset...")

    df = generate_dataset()

    df.to_csv(DATASET_PATH, index=False)

    print(f"Dataset saved: {DATASET_PATH}")
    print(f"Dataset shape: {df.shape}")

    features = [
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

    target = "risk_level"

    X = df[features]
    y = df[target]

    categorical_features = [
        "severity",
        "category",
    ]

    numeric_features = [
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

    preprocessor = ColumnTransformer(
        transformers=[
            (
                "categorical",
                OneHotEncoder(handle_unknown="ignore"),
                categorical_features,
            ),
            (
                "numeric",
                "passthrough",
                numeric_features,
            ),
        ]
    )

    model = RandomForestClassifier(
        n_estimators=250,
        max_depth=14,
        min_samples_split=4,
        random_state=42,
        class_weight="balanced",
        n_jobs=-1,
    )

    pipeline = Pipeline(
        steps=[
            ("preprocessor", preprocessor),
            ("model", model),
        ]
    )

    X_train, X_test, y_train, y_test = train_test_split(
        X,
        y,
        test_size=0.20,
        random_state=42,
        stratify=y,
    )

    print("Training Random Forest...")

    pipeline.fit(X_train, y_train)

    predictions = pipeline.predict(X_test)

    accuracy = accuracy_score(y_test, predictions)
    precision = precision_score(
        y_test,
        predictions,
        average="weighted",
        zero_division=0,
    )
    recall = recall_score(
        y_test,
        predictions,
        average="weighted",
        zero_division=0,
    )
    f1 = f1_score(
        y_test,
        predictions,
        average="weighted",
        zero_division=0,
    )

    cm = confusion_matrix(
        y_test,
        predictions,
        labels=["LOW", "MEDIUM", "HIGH", "CRITICAL"],
    )

    metrics = {
        "accuracy": round(float(accuracy), 4),
        "precision": round(float(precision), 4),
        "recall": round(float(recall), 4),
        "f1_score": round(float(f1), 4),
        "confusion_matrix": cm.tolist(),
        "classification_report": classification_report(
            y_test,
            predictions,
            output_dict=True,
            zero_division=0,
        ),
    }

    joblib.dump(pipeline, MODEL_PATH)

    with open(METRICS_PATH, "w", encoding="utf-8") as file:
        json.dump(metrics, file, indent=2)

    print("\nMODEL TRAINED SUCCESSFULLY")
    print("--------------------------------")
    print(f"Accuracy : {accuracy:.4f}")
    print(f"Precision: {precision:.4f}")
    print(f"Recall   : {recall:.4f}")
    print(f"F1 Score : {f1:.4f}")
    print("--------------------------------")
    print(f"Model: {MODEL_PATH}")
    print(f"Metrics: {METRICS_PATH}")


if __name__ == "__main__":
    train_model()