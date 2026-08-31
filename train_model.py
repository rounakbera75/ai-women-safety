import pandas as pd
import os
import joblib

from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import LabelEncoder
from sklearn.metrics import accuracy_score

print("STEP 1: Starting program...")

DATA_PATH = "data/safety_data.csv"

data = pd.read_csv(DATA_PATH)

print("STEP 2: Dataset loaded successfully!")
print("Rows:", len(data))
print("Columns:", list(data.columns))

required_columns = [
    "location_type",
    "hour",
    "crowd_level",
    "street_lighting",
    "crime_rate",
    "transport_availability",
    "police_presence",
    "emergency_distance",
    "risk_level"
]

print("STEP 3: Checking columns...")

for column in required_columns:
    if column not in data.columns:
        print("ERROR: Missing column:", column)
        raise SystemExit

print("STEP 4: All required columns found!")

print("STEP 5: Encoding location...")

location_encoder = LabelEncoder()

data["location_type"] = location_encoder.fit_transform(
    data["location_type"]
)

print("STEP 6: Location encoded!")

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

X = data[features]

y = data["risk_level"]

print("STEP 7: Features selected!")

target_encoder = LabelEncoder()

y = target_encoder.fit_transform(y)

print("STEP 8: Target encoded!")
print("Classes:", target_encoder.classes_)

print("STEP 9: Splitting dataset...")

X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.2,
    random_state=42
)

print("STEP 10: Dataset split completed!")

print("STEP 11: Creating Random Forest model...")

model = RandomForestClassifier(
    n_estimators=100,
    random_state=42
)

print("STEP 12: Training model...")

model.fit(X_train, y_train)

print("STEP 13: Model trained successfully!")

y_pred = model.predict(X_test)

accuracy = accuracy_score(y_test, y_pred)

print("STEP 14: Accuracy:", accuracy)

os.makedirs("model", exist_ok=True)

model_data = {
    "model": model,
    "location_encoder": location_encoder,
    "target_encoder": target_encoder,
    "features": features
}

print("STEP 15: Saving model...")

joblib.dump(
    model_data,
    "model/safety_model.pkl"
)

print("STEP 16: MODEL SAVED SUCCESSFULLY!")
print("Location: model/safety_model.pkl")