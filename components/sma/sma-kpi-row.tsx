'use client'

import { avgCurrent, maxRisk } from '@/lib/sma-simulation'
import type { SmaSimulationState } from '@/lib/sma-types'

interface SmaKpiRowProps {
  state: SmaSimulationState
}

export function SmaKpiRow({ state }: SmaKpiRowProps) {
  const globalRisk = maxRisk(state.machines)
  const globalRiskColor =
    globalRisk >= 70
      ? 'var(--ind-red)'
      : globalRisk >= 40
        ? 'var(--ind-amber)'
        : 'var(--ind-green)'
  const alertColor =
    state.alertCount > 0 ? 'var(--ind-red)' : 'var(--ind-amber)'

  return (
    <div>
      <div className="section-label">Vue d&apos;ensemble</div>
      <div className="kpi-row">
        <div className="kpi-card">
          <div className="kpi-card-header">
            <span className="kpi-label">Machines surveillées</span>
            <div className="kpi-icon blue">🤖</div>
          </div>
          <div className="kpi-value" style={{ color: 'var(--ind-blue)' }}>
            3
          </div>
          <div className="kpi-meta">Agents virtuels actifs</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-card-header">
            <span className="kpi-label">Score de risque global</span>
            <div className="kpi-icon green">📉</div>
          </div>
          <div className="kpi-value" style={{ color: globalRiskColor }}>
            {globalRisk.toFixed(0)}%
          </div>
          <div className="kpi-meta">RF Prédicteur</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-card-header">
            <span className="kpi-label">Alertes actives</span>
            <div className="kpi-icon amber">🔔</div>
          </div>
          <div className="kpi-value" style={{ color: alertColor }}>
            {state.alertCount}
          </div>
          <div className="kpi-meta">Triage SMA</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-card-header">
            <span className="kpi-label">Courant moyen</span>
            <div className="kpi-icon blue">⚡</div>
          </div>
          <div className="kpi-value" style={{ color: 'var(--ind-text-primary)' }}>
            {avgCurrent(state.machines).toFixed(1)}
          </div>
          <div className="kpi-meta">Ampères · flotte</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-card-header">
            <span className="kpi-label">Fenêtre glissante</span>
            <div className="kpi-icon green">📊</div>
          </div>
          <div className="kpi-value" style={{ color: 'var(--ind-text-primary)' }}>
            30
          </div>
          <div className="kpi-meta">Pas de temps</div>
        </div>
      </div>
    </div>
  )
}
