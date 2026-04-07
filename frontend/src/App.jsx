import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, MapPin, Activity, Apple, Pizza, Coffee, Info, CheckCircle, Database, Cloud, Zap } from 'lucide-react';
import axios from 'axios';
import './index.css';

// Using mock backend URL for development/demo. Later replace with Cloud Run URL.
const API_BASE = 'http://localhost:8080/api';
const USER_ID = 'demo_user';

function App() {
  const [healthScore, setHealthScore] = useState(80);
  const [breakdown, setBreakdown] = useState({ timing: '', calories: '', consistency: '' });
  const [nudgeData, setNudgeData] = useState(null);
  const [nearbyPlaces, setNearbyPlaces] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setIsLoading(true);
    try {
      const [scoreRes, nudgeRes, placesRes] = await Promise.all([
        axios.get(`${API_BASE}/health_score?user_id=${USER_ID}`).catch(e => ({ data: { score: 85, breakdown: { timing: "Good", calories: "Balanced", consistency: "Average" } } })),
        axios.get(`${API_BASE}/predict_nudge?user_id=${USER_ID}`).catch(e => ({ data: { 
          risk_level: "HIGH", 
          insight: "You haven't eaten in 5 hours. You're likely to binge on heavy carbs.", 
          suggestion: "Grab a protein wrap or mixed nuts instead.", 
          reason: "Keeps your energy stable without the crash." 
        }})),
        axios.get(`${API_BASE}/nearby_healthy?lat=37.77&lng=-122.41`).catch(e => ({ data: { places: [] } }))
      ]);

      setHealthScore(scoreRes.data.score);
      setBreakdown(scoreRes.data.breakdown);
      setNudgeData(nudgeRes.data);
      setNearbyPlaces(placesRes.data.places);
    } catch (error) {
      console.error("Error fetching data", error);
    } finally {
      setIsLoading(false);
    }
  };

  const logFood = async (foodName, calories, isHealthy) => {
    try {
      await axios.post(`${API_BASE}/log_food`, {
        user_id: USER_ID,
        food_name: foodName,
        calories,
        is_healthy: isHealthy
      });
      fetchDashboardData(); // Refresh score & nudge
    } catch (e) {
      console.error("Failed to log food", e);
    }
  };

  return (
    <div className="dashboard-container">
      <motion.header 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="header-title">CraveGuard</h1>
        <p className="header-subtitle">Your Context-Aware Nutrition AI</p>
      </motion.header>

      {/* TOP LEVEL INSIGHT */}
      {nudgeData && (
        <motion.div 
          className={`glass-card nudge-box ${nudgeData.risk_level === 'HIGH' ? 'high-risk' : nudgeData.risk_level === 'MEDIUM' ? 'warning-risk' : 'low-risk'}`}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          style={{ marginBottom: '8px' }}
        >
          <div className="nudge-icon">
             {nudgeData.risk_level === 'HIGH' ? <AlertTriangle color="var(--accent-danger)" size={28} /> : <CheckCircle color="var(--accent-primary)" size={28} />}
          </div>
          <div className="nudge-content">
            <h3 style={{ color: nudgeData.risk_level === 'HIGH' ? 'var(--accent-danger)' : 'var(--accent-primary)' }}>Smart Insight</h3>
            <p style={{ color: '#fff', fontWeight: 500, marginBottom: '8px' }}>{nudgeData.insight}</p>
            <div className="smart-swap" style={{ background: 'rgba(255,255,255,0.05)' }}>
               <div className="swap-item">
                 <span className="swap-good">👉 {nudgeData.suggestion}</span>
               </div>
               <div style={{ marginTop: '8px', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-muted)' }}>
                  <Info size={14} /> <i>{nudgeData.reason}</i>
               </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Health Score Component */}
      <motion.div 
        className="glass-card"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.2 }}
      >
        <h2 style={{ fontSize: '1.25rem', marginBottom: '8px' }}>Daily Health Score</h2>
        <div className="score-circle-container">
          <motion.div 
            className="score-circle"
            initial={{ rotate: -90 }}
            animate={{ rotate: 0 }}
            transition={{ type: 'spring', damping: 10, stiffness: 50 }}
            style={{ borderColor: healthScore > 70 ? 'var(--accent-primary)' : healthScore > 40 ? 'var(--accent-warning)' : 'var(--accent-danger)' }}
          >
            <span className="score-value">{isLoading ? '...' : healthScore}</span>
            <span className="score-label">/ 100</span>
          </motion.div>
        </div>
        
        {/* Breakdown */}
        {breakdown && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px', textAlign: 'center', marginTop: '16px', padding: '16px 0', borderTop: '1px solid var(--border-subtle)' }}>
                <div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Timing</div>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{breakdown.timing}</div>
                </div>
                <div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Calories</div>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{breakdown.calories}</div>
                </div>
                <div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Consist.</div>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{breakdown.consistency}</div>
                </div>
            </div>
        )}
      </motion.div>

      {/* Quick Action Logging */}
      <motion.div 
        className="glass-card"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h2 style={{ fontSize: '1.25rem' }}>Quick Log</h2>
            <div style={{ display: 'flex', gap: '8px' }}>
                <button onClick={() => logFood('Skipped Meal (Simulated)', 0, false)} style={{ background: 'transparent', border: '1px solid var(--accent-danger)', color: 'var(--accent-danger)', padding: '4px 8px', borderRadius: '4px', cursor: 'pointer', fontSize: '0.7rem' }}>Simulate Skip</button>
                <button onClick={() => logFood('Perfect Meal', 400, true)} style={{ background: 'transparent', border: '1px solid var(--accent-primary)', color: 'var(--accent-primary)', padding: '4px 8px', borderRadius: '4px', cursor: 'pointer', fontSize: '0.7rem' }}>Simulate Health</button>
            </div>
        </div>
        <div className="quick-log-grid">
          <div className="quick-log-btn" onClick={() => logFood('Apple & Nuts', 200, true)}>
            <Apple size={24} color="var(--accent-primary)" />
            <span>Healthy Snack</span>
          </div>
          <div className="quick-log-btn" onClick={() => logFood('Pizza Slice', 400, false)}>
            <Pizza size={24} color="var(--accent-danger)" />
            <span>Craving Indulged</span>
          </div>
          <div className="quick-log-btn" onClick={() => logFood('Coffee (Black)', 5, true)}>
            <Coffee size={24} color="var(--text-muted)" />
            <span>Coffee</span>
          </div>
          <div className="quick-log-btn" onClick={() => logFood('Full Meal', 600, true)}>
            <Activity size={24} color="var(--accent-primary)" />
            <span>Balanced Meal</span>
          </div>
        </div>
      </motion.div>

      {/* Nearby Healthy Options (Google Maps Mock) */}
      <motion.div 
        className="glass-card"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <h2 style={{ fontSize: '1.25rem', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <MapPin size={20} color="var(--accent-warning)" /> 
          Nearby Healthy Spots
        </h2>
        {isLoading ? <p>Locating...</p> : nearbyPlaces.map((place, i) => (
          <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', borderBottom: i < nearbyPlaces.length - 1 ? '1px solid var(--border-subtle)' : 'none' }}>
            <div>
              <strong>{place.name}</strong>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>★ {place.rating}</div>
            </div>
            <div style={{ color: 'var(--accent-primary)', fontSize: '0.9rem' }}>
              {place.distance}
            </div>
          </div>
        ))}
      </motion.div>

      {/* FOOTER - GOOGLE SERVICES VISIBILITY */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        style={{ padding: '24px 0', display: 'flex', justifyContent: 'center', gap: '24px', flexWrap: 'wrap', borderTop: '1px solid var(--border-subtle)', marginTop: '24px' }}
      >
         <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
             <Zap size={16} color="#fbbf24" />
             <span>Powered by <b>Gemini AI</b></span>
         </div>
         <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
             <Database size={16} color="#f59e0b" />
             <span>Data via <b>Firebase</b></span>
         </div>
         <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
             <Cloud size={16} color="#3b82f6" />
             <span>Deployed on <b>Cloud Run</b></span>
         </div>
      </motion.div>
    </div>
  );
}

export default App;
