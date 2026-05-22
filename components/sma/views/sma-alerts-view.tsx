'use client'

import type { SmaSimulationControls, SmaSimulationState } from '@/lib/sma-types'
import { AlertsList } from '../alerts-list'

interface SmaAlertsViewProps {
  state: SmaSimulationState
  controls: SmaSimulationControls
}

export function SmaAlertsView({ state, controls }: SmaAlertsViewProps) {
  const p1 = state.alerts.filter((a) => a.priority === 'P1' && !a.acked).length
  const p2 = state.alerts.filter((a) => a.priority === 'P2' && !a.acked).length
  const p3 = state.alerts.filter((a) => a.priority === 'P3' && !a.acked).length
  const acked = state.alerts.filter((a) => a.acked).length
  const pending = state.alerts.length - acked

  return (
    <>
      <div className="section-label">Centre d&apos;alertes SMA</div>
      <div className="alerts-stats-row">
        <div className="alerts-stat-card">
          <span className="alerts-stat-value" style={{ color: 'var(--ind-red)' }}>
            {p1}
          </span>
          <span className="alerts-stat-label">P1 · Critique</span>
        </div>
        <div className="alerts-stat-card">
          <span className="alerts-stat-value" style={{ color: 'var(--ind-amber)' }}>
            {p2}
          </span>
          <span className="alerts-stat-label">P2 · Avertissement</span>
        </div>
        <div className="alerts-stat-card">
          <span className="alerts-stat-value" style={{ color: 'var(--ind-blue)' }}>
            {p3}
          </span>
          <span className="alerts-stat-label">P3 · Info</span>
        </div>
        <div className="alerts-stat-card">
          <span className="alerts-stat-value">{pending}</span>
          <span className="alerts-stat-label">En attente</span>
        </div>
        <div className="alerts-stat-card">
          <span className="alerts-stat-value" style={{ color: 'var(--ind-green)' }}>
            {acked}
          </span>
          <span className="alerts-stat-label">Acquittées</span>
        </div>
        <div className="alerts-stat-card">
          <span className="alerts-stat-value">{state.triageCount}</span>
          <span className="alerts-stat-label">Cycles triage</span>
        </div>
      </div>

      <div className="panel alerts-page-panel">
        <div className="panel-header">
          <div className="panel-title">Flux d&apos;alertes — Historique complet</div>
          <div className="panel-meta">
            {state.alerts.length} entrée{state.alerts.length !== 1 ? 's' : ''} · Triage SMA
          </div>
        </div>
        <AlertsList
          alerts={state.alerts}
          controls={controls}
          className="alerts-list alerts-list-full"
        />
      </div>
    </>
  )
}
