import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { FiMapPin, FiNavigation, FiClock, FiArrowRight, FiAlertTriangle } from 'react-icons/fi'

// Use VITE_API_URL env var if set (for deployed backends).
// In dev, leave empty — Vite proxy routes /api/* → localhost:8000 (same-origin, no CORS issues).
const API_URL = import.meta.env.VITE_API_URL || ''

const TripForm = () => {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    current_location: '',
    pickup_location: '',
    dropoff_location: '',
    cycle_used_hours: 0,
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const handleChange = ({ target: { name, value } }) => {
    setFormData(prev => ({ ...prev, [name]: name === 'cycle_used_hours' ? parseFloat(value) || 0 : value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      const response = await axios.post(`${API_URL}/api/trip/calculate/`, formData)
      navigate('/results', { state: { result: response.data, inputs: formData } })
    } catch (err) {
      const msg = err.response?.data?.error || err.response?.data?.errors
        ? JSON.stringify(err.response.data.errors || err.response.data.error)
        : err.message || 'Trip calculation failed. Check that the backend is running.'
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  /* Loading overlay */
  if (loading) {
    return (
      <div className="eld-spinner-wrap">
        <div className="eld-spinner-card">
          <div className="eld-spinner" />
          <div style={{ fontSize: 20, fontWeight: 700, color: '#0f172a', marginBottom: 8 }}>
            Calculating Route…
          </div>
          <div style={{ fontSize: 14, color: '#64748b' }}>
            Geocoding locations &amp; applying HOS rules
          </div>
        </div>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit}>
      {error && (
        <div className="eld-alert error">
          <FiAlertTriangle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
          <div>{error}</div>
        </div>
      )}

      <div style={{ display: 'grid', gap: '1.25rem' }}>
        {/* Current Location */}
        <InputField
          id="current_location"
          name="current_location"
          label="Current Location"
          icon={<FiNavigation size={15} color="#94a3b8" />}
          iconColor="#10b981"
          value={formData.current_location}
          onChange={handleChange}
          placeholder="e.g., Chicago, IL"
        />

        {/* Pickup */}
        <InputField
          id="pickup_location"
          name="pickup_location"
          label="Pickup Location"
          icon={<FiMapPin size={15} color="#94a3b8" />}
          iconColor="#4f46e5"
          value={formData.pickup_location}
          onChange={handleChange}
          placeholder="e.g., Indianapolis, IN"
        />

        {/* Dropoff */}
        <InputField
          id="dropoff_location"
          name="dropoff_location"
          label="Dropoff Location"
          icon={<FiMapPin size={15} color="#94a3b8" />}
          iconColor="#dc2626"
          value={formData.dropoff_location}
          onChange={handleChange}
          placeholder="e.g., Nashville, TN"
        />

        {/* Cycle Hours */}
        <div>
          <label className="eld-label" htmlFor="cycle_used_hours">
            <FiClock size={11} style={{ marginRight: 4 }} />
            Current Cycle Used (hours) — 70hr/8-day limit
          </label>
          <input
            className="eld-input"
            id="cycle_used_hours"
            name="cycle_used_hours"
            type="number"
            value={formData.cycle_used_hours}
            onChange={handleChange}
            min={0}
            max={70}
            step={0.5}
            required
            style={{ accentColor: '#4f46e5' }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6 }}>
            <span style={{ fontSize: 12, color: '#94a3b8' }}>0 hrs</span>
            <span style={{ fontSize: 12, color: formData.cycle_used_hours >= 63 ? '#d97706' : '#64748b', fontWeight: 600 }}>
              {formData.cycle_used_hours} / 70 hrs used
            </span>
            <span style={{ fontSize: 12, color: '#94a3b8' }}>70 hrs</span>
          </div>
          {/* Progress bar */}
          <div style={{ height: 5, background: '#f1f5f9', borderRadius: 3, marginTop: 6, overflow: 'hidden' }}>
            <div style={{
              height: '100%',
              width: `${Math.min(100, (formData.cycle_used_hours / 70) * 100)}%`,
              background: formData.cycle_used_hours >= 63
                ? 'linear-gradient(90deg, #f59e0b, #ef4444)'
                : 'linear-gradient(90deg, #4f46e5, #0891b2)',
              borderRadius: 3,
              transition: 'width 0.3s ease',
            }} />
          </div>
        </div>
      </div>

      <div style={{ marginTop: '1.75rem' }}>
        <button type="submit" className="btn-eld-primary" disabled={loading}>
          Calculate Trip <FiArrowRight size={16} />
        </button>
      </div>

      <p style={{ fontSize: 12, color: '#94a3b8', textAlign: 'center', marginTop: '0.75rem', marginBottom: 0 }}>
        OpenStreetMap + OSRM routing · HOS rules auto-applied
      </p>
    </form>
  )
}

const InputField = ({ id, name, label, icon, value, onChange, placeholder }) => (
  <div>
    <label className="eld-label" htmlFor={id}>{label}</label>
    <div style={{ position: 'relative' }}>
      <span style={{
        position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)',
        pointerEvents: 'none', display: 'flex', alignItems: 'center',
      }}>
        {icon}
      </span>
      <input
        className="eld-input"
        id={id}
        name={name}
        type="text"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required
      />
    </div>
  </div>
)

export default TripForm
