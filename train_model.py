import os
import joblib
import pandas as pd
import numpy as np

from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import LabelEncoder
from sklearn.metrics import classification_report, accuracy_score

print("STEP 1: Starting Suraksha AI Model Training Pipeline...")

DATA_PATH = "data/safety_data.csv"
if not os.path.exists(DATA_PATH):
    raise FileNotFoundError(f"{DATA_PATH} does not exist")

data = pd.read_csv(DATA_PATH)
print(f"STEP 2: Dataset loaded successfully! Total Samples: {len(data)}")

features = [
    "location_type",
    "hour",
    "crowd_level",
    "street_lighting",
    "crime_rate",
    "transport_availability",
    "police_presence",
    "emergency_distance"
]

target_col = "risk_level"

location_encoder = LabelEncoder()
data["location_type"] = location_encoder.fit_transform(data["location_type"])
print(f"Location Classes: {list(location_encoder.classes_)}")

target_encoder = LabelEncoder()
data["risk_level"] = target_encoder.fit_transform(data["risk_level"])
print(f"Target Classes: {list(target_encoder.classes_)}")

X = data[features]
y = data[target_col]

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y
)

print("STEP 3: Training High-Precision Random Forest Classifier...")
model = RandomForestClassifier(
    n_estimators=150,
    max_depth=8,
    min_samples_split=2,
    random_state=42,
    class_weight="balanced"
)
model.fit(X_train, y_train)

y_pred = model.predict(X_test)
acc = accuracy_score(y_test, y_pred)
print(f"STEP 4: Test Accuracy: {acc * 100:.2f}%")

cv_scores = cross_val_score(model, X, y, cv=5)
mean_cv = cv_scores.mean()
print(f"5-Fold CV Mean Accuracy: {mean_cv * 100:.2f}%")

# Compute feature importances
importances = dict(zip(features, [round(float(imp) * 100, 2) for imp in model.feature_importances_]))
print(f"Feature Importances: {importances}")

os.makedirs("model", exist_ok=True)
model_payload = {
    "model": model,
    "location_encoder": location_encoder,
    "target_encoder": target_encoder,
    "features": features,
    "accuracy": acc,
    "cv_mean": float(mean_cv),
    "feature_importances": importances,
    "location_classes": list(location_encoder.classes_),
    "target_classes": list(target_encoder.classes_)
}

joblib.dump(model_payload, "model/safety_model.pkl")
print("STEP 5: Model and Metadata successfully saved to model/safety_model.pkl!")