import pandas as pd
import json
import os
from .feature_extractor import pair_to_features
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import LabelEncoder
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.metrics import classification_report
import joblib
from collections import Counter
import numpy as np

# Get the directory where model.py is located
current_dir = os.path.dirname(os.path.abspath(__file__))

# Load labels
with open(os.path.join(current_dir, "labels.json"), "r") as f:
    relations = json.load(f)

# Check class distribution
relation_counts = Counter([r["relation"] for r in relations])
print("Initial relation counts:")
print(relation_counts.most_common())

# Filter out relations with less than 2 examples
min_samples = 2
keep_relations = [rel for rel, count in relation_counts.items() if count >= min_samples]
filtered_relations = [r for r in relations if r["relation"] in keep_relations]

print(f"\nKeeping {len(keep_relations)} relations with sufficient samples")
print(f"Removed {len(relations) - len(filtered_relations)} rare relations")

# Extract features
X, y = [], []
for entry in filtered_relations:
    try:
        file_path = os.path.join(current_dir, "data", entry["csv_file"])
        df = pd.read_csv(file_path)
        features = pair_to_features(df, entry["subject"], entry["object"])
        X.append(features)
        y.append(entry["relation"])
    except Exception as e:
        print(f"Error processing {entry}: {str(e)}")
        continue

# Convert to DataFrame
X_df = pd.DataFrame(X)

# Encode target labels
le = LabelEncoder()
y_encoded = le.fit_transform(y)

# Check final class distribution
print("\nFinal class distribution:")
print(Counter(y))

# Determine safe number of folds
min_class_count = min(Counter(y_encoded).values())
n_folds = min(5, min_class_count)

if n_folds >= 2:
    print(f"\nUsing {n_folds}-fold cross-validation")
    clf = RandomForestClassifier(n_estimators=100, random_state=42)
    scores = cross_val_score(clf, X_df, y_encoded, cv=n_folds)
    print(f"Cross-validation scores: {scores}")
    print(f"Mean CV accuracy: {scores.mean():.2f}")
    
    # Final training on all data
    clf.fit(X_df, y_encoded)
else:
    print("\nInsufficient samples for cross-validation, using simple train-test split")
    X_train, X_test, y_train, y_test = train_test_split(
        X_df, y_encoded, test_size=0.2, random_state=42
    )
    clf = RandomForestClassifier(n_estimators=50, max_depth=8,random_state=42)
    clf.fit(X_train, y_train)
    
    # Evaluation
    y_pred = clf.predict(X_test)
    if len(set(y_test)) > 1:  # Only print report if multiple classes in test set
        print("\nClassification Report:")
        # Get only the classes that appear in the test set
        test_classes = le.inverse_transform(sorted(set(y_test)))
        print(classification_report(y_test, y_pred, target_names=test_classes))
    else:
        print("\nWarning: Test set contains only one class - cannot generate classification report")

# Save model
model_path = os.path.join(current_dir, "relation_model.pkl")
encoder_path = os.path.join(current_dir, "label_encoder.pkl")
joblib.dump(clf, model_path)
joblib.dump(le, encoder_path)

print("\n Model trained and saved.")
print(" Classes:", le.classes_)

def load_model():
    """Load the trained model and label encoder."""
    model_path = os.path.join(current_dir, "relation_model.pkl")
    encoder_path = os.path.join(current_dir, "label_encoder.pkl")
    
    if not os.path.exists(model_path) or not os.path.exists(encoder_path):
        raise FileNotFoundError("Model files not found. Please train the model first.")
    
    model = joblib.load(model_path)
    label_encoder = joblib.load(encoder_path)
    
    return model, label_encoder