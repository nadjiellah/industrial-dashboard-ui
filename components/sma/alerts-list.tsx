'use client'

import type { SmaAlert, SmaSimulationControls } from '@/lib/sma-types'

const levelColor: Record<SmaAlert['level'], string> = {
  critical: 'var(--ind-red)',
  warning: 'var(--ind-amber)',
  info: 'var(--ind-blue)',
}

interface AlertsListProps {
  alerts: SmaAlert[]
  controls: SmaSimulationControls
  className?: string
  emptyClassName?: string
}

export function AlertsList({
  alerts,
  controls,
  className = 'alerts-list',
  emptyClassName,
}: AlertsListProps) {
  if (alerts.length === 0) {
    return (
      <div className={emptyClassName ?? className}>
        <div className="alert-empty">
          <div className="alert-empty-icon">✓</div>
          <div className="alert-empty-text">
            Aucune alerte active
            <br />
            Surveillance en cours
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className={className}>
      {alerts.map((alert) => (
        <div
          key={alert.id}
          className={`alert-item level-${alert.level}${alert.acked ? ' acked' : ''}`}
        >
          <div className="alert-top">
            <span
              className="alert-machine"
              style={{ color: levelColor[alert.level] }}
            >
              {alert.machineId}
            </span>
            <span className="alert-time">{alert.time}</span>
          </div>
          <div className="alert-msg">{alert.message}</div>
          <div className="alert-footer">
            <span className={`priority-chip chip-${alert.priority.toLowerCase()}`}>
              {alert.priority}
            </span>
            <button
              type="button"
              className="ack-btn"
              disabled={alert.acked}
              onClick={() => controls.ackAlert(alert.id)}
            >
              {alert.acked ? 'Acquitté' : 'Acquitter'}
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}
