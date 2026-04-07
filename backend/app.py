import os
from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from datetime import datetime
from decision_engine import calculate_health_score, analyze_and_predict
import firebase_admin
from firebase_admin import credentials, firestore

app = Flask(__name__, static_folder='../frontend/dist', static_url_path='/')
CORS(app)

# Firebase setup
db = None
try:
    # Requires GOOGLE_APPLICATION_CREDENTIALS to point to service account json
    if not firebase_admin._apps:
        cred = credentials.ApplicationDefault()
        firebase_admin.initialize_app(cred)
    db = firestore.client()
    print("Firebase connected.")
except Exception as e:
    print("Firebase initialization skipped or failed. Using in-memory fallback for demo purposes.", e)
    db = None

# In-memory fallback if no Firebase for demo
demo_history = [
    {"food_name": "Donut", "calories": 400, "is_healthy": False, "timestamp": "2026-04-07T08:00:00"},
]

@app.route('/api/log_food', methods=['POST'])
def log_food():
    data = request.json
    food_entry = {
        "food_name": data.get("food_name"),
        "calories": data.get("calories", 0),
        "is_healthy": data.get("is_healthy", False),
        "timestamp": datetime.now().isoformat()
    }
    
    if db:
        user_id = data.get("user_id", "demo_user")
        db.collection("users").document(user_id).collection("history").add(food_entry)
    else:
        demo_history.append(food_entry)
        
    return jsonify({"status": "success", "entry": food_entry}), 201


@app.route('/api/health_score', methods=['GET'])
def get_health_score():
    user_id = request.args.get("user_id", "demo_user")
    
    history = []
    if db:
        docs = db.collection("users").document(user_id).collection("history").order_by("timestamp").limit(10).stream()
        history = [doc.to_dict() for doc in docs]
    else:
        history = demo_history
        
    score_data = calculate_health_score({"user_id": user_id}, history)
    
    return jsonify(score_data)


@app.route('/api/predict_nudge', methods=['GET'])
def get_predictive_nudge():
    user_id = request.args.get("user_id", "demo_user")
    
    # 1. Fetch recent history
    history = []
    if db:
        docs = db.collection("users").document(user_id).collection("history").order_by("timestamp").limit(5).stream()
        history = [doc.to_dict() for doc in docs]
    else:
        history = demo_history
        
    # 2. Calculate hours since last meal
    hours_gap = 0
    if history:
        last_time = datetime.fromisoformat(history[-1]['timestamp'])
        hours_gap = round((datetime.now() - last_time).total_seconds() / 3600, 1)
        
    context = {
        "hours_since_last_meal": hours_gap,
        "history": history
    }
    
    # 3. Call Hybrid Engine
    prediction = analyze_and_predict(context)
    
    return jsonify(prediction)


@app.route('/api/nearby_healthy', methods=['GET'])
def get_nearby_healthy():
    """
    Mock implementation of Google Maps API integration to suggest nearby options.
    In a real app, this takes user lat/long and calls Places API for "healthy restaurants".
    """
    lat = request.args.get("lat")
    lng = request.args.get("lng")
    
    # Mocked results
    places = [
        {"name": "Green Bowl Salad Co.", "distance": "300m", "rating": 4.8},
        {"name": "FitBite Protein Smoothies", "distance": "500m", "rating": 4.5},
        {"name": "Urban Vegan Express", "distance": "800m", "rating": 4.7}
    ]
    
    return jsonify({"places": places, "source": "Google Maps Places API (Mock)"})

@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({"status": "ok", "message": "CraveGuard API is running"})

# Serve React App
@app.route('/', defaults={'path': ''})
@app.route('/<path:path>')
def serve(path):
    if path != "" and os.path.exists(app.static_folder + '/' + path):
        return send_from_directory(app.static_folder, path)
    else:
        return send_from_directory(app.static_folder, 'index.html')

if __name__ == '__main__':
    # Using waitress for production-ready local server
    from waitress import serve as waitress_serve
    port = int(os.environ.get("PORT", 8080))
    print(f"Server starting on port {port}...")
    waitress_serve(app, host='0.0.0.0', port=port)
