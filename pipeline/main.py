import asyncio
import json
import time
import numpy as np
import pandas as pd
from fastapi import FastAPI, HTTPException
from fastapi.responses import StreamingResponse
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import train_test_split
from fastapi.middleware.cors import CORSMiddleware  # 1. Import CORSMiddleware
from pydantic import BaseModel, Field
from typing import List

app = FastAPI(
    title="Real-Time Data Pipeline",
    description="Streams randomized real-time sensor data using the structure of HRSS dataset.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],  # Next.js default port
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 1. Load the reference dataset at startup
try:
    df = pd.read_csv("HRSS_anomalous_optimized.csv")
    # Separate columns for distinct handling
    FEATURE_COLS = [c for c in df.columns if c not in ["Timestamp", "Labels"]]
    LABELS = df["Labels"].values
    DATA_MATRIX = df[FEATURE_COLS].values

    # Calculate per-feature standard deviation to scale the noise appropriately (e.g., 2% noise)
    FEATURE_STDS = df[FEATURE_COLS].std().values
except Exception as e:
    raise RuntimeError(f"Failed to load dataset: {e}")


# ---------------------------------------------------------------------
# Train the model once at startup
# ---------------------------------------------------------------------
@app.on_event("startup")
def train_model():
    global model, scaler, feature_names

    # 1. Load data
    df = pd.read_csv("HRSS_anomalous_optimized.csv")

    # 2. Prepare features and target
    X = df.drop(columns=["Timestamp", "Labels"])
    y = df["Labels"]
    feature_names = X.columns.tolist()  # remember exact column order

    # 3. Train / test split (we still train on the full set for the API)
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.3, random_state=42, stratify=y
    )

    # 4. Scale
    scaler = StandardScaler()
    scaler.fit(X_train)  # fit only on training data

    # 5. Train a lightweight random forest
    model = RandomForestClassifier(n_estimators=50, random_state=42, n_jobs=-1)
    model.fit(scaler.transform(X_train), y_train)

    print("✅ Model trained and ready!")


# Request / Response schemas
# ---------------------------------------------------------------------
class PredictionRequest(BaseModel):
    features: List[float] = Field(
        ...,
        description=f"Ordered sensor readings – must match training columns",
        example=[0.12, -0.45, 1.23, 3.40, 5.67],  # adjust to your data
    )


class PredictionResponse(BaseModel):
    prediction: int
    anomaly_probability: float


def predict(request: PredictionRequest):
    """
    Predict if the sensor readings indicate an anomaly.
    Returns the class (0 = normal, 1 = anomaly) and the anomaly probability.
    """
    if model is None:
        raise HTTPException(status_code=503, detail="Model not yet trained")

    # Convert and scale input
    input_df = validate_input(request.features)
    scaled = scaler.transform(input_df)

    # Predict
    pred_class = int(model.predict(scaled)[0])
    proba = float(model.predict_proba(scaled)[0, 1])  # probability of class 1

    return PredictionResponse(prediction=pred_class, anomaly_probability=proba)


# ---------------------------------------------------------------------
# Helper
# ---------------------------------------------------------------------
def validate_input(features: List[float]):
    if len(features) != len(feature_names):
        raise HTTPException(
            status_code=400,
            detail=f"Expected {len(feature_names)} features, got {len(features)}",
        )
    return pd.DataFrame([features], columns=feature_names)


# 2. Define Pydantic Schema for documentation/validation (optional but best practice)
class SensorRecord(BaseModel):
    Timestamp: float
    Labels: int
    I_w_BLO_Weg: float
    O_w_BLO_power: float
    O_w_BLO_voltage: float
    I_w_BHL_Weg: float
    O_w_BHL_power: float
    O_w_BHL_voltage: float
    I_w_BHR_Weg: float
    O_w_BHR_power: float
    O_w_BHR_voltage: float
    I_w_BRU_Weg: float
    O_w_BRU_power: float
    O_w_BRU_voltage: float
    I_w_HR_Weg: float
    O_w_HR_power: float
    O_w_HR_voltage: float
    I_w_HL_Weg: float
    O_w_HL_power: float
    O_w_HL_voltage: float


def generate_realtime_record(noise_level: float = 0.02) -> dict:
    """
    Selects a random row from the dataset and injects Gaussian noise
    proportional to each feature's original standard deviation.
    """
    # Pick a random sample index
    idx = np.random.randint(0, len(DATA_MATRIX))
    base_features = DATA_MATRIX[idx]
    label = int(LABELS[idx])

    # Generate Gaussian noise centered at 0
    noise = np.random.normal(
        loc=0.0, scale=noise_level * FEATURE_STDS, size=len(FEATURE_STDS)
    )

    # Combine and construct record
    synthetic_features = base_features + noise

    record = {"Timestamp": time.time(), "Labels": label}
    for col_name, val in zip(FEATURE_COLS, synthetic_features):
        record[col_name] = float(val)
        
    record["num_machines"] = 6

    return record


async def real_time_data_generator(interval: float = 0.2):
    """
    Asynchronous generator that continually produces new records
    formatted as Server-Sent Events (SSE).
    """
    while True:
        record = generate_realtime_record()

        # Format as standard SSE (data: <json>\n\n)
        yield f"data: {json.dumps(record)}\n\n"

        # Non-blocking sleep to simulate real-time sensor intervals
        await asyncio.sleep(interval)


@app.get("/")
def index():
    return {
        "status": "online",
        "message": "Visit /stream to get the real-time data flow.",
    }


@app.get("/stream")
async def stream_features():
    """
    Endpoint that streams the synthetic real-time data back to clients.
    """
    return StreamingResponse(
        real_time_data_generator(interval=0.6),  # Streams 10 records per second
        media_type="text/event-stream",
    )
