import { Link, useLocation } from 'react-router-dom'
import { FiTruck, FiMap, FiActivity } from 'react-icons/fi'

const Navbar = () => {
  const { pathname } = useLocation()

  return (
    <nav style={{
      background: 'rgba(255, 255, 255, 0.85)',
      backdropFilter: 'blur(20px)',
      WebkitBackdropFilter: 'blur(20px)',
      borderBottom: '1px solid rgba(226, 232, 240, 0.8)',
      boxShadow: '0 1px 20px rgba(79, 70, 229, 0.08)',
      position: 'sticky',
      top: 0,
      zIndex: 1000,
      padding: '0 32px',
    }}>
      <div style={{
        maxWidth: 1280,
        margin: '0 auto',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        height: 64,
      }}>
        {/* Logo */}
        <Link to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <div style={{
            width: 36, height: 36,
            background: 'linear-gradient(135deg, #4f46e5, #0891b2)',
            borderRadius: 10,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 4px 14px rgba(79,70,229,0.35)',
            flexShrink: 0,
          }}>
            <FiTruck size={18} color="#fff" />
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
            <span style={{
              fontFamily: 'var(--font-body)',
              fontWeight: 800,
              fontSize: 22,
              background: 'linear-gradient(135deg, #4f46e5, #0891b2)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
              letterSpacing: '-0.5px',
            }}>ELD</span>
            <span style={{
              fontFamily: 'var(--font-body)',
              fontWeight: 600,
              fontSize: 16,
              color: '#0f172a',
            }}>Trip Planner</span>
          </div>
        </Link>

        {/* Nav links */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <NavLink to="/" active={pathname === '/'} icon={<FiMap size={14} />} label="Plan Trip" />
          <NavLink to="/results" active={pathname === '/results'} icon={<FiActivity size={14} />} label="Results" />
        </div>

        {/* Badge */}
        <div style={{
          background: 'linear-gradient(135deg, #10b981, #0891b2)',
          borderRadius: 20,
          padding: '5px 14px',
          fontSize: 11,
          fontWeight: 700,
          letterSpacing: '1.5px',
          color: 'white',
          boxShadow: '0 4px 15px rgba(16, 185, 129, 0.3)',
          textTransform: 'uppercase',
          whiteSpace: 'nowrap',
        }}>
          HOS Compliant
        </div>
      </div>
    </nav>
  )
}

const NavLink = ({ to, active, icon, label }) => (
  <Link to={to} style={{
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    padding: '6px 16px',
    borderRadius: 8,
    textDecoration: 'none',
    fontSize: 14,
    fontWeight: 500,
    color: active ? '#4f46e5' : '#64748b',
    background: active ? 'rgba(79, 70, 229, 0.08)' : 'transparent',
    transition: 'all 0.2s ease',
  }}>
    {icon}{label}
  </Link>
)

export default Navbar
