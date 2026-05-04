import { useEffect, useRef } from 'react'
import { MapContainer, TileLayer, Polyline, Marker, Popup, useMap } from 'react-leaflet'
import L from 'leaflet'
import { stopColor, stopLabel, formatTime, formatDuration } from '../utils/hosCalculator'

// Fix default marker icons
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
})

const createColoredIcon = (color, symbol) => L.divIcon({
  className: '',
  html: `<div style="
    width:32px;height:32px;
    background:${color};
    border:3px solid rgba(255,255,255,0.9);
    border-radius:50%;
    display:flex;align-items:center;justify-content:center;
    font-size:14px;
    box-shadow:0 2px 8px rgba(0,0,0,0.4);
    cursor:pointer;
  ">${symbol}</div>`,
  iconSize: [32, 32],
  iconAnchor: [16, 32],
  popupAnchor: [0, -34],
})

const stopSymbol = (type) => ({
  start: '🟢', pickup: '📦', dropoff: '🏁', fuel: '⛽', rest: '🛏', break: '⏸',
}[type] || '📍')

const FitBounds = ({ polyline }) => {
  const map = useMap()
  useEffect(() => {
    if (polyline?.length > 1) {
      map.fitBounds(L.latLngBounds(polyline), { padding: [40, 40] })
    }
  }, [polyline, map])
  return null
}

const MapView = ({ polyline = [], stops = [], summary = {} }) => {
  const center = polyline.length > 0
    ? polyline[Math.floor(polyline.length / 2)]
    : [39.8283, -98.5795] // center of USA

  return (
    <div style={{ position: 'relative' }}>
      <MapContainer
        center={center}
        zoom={5}
        style={{ height: 480, width: '100%', borderRadius: 12 }}
        scrollWheelZoom={false}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://openstreetmap.org">OpenStreetMap</a>'
        />

        {polyline.length > 1 && (
          <Polyline
            positions={polyline}
            pathOptions={{ color: '#2563eb', weight: 4, opacity: 0.85 }}
          />
        )}

        {stops.map((stop, i) => (
          <Marker
            key={`stop-${i}`}
            position={[stop.lat, stop.lng]}
            icon={createColoredIcon(stopColor(stop.type), stopSymbol(stop.type))}
          >
            <Popup>
              <div style={{ minWidth: 180, fontFamily: 'sans-serif' }}>
                <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 4, color: stopColor(stop.type) }}>
                  {stopSymbol(stop.type)} {stopLabel(stop.type)}
                </div>
                <div style={{ fontSize: 12, color: '#444', marginBottom: 3, lineHeight: 1.4 }}>
                  {stop.location?.split(',').slice(0, 3).join(',')}
                </div>
                <div style={{ fontSize: 12 }}>
                  <span style={{ color: '#666' }}>Arrival: </span>
                  <strong>{formatTime(stop.arrival_time)}</strong>
                </div>
                {stop.duration > 0 && (
                  <div style={{ fontSize: 12 }}>
                    <span style={{ color: '#666' }}>Duration: </span>
                    <strong>{formatDuration(stop.duration)}</strong>
                  </div>
                )}
              </div>
            </Popup>
          </Marker>
        ))}

        {polyline.length > 1 && <FitBounds polyline={polyline} />}
      </MapContainer>

      {/* Summary overlay card */}
      {summary?.total_miles && (
        <div style={{
          position: 'absolute',
          bottom: 16,
          right: 16,
          zIndex: 1000,
          background: 'rgba(255,255,255,0.95)',
          border: '1px solid rgba(226,232,240,0.9)',
          borderRadius: 14,
          padding: '12px 16px',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          boxShadow: '0 8px 30px rgba(79,70,229,0.12)',
          minWidth: 168,
        }}>
          <div style={{
            fontSize: '0.62rem', fontWeight: 700, letterSpacing: '1.5px',
            textTransform: 'uppercase', marginBottom: 8,
            background: 'linear-gradient(135deg, #4f46e5, #0891b2)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
          }}>
            Trip Summary
          </div>
          <SummaryRow label="Total Miles" value={`${summary.total_miles?.toLocaleString()} mi`} />
          <SummaryRow label="Trip Days" value={`${summary.total_days} day${summary.total_days !== 1 ? 's' : ''}`} />
          <SummaryRow label="Total Stops" value={summary.total_stops} />
          <SummaryRow
            label="Cycle Remaining"
            value={`${summary.cycle_remaining} hrs`}
            color={summary.cycle_remaining < 10 ? '#dc2626' : summary.cycle_remaining < 20 ? '#d97706' : '#059669'}
          />
        </div>
      )}
    </div>
  )
}

const SummaryRow = ({ label, value, color }) => (
  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, marginBottom: 4 }}>
    <span style={{ fontSize: '0.72rem', color: '#94a3b8' }}>{label}</span>
    <span style={{ fontSize: '0.72rem', fontWeight: 700, color: color || '#0f172a', fontFamily: 'var(--font-mono, monospace)' }}>{value}</span>
  </div>
)

export default MapView
