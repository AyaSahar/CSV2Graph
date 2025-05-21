import pandas as pd
import joblib
from feature_extractor import pair_to_features
import itertools
import numpy as np

# Load model and encoder
model = joblib.load("relation_model.pkl")
le = joblib.load("label_encoder.pkl")

def predict_relations(df, threshold=0.5):
    columns = df.columns.tolist()
    predictions = []
    
    for col1, col2 in itertools.permutations(columns, 2):
        features = pair_to_features(df, col1, col2)
        X = pd.DataFrame([features])
        
        # Get probabilities for all classes
        probs = model.predict_proba(X)[0]
        max_prob = np.max(probs)
        
        if max_prob >= threshold:
            pred = np.argmax(probs)
            relation = le.inverse_transform([pred])[0]
            predictions.append({
                'subject': col1,
                'relation': relation,
                'object': col2,
                'confidence': max_prob
            })
    
    return sorted(predictions, key=lambda x: x['confidence'], reverse=True)

# Load your new CSV
CSV_FILE = "data/student.csv"
df = pd.read_csv(CSV_FILE)

# Get predictions
predictions = predict_relations(df)

# Show results
print(f"📂 File: {CSV_FILE}")
print("🔍 Predicted Relations:")
for pred in predictions:
    print(f"   {pred['subject']} -- {pred['relation']} --> {pred['object']} (confidence: {pred['confidence']:.2f})")