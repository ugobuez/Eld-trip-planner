import TripForm from '../components/TripForm'
import { FiShield, FiZap, FiMap } from 'react-icons/fi'

const features = [
  {
    icon: <FiShield size={22} />,
    title: 'HOS Compliant',
    desc: '70hr/8-day cycle, 11hr drive, 14hr window, 30-min breaks — all auto-calculated.',
  },
  {
    icon: <FiMap size={22} />,
    title: 'Live Route Map',
    desc: 'Interactive Leaflet map with color-coded stops and full route polyline.',
  },
  {
    icon: <FiZap size={22} />,
    title: 'ELD Log Sheets',
    desc: 'Canvas-drawn daily log sheets with PDF download — per calendar day.',
  },
]

const Home = () => (
  <div style={{ minHeight: 'calc(100vh - 64px)' }}>
    {/* ── Hero ──────────────────────────────────────────── */}
    <div style={{
      background: 'linear-gradient(180deg, #f8faff 0%, #eff6ff 100%)',
      padding: '72px 32px 56px',
      textAlign: 'center',
    }}>
      <div style={{ maxWidth: 1280, margin: '0 auto' }}>
        {/* Top badge */}
        <div style={{ marginBottom: 20 }}>
          <span className="eld-badge fade-in">
            FMCSA Hours of Service Compliant
          </span>
        </div>

        {/* Main heading */}
        <h1 className="fade-in" style={{
          fontSize: 'clamp(40px, 7vw, 72px)',
          fontWeight: 900,
          lineHeight: 1.1,
          letterSpacing: '-3px',
          margin: '0 0 20px',
          background: 'linear-gradient(135deg, #0f172a 0%, #4f46e5 50%, #0891b2 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
        }}>
          ELD Trip Planner
        </h1>

        {/* Subtitle */}
        <p className="fade-in" style={{
          color: '#64748b',
          fontSize: 18,
          fontWeight: 400,
          maxWidth: 560,
          margin: '0 auto 48px',
          lineHeight: 1.7,
        }}>
          Plan compliant commercial truck routes with automatic HOS calculations,
          ELD daily log sheets, and interactive route maps.
        </p>

        {/* Feature cards */}
        <div style={{
          display: 'flex',
          gap: 20,
          justifyContent: 'center',
          flexWrap: 'wrap',
        }}>
          {features.map(({ icon, title, desc }, i) => (
            <div key={title} className="fade-in" style={{
              background: 'rgba(255, 255, 255, 0.9)',
              backdropFilter: 'blur(20px)',
              WebkitBackdropFilter: 'blur(20px)',
              border: '1px solid rgba(226, 232, 240, 0.9)',
              borderRadius: 20,
              padding: 28,
              boxShadow: '0 4px 24px rgba(79, 70, 229, 0.06)',
              transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
              textAlign: 'left',
              maxWidth: 280,
              flex: '1 1 220px',
              cursor: 'default',
              animationDelay: `${i * 0.1}s`,
            }}
            onMouseEnter={e => {
              e.currentTarget.style.transform = 'translateY(-6px)'
              e.currentTarget.style.borderColor = 'rgba(79, 70, 229, 0.3)'
              e.currentTarget.style.boxShadow = '0 20px 40px rgba(79, 70, 229, 0.12), 0 0 0 1px rgba(79,70,229,0.1)'
            }}
            onMouseLeave={e => {
              e.currentTarget.style.transform = 'translateY(0)'
              e.currentTarget.style.borderColor = 'rgba(226, 232, 240, 0.9)'
              e.currentTarget.style.boxShadow = '0 4px 24px rgba(79, 70, 229, 0.06)'
            }}>
              <div style={{
                width: 48, height: 48,
                background: 'linear-gradient(135deg, rgba(79,70,229,0.1), rgba(124,58,237,0.1))',
                border: '1px solid rgba(79, 70, 229, 0.15)',
                borderRadius: 14,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                marginBottom: 16,
                color: '#4f46e5',
              }}>
                {icon}
              </div>
              <div style={{ fontWeight: 700, fontSize: 16, color: '#0f172a', marginBottom: 6 }}>{title}</div>
              <div style={{ fontSize: 14, color: '#64748b', lineHeight: 1.6 }}>{desc}</div>
            </div>
          ))}
        </div>
      </div>
    </div>

    {/* ── Main Content ──────────────────────────────────── */}
    <div style={{ padding: '48px 32px 64px', maxWidth: 1280, margin: '0 auto' }}>
      <div className="home-main-grid" style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: 28,
        alignItems: 'start',
      }}>

        {/* Form card */}
        <div className="eld-card fade-in">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 24 }}>
            <div style={{
              width: 10, height: 10,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #4f46e5, #0891b2)',
              boxShadow: '0 0 10px rgba(79, 70, 229, 0.5)',
              flexShrink: 0,
            }} />
            <h2 style={{ margin: 0, fontSize: 22, fontWeight: 700, color: '#0f172a' }}>Plan Your Trip</h2>
          </div>
          <TripForm />
        </div>

        {/* Right column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

          {/* HOS Rules */}
          <div className="eld-card fade-in">
            <h3 style={{
              fontSize: 11, marginBottom: 16, marginTop: 0,
              background: 'linear-gradient(135deg, #4f46e5, #0891b2)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
              fontWeight: 700, letterSpacing: '2px', textTransform: 'uppercase',
            }}>
              HOS Rules Applied
            </h3>
            {[
              ['Max Driving / Shift',  '11 hours'],
              ['On-Duty Window',       '14 hours'],
              ['Required Rest',        '10 consecutive hours'],
              ['Mandatory Break',      '30 min after 8 hrs driving'],
              ['Cycle Limit',          '70 hours / 8 days'],
              ['Fuel Stop',            'Every ~1,000 miles (30 min)'],
              ['Pickup Time',          '1 hour (on-duty not driving)'],
              ['Dropoff Time',         '1 hour (on-duty not driving)'],
            ].map(([rule, val]) => (
              <div key={rule} style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '12px 0', borderBottom: '1px solid #f1f5f9',
              }}>
                <span style={{ fontSize: 14, color: '#64748b', fontWeight: 400 }}>{rule}</span>
                <span style={{
                  fontSize: 13, fontFamily: 'var(--font-mono)', fontWeight: 600,
                  background: 'rgba(79, 70, 229, 0.06)',
                  borderRadius: 6, padding: '3px 10px', color: '#4f46e5',
                }}>{val}</span>
              </div>
            ))}
          </div>

          {/* Map Legend */}
          <div className="eld-card fade-in">
            <h3 style={{
              fontSize: 11, marginBottom: 16, marginTop: 0,
              background: 'linear-gradient(135deg, #4f46e5, #0891b2)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
              fontWeight: 700, letterSpacing: '2px', textTransform: 'uppercase',
            }}>
              Map Legend
            </h3>
            {[
              ['🟢', 'Start Location',  '#059669'],
              ['📦', 'Pickup Stop',     '#4f46e5'],
              ['🏁', 'Dropoff Stop',    '#dc2626'],
              ['⛽', 'Fuel Stop',       '#d97706'],
              ['🛏', 'Rest Stop',       '#7c3aed'],
              ['⏸', '30-min Break',    '#0891b2'],
            ].map(([emoji, label, color]) => (
              <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '5px 0' }}>
                <span style={{ fontSize: 17 }}>{emoji}</span>
                <span style={{ fontSize: 14, color, fontWeight: 500 }}>{label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  </div>
)

export default Home
