from transformers import BertTokenizer, BertModel
import torch
from sklearn.metrics.pairwise import cosine_similarity
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
import pandas as pd

# Initialize models
tokenizer = BertTokenizer.from_pretrained('bert-base-uncased')
model = BertModel.from_pretrained('bert-base-uncased')
tfidf = TfidfVectorizer(ngram_range=(1, 2), stop_words='english')

def get_bert_embedding(text):
    inputs = tokenizer(text, return_tensors="pt", padding=True, truncation=True, max_length=512)
    with torch.no_grad():
        outputs = model(**inputs)
    return outputs.last_hidden_state.mean(dim=1)

def calculate_similarity(col1, col2):
    emb1 = get_bert_embedding(col1).numpy()
    emb2 = get_bert_embedding(col2).numpy()
    return cosine_similarity(emb1, emb2)[0][0]

def get_column_type(series):
    """Determine the type of a column based on its content."""
    # Check if numeric
    if pd.api.types.is_numeric_dtype(series):
        return 'numeric'
    
    # Check if categorical
    unique_ratio = len(series.unique()) / len(series)
    if unique_ratio < 0.5:  # If less than 50% unique values
        return 'categorical'
    
    # Check if text
    if pd.api.types.is_string_dtype(series):
        return 'text'
    
    return 'unknown'

def get_numeric_ratio(series):
    """Calculate the ratio of numeric values in a series."""
    if pd.api.types.is_numeric_dtype(series):
        return 1.0
    try:
        numeric_count = pd.to_numeric(series, errors='coerce').notna().sum()
        return numeric_count / len(series)
    except:
        return 0.0

def pair_to_features(df, col1, col2):
    """Extract features from a pair of columns for relationship prediction."""
    # Get sample values for semantic analysis
    sample1 = ' '.join(df[col1].astype(str).head(5).tolist())
    sample2 = ' '.join(df[col2].astype(str).head(5).tolist())
    
    # Calculate semantic similarity using BERT
    semantic_sim = calculate_similarity(sample1, sample2)
    
    return [semantic_sim]  # Return just the semantic similarity
