"""
Flask API to serve flight delay predictions and airport list.
- /predict: POST endpoint to get delay chance and confidence for a given day and airport.
- /airports: GET endpoint to return sorted airport names and IDs.
All responses are JSON.
"""

from flask import Flask, request, jsonify
import pandas as pd
import joblib
from flask_cors import CORS

app = Flask(__name__)
CORS(app)


# Load model and airport data at startup
model = joblib.load('/workspaces/FlightHackathon/OurProject/flight_delay_model.joblib')
airports_df = pd.read_csv('/workspaces/FlightHackathon/OurProject/airport_ids.csv')

@app.route('/predict', methods=['POST'])
def predict():
    data = request.get_json()
    day_of_week = data.get('day_of_week')
    airport_id = data.get('airport_id')

    # Prepare input for model (one-hot encoding)
    X_input = pd.DataFrame([{'DayOfWeek': day_of_week, 'OriginAirportID': airport_id}])
    X_input = pd.get_dummies(X_input, columns=['OriginAirportID'])
    # Align columns with training data
    model_features = model.feature_names_in_
    for col in model_features:
        if col not in X_input.columns:
            X_input[col] = 0
    X_input = X_input[model_features]

    proba = model.predict_proba(X_input)[0]
    chance_delayed = float(proba[1])
    confidence = float(max(proba))

    return jsonify({
        'chance_delayed': chance_delayed,
        'confidence': confidence
    })

@app.route('/airports', methods=['GET'])
def airports():
    airports_sorted = airports_df.sort_values('OriginAirportName')
    result = airports_sorted.to_dict(orient='records')
    return jsonify(result)

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000)