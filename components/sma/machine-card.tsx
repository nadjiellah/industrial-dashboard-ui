'use client'

import { riskColor, statusLabel } from '@/lib/sma-simulation'
import type { SmaMachine } from '@/lib/sma-types'
import { Sparkline } from './sparkline'

interface MachineCardProps {
  machine: SmaMachine
}

export function MachineCard({ machine: m }: MachineCardProps) {
  const risk = m.riskScore
  const rColor = riskColor(risk)
  const cardClass =
    m.status === 'critical'
      ? 'machine-card status-critical'
      : m.status === 'warning'
        ? 'machine-card status-warning'
        : 'machine-card'

  const badgeClass =
    m.status === 'critical'
      ? 'status-badge badge-crit'
      : m.status === 'warning'
        ? 'status-badge badge-warn'
        : 'status-badge badge-ok'

  const currentClass = m.current > 60 ? 'metric-val c-amber' : 'metric-val c-blue'
  const tempClass =
    m.temp > 80 ? 'metric-val c-red' : m.temp > 70 ? 'metric-val c-amber' : 'metric-val c-normal'
  const vibClass =
    m.vib > 2 ? 'metric-val c-red' : m.vib > 1.5 ? 'metric-val c-amber' : 'metric-val c-ok'

  return (
    <div className={cardClass}>
      <div className="machine-top">
        <div className="machine-id-block">
          <div className="machine-id">{m.id}</div>
          <div className="machine-type">{m.type}</div>
        </div>
        <div className={badgeClass}>
          <div className="dot" />
          {statusLabel(m.status)}
        </div>
      </div>
      <div className="machine-divider" />
      <div className="metrics-grid">
        <div className="metric">
          <div className="metric-label">Courant</div>
          <div className={currentClass}>{m.current.toFixed(1)} A</div>
        </div>
        <div className="metric">
          <div className="metric-label">Température</div>
          <div className={tempClass}>{m.temp.toFixed(1)} °C</div>
        </div>
        <div className="metric">
          <div className="metric-label">Vibration</div>
          <div className={vibClass}>{m.vib.toFixed(2)}</div>
        </div>
        <div className="metric">
          <div className="metric-label">Pression</div>
          <div className="metric-val c-normal">{m.pressure.toFixed(1)} bar</div>
        </div>
      </div>
      <div className="risk-row">
        <span className="risk-label-text">Risque IA</span>
        <span className="risk-value" style={{ color: rColor }}>
          {risk.toFixed(0)}%
        </span>
      </div>
      <div className="risk-track">
        <div
          className="risk-fill"
          style={{ width: `${risk}%`, background: rColor }}
        />
      </div>
      <Sparkline data={m.history.current.slice(-20)} status={m.status} />
    </div>
  )
}
