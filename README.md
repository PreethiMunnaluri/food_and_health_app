# CraveGuard 🥦🧠
**A Smart, Context-Aware Food Decision Assistant**

[![Deploy to Cloud Run](https://storage.googleapis.com/cloudrun/button.svg)](#)

*Submission for Hackathon 2026*

## 🌟 Demo Links
- **Live Application:** [Deploy URL Placeholder: https://craveguard-xxxxxx-uc.a.run.app]
- **GitHub Repo:** [GitHub URL Placeholder]

> **Built with Google Cloud:** ⚡ Powered by **Gemini AI**, 🗄️ Data via **Firebase**, ☁️ Deployed on **Cloud Run**

---

## 🛑 The Problem
People with busy lifestyles—especially students and young professionals—often make unintended, unhealthy food choices. This doesn’t happen because of a lack of knowledge, but due to **circumstance**. Long meal gaps, high stress, and late-night cravings bypass our logical brains. Traditional calorie counters fail because they are *reactive* (you log after you eat the pizza). 

## 💡 The Solution
**CraveGuard is a *proactive* personal AI nutrition coach.** 
Instead of just counting calories, CraveGuard uses a **Hybrid Intelligence System** (rule-based algorithms + Gemini AI reasoning) to analyze your meal gaps, daily context, and history. It identifies when you are statistically vulnerable to a bad choice, warns you *before* cravings take over, and provides a "Smart Swap" backed by Google Maps to find healthy alternatives nearby.

---

## 🔥 Key Differentiators (Why this wins)
1. **Predictive Behavior Modeling:** We don't wait for the user to eat junk food. The engine predicts the risk based on time elapsed since the last meal and the time of the day.
2. **Context-Aware Nudges (Gemini AI):** Synthesizes live context to give personalized actionable nudges ("You haven't eaten in 5 hours and it's 8 PM...").
3. **Hyper-Frictionless:** "1-click" intuitive logging for busy people, replacing complex nutrition facts forms.
4. **Rich Aesthetics:** Modern glassmorphic UI indicating premium, production-level polish.

---

## 🛠 Tech Stack
- **Frontend:** React.js + Vite + Framer Motion (Micro-animations). Vanilla CSS with Modern Tokens.
- **Backend:** Flask (Python) with Waitress for production serving.
- **AI Engine:** Google Gemini (Generative AI `gemini-1.5-flash`).
- **Database:** Firebase Firestore (NoSQL for rapid schema evolution).
- **Deployment:** Docker Multi-stage + Google Cloud Run (Serverless, Auto-scaling).

---

## ☁️ Google Services Integration

1. **Google Gemini API:** 
   *Justification:* Used as the core decision engine. It takes the mathematical rules (e.g., 6 hours since last meal) and turns them into highly personalized, conversational nudges and "Smart Swaps" tailored to the user's specific context.
2. **Google Cloud Run:** 
   *Justification:* Provides a zero-downtime, fully managed environment to run our unified Docker container holding both the Flask backend and React static build. Keeps costs to zero when idle.
3. **Firebase (Authentication & Firestore):**
   *Justification:* Required for frictionless onboarding and storing the `users/history` NoSQL collections. Rapid integration speeds up prototyping.
4. **Google Maps API (Mocked for Demo):**
   *Justification:* Enhances the "Smart Swap" by instantly locating nearby healthy restaurants rather than leaving the user with just an idea. 

---

## 🧪 Demo Scenarios (Testing the AI)

**Scenario 1: The Late-Night Crash (Simulated Skip)**
- *Context:* User simulates skipping a meal using the Quick Log dashboard buttons.
- *Action:* The Decision Engine calculates the risk.
- *Result:* Health Score's TIMING breakdown turns bad. Smart Insight triggers `HIGH RISK`. Gemini outputs: "You haven't eaten in 5 hours. You're likely to binge on heavy carbs." and suggests a smart swap.

**Scenario 2: The Balanced Day (Simulated Health)**
- *Context:* User clicks "Simulate Health" (logs a perfect, balanced meal).
- *Action:* Recalculate context.
- *Result:* Health Score jumps up. Nudge card shows `LOW RISK` with a green checkmark. Gemini: "You are pacing your meals perfectly today. Keep it up with a light piece of fruit if needed."

---

## 🚀 How to Run Locally

### Prerequisites
- Node.js 20+
- Python 3.11+
- Google Gemini API Key

### Setup Steps
1. **Clone the repository.**
2. **Setup Backend:**
   ```bash
   cd backend
   python -m venv venv
   source venv/bin/activate  # (or venv\Scripts\activate on Windows)
   pip install -r requirements.txt
   export GEMINI_API_KEY="your-api-key"
   ```
3. **Setup Frontend:**
   ```bash
   cd ../frontend
   npm install
   npm run build
   ```
4. **Run the Full-Stack Server:**
   ```bash
   cd ../backend
   python app.py
   ```
   *The app will be available at `http://localhost:8080`, serving both the React UI and the API.*

---

## 📝 GitHub & Submission Assets

**Ideal Git Commit History Structure for Hackathon:**
- `feat: initialize project architecture and vite frontend`
- `feat: implement hybrid decision engine and gemini integration`
- `ui: construct premium glassmorphism dashboard`
- `feat: connect flask backend with firebase admin SDK`
- `chore: configure multi-stage dockerfile for cloud run`

**"Describe Updates Made" (For Submission Form):**
> "We successfully developed CraveGuard, a proactive nutrition AI. The system integrates a React frontend with a Flask backend powered by Google's Gemini API. We built a 'Hybrid Decision Engine' that uses user meal gaps and historical behavior to predict bad dietary choices before they happen, nudging users with smart, real-time alternatives. We also implemented a custom daily Health Score algorithm, Dockerized the application using a multi-stage approach, and prepared it for seamless deployment to Google Cloud Run."

---
*Built with ❤️ for better habits.*
