from pathlib import Path
from typing import Optional

import uvicorn
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

from predict import predict_risk


app = FastAPI(
    title="Raksha One ML Service",
    version="1.0.0",
    description="Machine learning risk prediction service for Raksha One.",
)


class PredictionRequest(BaseModel):
    severity: str
    category: str

    high_signal_count: int = Field(default=0, ge=0)
    medium_signal_count: int = Field(default=0, ge=0)
    low_signal_count: int = Field(default=0, ge=0)

    description_length: int = Field(default=0, ge=0)
    location_present: int = Field(default=0, ge=0, le=1)

    location_risk: float = Field(default=0.5, ge=0, le=1)
    incident_density: float = Field(default=0.0, ge=0, le=1)
    environmental_risk: float = Field(default=0.0, ge=0, le=1)
    historical_risk: float = Field(default=0.0, ge=0, le=1)


@app.get("/")
def root():
    return {
        "success": True,
        "service": "Raksha One ML Service",
        "status": "running",
    }


@app.get("/health")
def health():
    model_path = Path(__file__).resolve().parent / "models" / "risk_model.joblib"

    return {
        "success": True,
        "service": "ml-service",
        "modelLoaded": model_path.exists(),
    }


@app.post("/predict")
def predict(request: PredictionRequest):
    try:
        result = predict_risk(request.model_dump())

        return {
            "success": True,
            "data": result,
        }

    except FileNotFoundError as error:
        raise HTTPException(
            status_code=503,
            detail=str(error),
        )

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Prediction failed: {error}",
        )


if __name__ == "__main__":
    uvicorn.run(
        "main:app",
        host="127.0.0.1",
        port=8000,
        reload=False,
    )