from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import joblib
import numpy as np
import os

app = FastAPI(title="GigInsure AI Risk Prediction")

app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

model = None
le = None

@app.on_event("startup")
def load_model():
    global model, le
    if os.path.exists("model.pkl"):
        model = joblib.load("model.pkl")
        le = joblib.load("label_encoder.pkl")
        print("Model loaded successfully")
    else:
        print("WARNING: model.pkl not found. Run train_model.py first.")

class RiskInput(BaseModel):
    rainfall: float
    aqi: float
    traffic_index: float
    hour: int = None

class RiskOutput(BaseModel):
    disruption_risk: str
    confidence: float
    rainfall: float
    aqi: float
    traffic_index: float

@app.post("/predict-risk", response_model=RiskOutput)
def predict_risk(data: RiskInput):
    if model is None:
        # Fallback rule-based prediction
        risk = rule_based(data.rainfall, data.aqi, data.traffic_index)
        return RiskOutput(disruption_risk=risk, confidence=0.7, rainfall=data.rainfall, aqi=data.aqi, traffic_index=data.traffic_index)

    from datetime import datetime
    hour = data.hour if data.hour is not None else datetime.now().hour
    features = np.array([[data.rainfall, data.aqi, data.traffic_index, hour]])
    pred = model.predict(features)[0]
    proba = model.predict_proba(features)[0]
    risk = le.inverse_transform([pred])[0]
    confidence = float(np.max(proba))
    return RiskOutput(disruption_risk=risk, confidence=confidence, rainfall=data.rainfall, aqi=data.aqi, traffic_index=data.traffic_index)

def rule_based(rainfall, aqi, traffic_index):
    score = 0
    if rainfall > 30: score += 3
    elif rainfall > 10: score += 1
    if aqi > 300: score += 3
    elif aqi > 150: score += 1
    if traffic_index > 70: score += 2
    elif traffic_index > 40: score += 1
    return 'High' if score >= 5 else 'Medium' if score >= 2 else 'Low'

@app.get("/health")
def health():
    return {"status": "ok", "model_loaded": model is not None}
