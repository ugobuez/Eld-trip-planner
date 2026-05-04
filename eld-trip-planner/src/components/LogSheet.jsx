import { useEffect, useRef } from 'react'
import { FiDownload } from 'react-icons/fi'
import jsPDF from 'jspdf'
import html2canvas from 'html2canvas'

/**
 * ELD Daily Log Sheet — drawn on HTML Canvas replicating a real paper log.
 *
 * Layout:
 *  - Header: Date, Driver, Carrier, Truck#, Total Miles
 *  - 24-hr grid with 4 duty-status rows
 *  - Hour totals on right
 */

const ROWS = [
  { key: 'off_duty',          label: '1. Off Duty',           short: 'OFF' },
  { key: 'sleeper_berth',     label: '2. Sleeper Berth',      short: 'SB'  },
  { key: 'driving',           label: '3. Driving',            short: 'D'   },
  { key: 'on_duty_not_driving', label: '4. On Duty (Not Driv.)', short: 'ON' },
]

const CANVAS_W = 900
const CANVAS_H = 340
const HEADER_H = 80
const GRID_TOP = HEADER_H + 10
const GRID_LEFT = 160
const GRID_RIGHT = CANVAS_W - 70
const GRID_W = GRID_RIGHT - GRID_LEFT
const ROW_H = 36
const GRID_H = ROW_H * 4

// status -> hex color
const STATUS_COLOR = {
  off_duty: '#1e3a5f',
  sleeper_berth: '#0d47a1',
  driving: '#155724',
  on_duty_not_driving: '#7b2d00',
}

const drawLogSheet = (canvas, { date, segments, totalMiles, driverName, carrier, truckNo }) => {
  const ctx = canvas.getContext('2d')
  const dpr = window.devicePixelRatio || 1
  canvas.width = CANVAS_W * dpr
  canvas.height = CANVAS_H * dpr
  canvas.style.width = `${CANVAS_W}px`
  canvas.style.height = `${CANVAS_H}px`
  ctx.scale(dpr, dpr)

  // Background
  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H)

  // ---- Header ----
  ctx.fillStyle = '#0a1628'
  ctx.fillRect(0, 0, CANVAS_W, HEADER_H)

  ctx.fillStyle = '#fff'
  ctx.font = 'bold 13px "DM Sans", sans-serif'
  ctx.fillText("DRIVER'S DAILY LOG", 12, 20)

  ctx.font = '11px "DM Sans", sans-serif'
  ctx.fillStyle = 'rgba(255,255,255,0.7)'
  ctx.fillText('24 Hours', 12, 34)

  // Date
  const d = new Date(date + 'T12:00:00')
  const dateStr = d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })
  ctx.fillStyle = '#3b82f6'
  ctx.font = 'bold 12px "Space Mono", monospace'
  ctx.fillText(dateStr, 12, 52)

  // Header fields
  const fields = [
    ['Driver:', driverName || 'Driver'],
    ['Carrier:', carrier || 'Carrier'],
    ['Truck #:', truckNo || 'TRK-001'],
    ['Miles:', `${totalMiles?.toFixed(0) || 0} mi`],
  ]
  fields.forEach(([lbl, val], i) => {
    const x = 260 + i * 155
    ctx.fillStyle = 'rgba(255,255,255,0.5)'
    ctx.font = '9px "DM Sans", sans-serif'
    ctx.fillText(lbl, x, 28)
    ctx.fillStyle = '#fff'
    ctx.font = 'bold 11px "DM Sans", sans-serif'
    ctx.fillText(val, x, 44)
  })

  // ELD badge
  ctx.fillStyle = '#2563eb'
  ctx.beginPath()
  ctx.roundRect(CANVAS_W - 90, 14, 78, 22, 4)
  ctx.fill()
  ctx.fillStyle = '#fff'
  ctx.font = 'bold 10px "DM Sans", sans-serif'
  ctx.fillText('ELD LOG', CANVAS_W - 82, 29)

  // ---- Hour ruler ----
  const RULER_Y = GRID_TOP - 20
  ctx.fillStyle = '#f0f4ff'
  ctx.fillRect(GRID_LEFT, RULER_Y, GRID_W, 20)
  ctx.fillStyle = '#0a1628'
  ctx.font = 'bold 8px "Space Mono", monospace'
  ctx.textAlign = 'center'
  for (let h = 0; h <= 24; h++) {
    const x = GRID_LEFT + (h / 24) * GRID_W
    // Tick
    ctx.strokeStyle = '#aab'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(x, RULER_Y + (h % 6 === 0 ? 0 : 10))
    ctx.lineTo(x, RULER_Y + 20)
    ctx.stroke()
    // Label every 2 hours
    if (h % 1 === 0) {
      let label
      if (h === 0 || h === 24) label = 'Mid'
      else if (h === 12) label = 'Noon'
      else label = h < 12 ? `${h}` : `${h}`
      ctx.fillStyle = h % 6 === 0 ? '#0a1628' : '#666'
      ctx.font = h % 6 === 0 ? 'bold 8px "Space Mono", monospace' : '7px "Space Mono", monospace'
      ctx.fillText(label, x, RULER_Y + 12)
    }
  }
  ctx.textAlign = 'left'

  // ---- Grid background ----
  // Alternating column shading
  for (let h = 0; h < 24; h++) {
    const x = GRID_LEFT + (h / 24) * GRID_W
    const w = GRID_W / 24
    ctx.fillStyle = h % 2 === 0 ? 'rgba(240,244,255,0.4)' : 'rgba(255,255,255,0.0)'
    ctx.fillRect(x, GRID_TOP, w, GRID_H)
  }

  // ---- Row labels ----
  ROWS.forEach(({ label }, i) => {
    const y = GRID_TOP + i * ROW_H
    ctx.fillStyle = i % 2 === 0 ? 'rgba(240,244,255,0.6)' : '#fff'
    ctx.fillRect(0, y, GRID_LEFT, ROW_H)

    // Row border
    ctx.strokeStyle = '#c8d0e0'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.lineTo(CANVAS_W, y)
    ctx.stroke()

    // Row number box
    ctx.fillStyle = '#0a1628'
    ctx.fillRect(0, y, 18, ROW_H)
    ctx.fillStyle = '#fff'
    ctx.font = 'bold 9px "Space Mono", monospace'
    ctx.textAlign = 'center'
    ctx.fillText(`${i + 1}`, 9, y + ROW_H / 2 + 4)
    ctx.textAlign = 'left'

    ctx.fillStyle = '#1a2540'
    ctx.font = '9px "DM Sans", sans-serif'
    ctx.fillText(label, 22, y + ROW_H / 2 + 4)
  })

  // Bottom border of grid
  ctx.strokeStyle = '#c8d0e0'
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(0, GRID_TOP + GRID_H)
  ctx.lineTo(CANVAS_W, GRID_TOP + GRID_H)
  ctx.stroke()

  // ---- Vertical hour lines ----
  for (let h = 0; h <= 24; h++) {
    const x = GRID_LEFT + (h / 24) * GRID_W
    ctx.strokeStyle = h % 6 === 0 ? '#8899bb' : '#d0d8ee'
    ctx.lineWidth = h % 6 === 0 ? 1.5 : 0.5
    ctx.beginPath()
    ctx.moveTo(x, GRID_TOP)
    ctx.lineTo(x, GRID_TOP + GRID_H)
    ctx.stroke()
  }

  // ---- Draw duty segments ----
  const rowTotals = { off_duty: 0, sleeper_berth: 0, driving: 0, on_duty_not_driving: 0 }

  const dayStart = new Date(date + 'T00:00:00Z').getTime()
  const dayEnd = dayStart + 24 * 3600 * 1000

  segments.forEach(seg => {
    const startMs = Math.max(new Date(seg.start_time + 'Z').getTime(), dayStart)
    const endMs = Math.min(new Date(seg.end_time + 'Z').getTime(), dayEnd)
    if (startMs >= endMs) return

    const rowIdx = ROWS.findIndex(r => r.key === seg.status)
    if (rowIdx === -1) return

    const startFrac = (startMs - dayStart) / (24 * 3600 * 1000)
    const endFrac = (endMs - dayStart) / (24 * 3600 * 1000)
    const x = GRID_LEFT + startFrac * GRID_W
    const w = Math.max(1, (endFrac - startFrac) * GRID_W)
    const y = GRID_TOP + rowIdx * ROW_H + 4

    // Filled bar
    ctx.fillStyle = STATUS_COLOR[seg.status] || '#334155'
    ctx.fillRect(x, y, w, ROW_H - 8)

    // Bold top & bottom lines (ELD style)
    ctx.strokeStyle = STATUS_COLOR[seg.status] || '#334155'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(x + w, y)
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(x, y + ROW_H - 8)
    ctx.lineTo(x + w, y + ROW_H - 8)
    ctx.stroke()

    // Vertical change markers
    ctx.strokeStyle = '#334'
    ctx.lineWidth = 1.5
    ctx.beginPath(); ctx.moveTo(x, GRID_TOP); ctx.lineTo(x, GRID_TOP + GRID_H); ctx.stroke()
    ctx.beginPath(); ctx.moveTo(x + w, GRID_TOP); ctx.lineTo(x + w, GRID_TOP + GRID_H); ctx.stroke()

    const durationHrs = (endMs - startMs) / 3600000
    rowTotals[seg.status] = (rowTotals[seg.status] || 0) + durationHrs
  })

  // ---- Totals column ----
  ctx.fillStyle = '#f0f4ff'
  ctx.fillRect(GRID_RIGHT, GRID_TOP, CANVAS_W - GRID_RIGHT, GRID_H)
  ctx.strokeStyle = '#c8d0e0'
  ctx.lineWidth = 1
  ctx.strokeRect(GRID_RIGHT, GRID_TOP, CANVAS_W - GRID_RIGHT, GRID_H)

  ctx.fillStyle = '#1a2540'
  ctx.font = 'bold 8px "Space Mono", monospace'
  ctx.textAlign = 'center'
  ctx.fillText('HRS', GRID_RIGHT + (CANVAS_W - GRID_RIGHT) / 2, GRID_TOP - 5)
  ctx.textAlign = 'left'

  ROWS.forEach(({ key }, i) => {
    const y = GRID_TOP + i * ROW_H
    const hrs = rowTotals[key] || 0
    ctx.fillStyle = '#0a1628'
    ctx.font = `bold 11px "Space Mono", monospace`
    ctx.textAlign = 'center'
    ctx.fillText(hrs.toFixed(1), GRID_RIGHT + (CANVAS_W - GRID_RIGHT) / 2, y + ROW_H / 2 + 5)
    ctx.textAlign = 'left'
  })

  // Verify 24-hr total
  const total = Object.values(rowTotals).reduce((a, b) => a + b, 0)
  ctx.fillStyle = '#0a1628'
  ctx.font = 'bold 9px "Space Mono", monospace'
  ctx.textAlign = 'center'
  ctx.fillText('= ' + total.toFixed(1), GRID_RIGHT + (CANVAS_W - GRID_RIGHT) / 2, GRID_TOP + GRID_H + 14)
  ctx.textAlign = 'left'

  // ---- Footer ----
  ctx.fillStyle = 'rgba(37,99,235,0.06)'
  ctx.fillRect(0, GRID_TOP + GRID_H + 22, CANVAS_W, CANVAS_H - (GRID_TOP + GRID_H + 22))
  ctx.fillStyle = '#888'
  ctx.font = '8px "DM Sans", sans-serif'
  ctx.fillText('HOS Rule: Property Carrier · 70hr/8-day cycle · 11hr drive / 14hr on-duty window · 10hr off-duty rest', 10, CANVAS_H - 8)
  ctx.textAlign = 'right'
  ctx.fillText('ELD Trip Planner · FMCSA Compliant', CANVAS_W - 10, CANVAS_H - 8)
  ctx.textAlign = 'left'
}

const LogSheet = ({ log, dayNumber, totalMiles }) => {
  const canvasRef = useRef(null)
  const wrapRef = useRef(null)

  useEffect(() => {
    if (!canvasRef.current || !log) return
    drawLogSheet(canvasRef.current, {
      date: log.date,
      segments: log.segments || [],
      totalMiles,
      driverName: 'Driver',
      carrier: 'Carrier',
      truckNo: 'TRK-001',
    })
  }, [log, totalMiles])

  const handleDownload = async () => {
    if (!wrapRef.current) return
    const canvas2 = await html2canvas(wrapRef.current, { scale: 2, backgroundColor: '#fff', useCORS: true })
    const imgData = canvas2.toDataURL('image/png')
    const pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' })
    const pdfW = pdf.internal.pageSize.getWidth()
    const pdfH = (canvas2.height / canvas2.width) * pdfW
    pdf.addImage(imgData, 'PNG', 0, 0, pdfW, pdfH)
    pdf.save(`ELD-Log-Day${dayNumber}-${log?.date || 'log'}.pdf`)
  }

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
        <div>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: '#4f46e5', fontWeight: 700 }}>
            Day {dayNumber}
          </span>
          {log?.date && (
            <span style={{ fontSize: '0.8rem', color: '#64748b', marginLeft: 8 }}>
              {new Date(log.date + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
            </span>
          )}
        </div>
        <button
          onClick={handleDownload}
          title="Download PDF"
          style={{
            background: 'linear-gradient(135deg, #10b981, #0891b2)',
            border: 'none',
            borderRadius: 10,
            padding: '9px 18px',
            color: '#fff',
            fontFamily: 'var(--font-body)',
            fontWeight: 700,
            fontSize: 13,
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            boxShadow: '0 4px 20px rgba(16,185,129,0.25)',
            transition: 'all 0.2s ease',
          }}
          onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 8px 28px rgba(16,185,129,0.4)' }}
          onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 20px rgba(16,185,129,0.25)' }}
        >
          <FiDownload size={14} /> Download PDF
        </button>
      </div>

      <div className="log-canvas-wrap" ref={wrapRef}>
        <canvas ref={canvasRef} />
      </div>

      {/* Legend */}
      <div style={{ display: 'flex', gap: '1rem', marginTop: '0.75rem', flexWrap: 'wrap' }}>
        {ROWS.map(({ key, label }) => (
          <div key={key} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <div style={{ width: 14, height: 10, background: STATUS_COLOR[key], borderRadius: 2 }} />
            <span style={{ fontSize: '0.72rem', color: '#64748b' }}>{label}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export default LogSheet
