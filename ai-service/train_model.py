import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier, VotingClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import LabelEncoder, StandardScaler
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.metrics import classification_report, confusion_matrix
import joblib
import warnings
warnings.filterwarnings('ignore')

np.random.seed(42)
n = 5000

# --- Feature Generation ---
rainfall       = np.random.exponential(scale=15, size=n)
aqi            = np.random.normal(150, 80, size=n).clip(0, 500)
traffic_index  = np.random.uniform(0, 100, size=n)
hour           = np.random.randint(0, 24, size=n)
day_of_week    = np.random.randint(0, 7, size=n)   # 0=Mon, 6=Sun
temperature    = np.random.normal(30, 8, size=n).clip(5, 50)
humidity       = np.random.uniform(20, 100, size=n)
wind_speed     = np.random.exponential(10, size=n).clip(0, 80)
visibility     = np.random.uniform(0.5, 10, size=n)  # km
historical_disruptions = np.random.randint(0, 10, size=n)  # past 7 days

# --- Engineered Features ---
is_peak_hour   = ((hour >= 8) & (hour <= 10)) | ((hour >= 17) & (hour <= 20))
is_weekend     = day_of_week >= 5
rain_x_traffic = rainfall * traffic_index / 100
aqi_x_humidity = aqi * humidity / 100
heat_index     = temperature + 0.33 * humidity - 4

# --- Label Generation (rule-based ground truth) ---
def compute_label(i):
    score = 0
    if rainfall[i] > 40:       score += 4
    elif rainfall[i] > 20:     score += 2
    elif rainfall[i] > 10:     score += 1
    if aqi[i] > 350:           score += 4
    elif aqi[i] > 200:         score += 2
    elif aqi[i] > 100:         score += 1
    if traffic_index[i] > 75:  score += 3
    elif traffic_index[i] > 50: score += 2
    elif traffic_index[i] > 30: score += 1
    if is_peak_hour[i]:        score += 1
    if wind_speed[i] > 40:     score += 2
    elif wind_speed[i] > 20:   score += 1
    if visibility[i] < 1:      score += 2
    elif visibility[i] < 3:    score += 1
    if humidity[i] > 85:       score += 1
    if historical_disruptions[i] > 5: score += 1
    if score >= 8:   return 'High'
    elif score >= 4: return 'Medium'
    else:            return 'Low'

labels = [compute_label(i) for i in range(n)]

df = pd.DataFrame({
    'rainfall': rainfall,
    'aqi': aqi,
    'traffic_index': traffic_index,
    'hour': hour,
    'day_of_week': day_of_week,
    'temperature': temperature,
    'humidity': humidity,
    'wind_speed': wind_speed,
    'visibility': visibility,
    'historical_disruptions': historical_disruptions,
    'is_peak_hour': is_peak_hour.astype(int),
    'is_weekend': is_weekend.astype(int),
    'rain_x_traffic': rain_x_traffic,
    'aqi_x_humidity': aqi_x_humidity,
    'heat_index': heat_index,
    'risk': labels
})

le = LabelEncoder()
df['risk_encoded'] = le.fit_transform(df['risk'])

FEATURES = ['rainfall','aqi','traffic_index','hour','day_of_week','temperature',
            'humidity','wind_speed','visibility','historical_disruptions',
            'is_peak_hour','is_weekend','rain_x_traffic','aqi_x_humidity','heat_index']

X = df[FEATURES]
y = df['risk_encoded']

X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)

scaler = StandardScaler()
X_train_scaled = scaler.fit_transform(X_train)
X_test_scaled  = scaler.transform(X_test)

# --- Models ---
rf = RandomForestClassifier(n_estimators=200, max_depth=12, min_samples_split=5, random_state=42, n_jobs=-1)
gb = GradientBoostingClassifier(n_estimators=150, learning_rate=0.1, max_depth=5, random_state=42)
lr = LogisticRegression(max_iter=1000, random_state=42)

ensemble = VotingClassifier(estimators=[('rf', rf), ('gb', gb), ('lr', lr)], voting='soft')

print("Training ensemble model (RF + GradientBoosting + LogisticRegression)...")
ensemble.fit(X_train_scaled, y_train)

acc = ensemble.score(X_test_scaled, y_test)
cv  = cross_val_score(ensemble, X_train_scaled, y_train, cv=5).mean()

print(f"\nTest Accuracy:  {acc:.4f}")
print(f"CV Accuracy:    {cv:.4f}")
print("\nClassification Report:")
print(classification_report(y_test, ensemble.predict(X_test_scaled), target_names=le.classes_))

# Feature importance from RF component
rf.fit(X_train_scaled, y_train)
importances = pd.Series(rf.feature_importances_, index=FEATURES).sort_values(ascending=False)
print("\nTop Feature Importances:")
print(importances.head(8).to_string())

# Save artifacts
joblib.dump(ensemble, 'model.pkl')
joblib.dump(le,       'label_encoder.pkl')
joblib.dump(scaler,   'scaler.pkl')
joblib.dump(FEATURES, 'features.pkl')

print("\n✅ Saved: model.pkl, label_encoder.pkl, scaler.pkl, features.pkl")
