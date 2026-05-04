import { FiTruck, FiCalendar, FiMapPin, FiBattery } from 'react-icons/fi'
import { stopEmoji, stopLabel, formatTime, formatDuration, stopColor } from '../utils/hosCalculator'

const TripSummary = ({ summary = {}, stops = [], cycleWarning = false }) => {
  const { total_miles, total_days, total_stops, stop_breakdown = {}, cycle_remaining } = summary

  const statCards = [
    { icon: <FiTruck size={20} />, val: `${(total_miles || 0).toLocaleString()}`, unit: 'mi', lbl: 'Total Distance' },
    { icon: <FiCalendar size={20} />, val: total_days || 0, unit: 'days', lbl: 'Trip Duration' },
    { icon: <FiMapPin size={20} />, val: total_stops || 0, unit: 'stops', lbl: 'Total Stops' },
    {
      icon: <FiBattery size={20} />,
      val: cycle_remaining ?? '--',
      unit: 'hrs left',
      lbl: '70hr Cycle',
      accent: cycle_remaining < 10 ? '#dc2626' : cycle_remaining < 20 ? '#d97706' : '#059669',
    },
  ]

  return (
    <div>
      {cycleWarning && (
        <div className="eld-alert warning" style={{ marginBottom: '1.25rem' }}>
          <span style={{ fontSize: 20 }}>⚠️</span>
          <div>
            <strong>70-Hour Cycle Warning:</strong> This trip approaches or exceeds your 70-hour on-duty limit.
            You may need to take a 34-hour restart before completing the trip.
          </div>
        </div>
      )}

      {/* Stat cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', marginBottom: '1.5rem' }}>
        {statCards.map(({ icon, val, unit, lbl, accent }) => (
          <div key={lbl} className="stat-box">
            <div style={{ color: accent || '#4f46e5', marginBottom: 6, display: 'flex', justifyContent: 'center' }}>
              {icon}
            </div>
            <div className="stat-val" style={accent ? { fontSize: 36, fontWeight: 800, color: accent, lineHeight: 1, marginBottom: 4 } : {}}>{val}</div>
            <div style={{ fontSize: '0.7rem', color: '#94a3b8', letterSpacing: '0.04em', marginBottom: 1 }}>{unit}</div>
            <div className="stat-lbl">{lbl}</div>
          </div>
        ))}
      </div>

      {/* Stop breakdown */}
      {Object.keys(stop_breakdown).length > 0 && (
        <div style={{ marginBottom: '1.5rem' }}>
          <h4 style={{ fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#94a3b8', marginBottom: '0.75rem' }}>
            Stop Breakdown
          </h4>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            {Object.entries(stop_breakdown).map(([type, count]) => (
              <div key={type} className="eld-badge" style={{
                background: `${stopColor(type)}22`,
                color: stopColor(type),
                borderColor: `${stopColor(type)}55`,
              }}>
                {stopEmoji(type)} {stopLabel(type)}: {count}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Stop timeline */}
      {stops.length > 0 && (
        <div>
          <h4 style={{ fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#94a3b8', marginBottom: '0.75rem' }}>
            Stop Timeline
          </h4>
          <div className="stop-timeline" style={{ maxHeight: 480, overflowY: 'auto', paddingRight: 4 }}>
            {stops.map((stop, i) => (
              <div key={i} className="stop-item">
                <div className="stop-dot" style={{ background: `${stopColor(stop.type)}22`, borderColor: stopColor(stop.type), color: stopColor(stop.type) }}>
                  {stopEmoji(stop.type)}
                </div>
                <div className="stop-content">
                  <div className="stop-type">{stopLabel(stop.type)}</div>
                  <div className="stop-location">{stop.location?.split(',').slice(0, 3).join(',') || 'Location'}</div>
                  <div style={{ display: 'flex', gap: 12, marginTop: 2 }}>
                    <span className="stop-time">🕐 {formatTime(stop.arrival_time)}</span>
                    {stop.duration > 0 && (
                      <span className="stop-time" style={{ color: '#94a3b8' }}>⏱ {formatDuration(stop.duration)}</span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default TripSummary
