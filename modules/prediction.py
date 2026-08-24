import pandas as pd


def get_prediction_schema(df, model_results):
    feature_columns = model_results["feature_columns"]
    numeric_features = model_results["numeric_features"]
    categorical_features = model_results["categorical_features"]
    schema = {}

    for col in feature_columns:
        if col in numeric_features:
            numeric_values = pd.to_numeric(df[col], errors="coerce")
            median_value = numeric_values.median()

            if pd.isna(median_value):
                median_value = 0.0

            schema[col] = {
                "type": "numeric",
                "default": float(median_value)
            }

        elif col in categorical_features:
            options = (
                df[col]
                .dropna()
                .drop_duplicates()
                .head(50)
                .tolist()
            )
            schema[col] = {
                "type": "categorical",
                "options": options
            }

    return schema


def create_prediction_input(input_values, feature_columns):
    return pd.DataFrame([input_values], columns=feature_columns)


def make_single_prediction(model_results, input_df):
    pipeline = model_results["best_pipeline"]
    prediction = pipeline.predict(input_df)[0]

    probabilities = None
    if hasattr(pipeline, "predict_proba"):
        try:
            probability_values = pipeline.predict_proba(input_df)[0]
            class_labels = pipeline.classes_
            probabilities = pd.DataFrame({
                "Class": class_labels,
                "Probability": probability_values
            })
        except Exception:
            probabilities = None

    return prediction, probabilities
