import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { FiArrowLeft, FiMap, FiFileText, FiList } from 'react-icons/fi'
import MapView from '../components/MapView'
import LogSheet from '../components/LogSheet'
import TripSummary from '../components/TripSummary'

const TABS = [
  { id: 'map',     label: 'Route Map',    icon: <FiMap size={13} /> },
  { id: 'logs',    label: 'ELD Logs',     icon: <FiFileText size={13} /> },
  { id: 'summary', label: 'Trip Summary', icon: <FiList size={13} /> },
]

const Results = () => {
  const { state } = useLocation()
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('map')
  const [activeLogDay, setActiveLogDay] = useState(0)

  if (!state?.result) {
    return (
      <div style={{ textAlign: 'center', padding: '5rem 2rem' }}>
        <div style={{ fontSize: '3.5rem', marginBottom: '1rem' }}>🗺️</div>
        <h2 style={{ marginBottom: '0.75rem', color: '#0f172a' }}>No Trip Calculated</h2>
        <p style={{ color: '#64748b', marginBottom: '1.5rem' }}>
          Go back to the home page and calculate a trip first.
        </p>
        <button className="btn-eld-primary" style={{ width: 'auto' }} onClick={() => navigate('/')}>
          <FiArrowLeft size={15} /> Plan a Trip
        </button>
      </div>
    )
  }

  const { result, inputs } = state
  const { route_polyline, stops, daily_logs, summary, cycle_warning } = result

  return (
    <div style={{ minHeight: 'calc(100vh - 64px)', padding: '28px 32px 48px' }}>
      <div style={{ maxWidth: 1280, margin: '0 auto' }}>

        {/* ── Top bar ───────────────────────────────────── */}
        <div className="fade-in" style={{
          display: 'flex', alignItems: 'center', gap: 16,
          marginBottom: 24, flexWrap: 'wrap',
        }}>
          <button className="btn-eld-secondary" onClick={() => navigate('/')}>
            <FiArrowLeft size={14} /> New Trip
          </button>

          <div style={{ flex: 1, minWidth: 200 }}>
            <h1 style={{ margin: 0, fontSize: 24, fontWeight: 700, color: '#0f172a' }}>Trip Results</h1>
            <p style={{ margin: 0, fontSize: 13, color: '#64748b', marginTop: 2 }}>
              {inputs?.current_location} → {inputs?.pickup_location} → {inputs?.dropoff_location}
            </p>
          </div>

          {/* Quick stat chips */}
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <QuickStat label="Miles"      val={`${(summary?.total_miles || 0).toLocaleString()} mi`} />
            <QuickStat label="Days"       val={`${summary?.total_days || 0}d`} />
            <QuickStat label="Stops"      val={summary?.total_stops || 0} />
            <QuickStat
              label="Cycle Left"
              val={`${summary?.cycle_remaining ?? '--'} hrs`}
              accent={
                summary?.cycle_remaining < 10 ? '#dc2626'
                : summary?.cycle_remaining < 20 ? '#d97706'
                : '#059669'
              }
            />
          </div>
        </div>

        {/* Cycle warning */}
        {cycle_warning && (
          <div className="eld-alert warning fade-in">
            ⚠️ <strong>Cycle Warning:</strong> This trip approaches or exceeds your 70-hour on-duty limit.
            A 34-hour restart may be required.
          </div>
        )}

        {/* ── Tabs ──────────────────────────────────────── */}
        <div className="eld-tabs fade-in" style={{ marginBottom: 20 }}>
          {TABS.map(({ id, label, icon }) => (
            <button
              key={id}
              className={`eld-tab${activeTab === id ? ' active' : ''}`}
              onClick={() => setActiveTab(id)}
            >
              {icon} {label}
            </button>
          ))}
        </div>

        {/* ── Tab content ───────────────────────────────── */}
        <div className="eld-card fade-in" style={{
          padding: activeTab === 'map' ? 0 : '28px',
          overflow: 'hidden',
          borderRadius: activeTab === 'map' ? 20 : undefined,
        }}>
          {activeTab === 'map' && (
            <MapView
              polyline={route_polyline || []}
              stops={stops || []}
              summary={summary}
            />
          )}

          {activeTab === 'logs' && (
            <div>
              {daily_logs?.length > 0 ? (
                <>
                  <div className="eld-tabs" style={{ marginBottom: 20 }}>
                    {daily_logs.map((log, i) => (
                      <button
                        key={i}
                        className={`eld-tab${activeLogDay === i ? ' active' : ''}`}
                        onClick={() => setActiveLogDay(i)}
                      >
                        Day {i + 1}
                      </button>
                    ))}
                  </div>
                  <LogSheet
                    key={activeLogDay}
                    log={daily_logs[activeLogDay]}
                    dayNumber={activeLogDay + 1}
                    totalMiles={summary?.total_miles}
                  />
                </>
              ) : (
                <div style={{ textAlign: 'center', padding: '3rem', color: '#94a3b8' }}>
                  No log sheets generated.
                </div>
              )}
            </div>
          )}

          {activeTab === 'summary' && (
            <TripSummary
              summary={summary}
              stops={stops || []}
              cycleWarning={cycle_warning}
            />
          )}
        </div>

        {/* ── HOS reference strip ───────────────────────── */}
        <div className="fade-in" style={{
          marginTop: 20,
          padding: '16px 24px',
          background: 'rgba(255,255,255,0.9)',
          border: '1px solid rgba(226, 232, 240, 0.8)',
          borderRadius: 14,
          boxShadow: '0 2px 12px rgba(79,70,229,0.05)',
        }}>
          <div style={{ display: 'flex', gap: 28, flexWrap: 'wrap', justifyContent: 'center' }}>
            {[
              ['11hr', 'Max Drive/Shift'],
              ['14hr', 'On-Duty Window'],
              ['10hr', 'Required Rest'],
              ['30min', 'Break @ 8hrs'],
              ['70hr', '8-Day Cycle'],
              ['1,000mi', 'Fuel Interval'],
            ].map(([val, lbl]) => (
              <div key={lbl} style={{ textAlign: 'center' }}>
                <div style={{
                  fontFamily: 'var(--font-mono)', fontSize: 15, fontWeight: 700,
                  background: 'linear-gradient(135deg, #4f46e5, #0891b2)',
                  WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
                }}>{val}</div>
                <div style={{ fontSize: 10, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.8px', marginTop: 2 }}>{lbl}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

const QuickStat = ({ label, val, accent }) => (
  <div style={{
    background: 'white',
    border: '1px solid #e2e8f0',
    borderRadius: 10,
    padding: '8px 14px',
    textAlign: 'center',
    minWidth: 76,
    boxShadow: '0 2px 8px rgba(79,70,229,0.06)',
  }}>
    <div style={{
      fontFamily: 'var(--font-mono)',
      fontSize: 15, fontWeight: 700,
      color: accent || '#4f46e5',
    }}>{val}</div>
    <div style={{ fontSize: 10, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.6px' }}>{label}</div>
  </div>
)

export default Results
