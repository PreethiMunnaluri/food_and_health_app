import os
import json
import google.generativeai as genai
from datetime import datetime

# Initialize Gemini (Requires GEMINI_API_KEY environment variable)
genai.configure(api_key=os.environ.get("GEMINI_API_KEY", "mock-key"))

def calculate_health_score(user_data, history):
    """
    Calculates a health score (0-100) based on meal timings, recent intake, and daily habits.
    Returns the score and a breakdown.
    """
    score = 80  # Base score
    breakdown = {
        "timing": "Good",
        "calories": "Balanced",
        "consistency": "Average"
    }
    
    if not history:
        return {"score": score, "breakdown": breakdown}
        
    last_log = history[-1]
    
    # Rule 1: Time since last meal
    if 'timestamp' in last_log:
        try:
            last_time = datetime.fromisoformat(last_log['timestamp'])
            hours_since = (datetime.now() - last_time).total_seconds() / 3600
            if hours_since > 4:
                score -= round(hours_since * 2)
                breakdown["timing"] = "Skipped meals"
        except Exception:
            pass

    # Rule 2: High calorie penalty
    recent_calories = sum(item.get('calories', 0) for item in history[-3:])
    if recent_calories > 1500:
        score -= 15
        breakdown["calories"] = "High intake"
        
    # Rule 3: Balanced day reward
    healthy_items = sum(1 for item in history if item.get('is_healthy', False))
    if healthy_items > 2:
        score += 15
        breakdown["consistency"] = "Excellent"
    
    final_score = max(0, min(100, int(score)))
    return {"score": final_score, "breakdown": breakdown}

def analyze_and_predict(context):
    """
    Hybrid Intelligence: Uses rule-based logic + Gemini to predict next behavior and suggest smart swaps.
    """
    current_hour = datetime.now().hour
    time_of_day = "morning" if current_hour < 12 else "afternoon" if current_hour < 18 else "late night"
    
    hours_gap = context.get("hours_since_last_meal", 0)
    history = context.get("history", [])
    
    # Rule threshold: if gap > 4 and time is late night, it's high risk
    is_high_risk = hours_gap > 4 or (time_of_day == "late night" and hours_gap > 3)
    
    if not os.environ.get("GEMINI_API_KEY"):
        # Fallback if no Gemini key is provided
        return _mock_prediction(is_high_risk, time_of_day, hours_gap)

    # Use Gemini for predictive smart nudges
    prompt = f"""
    You are an elite AI personal nutrition coach for a time-starved young professional.
    
    User Context:
    - Time of day: {time_of_day} (Current hour: {current_hour})
    - Hours since last meal: {hours_gap}
    - Recent history: {[h.get('food_name', 'unknown') for h in history[-3:]]}
    - Goal: Weight maintenance / energy optimization.
    
    Provide a prediction of their next choice and a smart alternative.
    Keep it short, max 2-3 lines total. Make it punchy and actionable.
    
    Return output strictly in valid JSON format:
    {{
        "risk_level": "...",
        "insight": "...",
        "suggestion": "...",
        "reason": "..."
    }}
    """
    
    try:
        model = genai.GenerativeModel('gemini-1.5-flash')
        response = model.generate_content(prompt)
        text = response.text
        # Strip markdown json block if present
        if text.startswith("```json"):
            text = text[7:-3]
        elif text.startswith("```"):
            text = text[3:-3]
        return json.loads(text.strip())
    except Exception as e:
        print("Gemini generation error:", e)
        return _mock_prediction(is_high_risk, time_of_day, hours_gap)

def _mock_prediction(is_high_risk, time_of_day, gap):
    risk = "HIGH" if is_high_risk else "LOW"
    
    if risk == "HIGH":
        return {
            "risk_level": risk,
            "insight": f"You haven't eaten in {gap} hours. You're likely to binge on heavy carbs.",
            "suggestion": "Grab a protein wrap or mixed nuts instead.",
            "reason": "Keeps your energy stable without the crash."
        }
    else:
        return {
            "risk_level": risk,
            "insight": "You are pacing your meals perfectly today.",
            "suggestion": "Keep it up with a light piece of fruit if needed.",
            "reason": "Provides essential vitamins without excess calories."
        }
