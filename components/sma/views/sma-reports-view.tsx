'use client'

import {
  MACHINE_IDS,
  avgCurrent,
  debitKw,
  formatUptime,
  maxRisk,
  statusLabel,
} from '@/lib/sma-simulation'
import type { SmaSimulationState } from '@/lib/sma-types'

interface SmaReportsViewProps {
  state: SmaSimulationState
}

export function SmaReportsView({ state }: SmaReportsViewProps) {
  const globalRisk = maxRisk(state.machines)
  const reportDate = new Date().toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

  return (
    <>
      <div className="section-label">Rapports opérationnels</div>

      <div className="panel reports-meta-panel">
        <div className="panel-header">
          <div className="panel-title">Synthèse de production</div>
          <div className="panel-meta">Généré · {reportDate}</div>
        </div>
        <div className="reports-meta-grid">
          <div className="reports-meta-item">
            <span className="reports-meta-key">Uptime système</span>
            <span className="reports-meta-val">{formatUptime(state.startTime)}</span>
          </div>
          <div className="reports-meta-item">
            <span className="reports-meta-key">Risque global IA</span>
            <span className="reports-meta-val">{globalRisk.toFixed(0)}%</span>
          </div>
          <div className="reports-meta-item">
            <span className="reports-meta-key">Courant moyen flotte</span>
            <span className="reports-meta-val">{avgCurrent(state.machines).toFixed(1)} A</span>
          </div>
          <div className="reports-meta-item">
            <span className="reports-meta-key">Débit géré</span>
            <span className="reports-meta-val">{debitKw(state.machines).toFixed(1)} kW</span>
          </div>
          <div className="reports-meta-item">
            <span className="reports-meta-key">Messages coordinateur</span>
            <span className="reports-meta-val">{state.msgCount}</span>
          </div>
          <div className="reports-meta-item">
            <span className="reports-meta-key">Alertes totales</span>
            <span className="reports-meta-val">{state.alertCount}</span>
          </div>
        </div>
      </div>

      <div className="panel">
        <div className="panel-header">
          <div className="panel-title">État des machines — Rapport MOD.01</div>
          <div className="panel-meta">RF Prédicteur · Fenêtre 30 pas</div>
        </div>
        <div className="reports-table-wrap">
          <table className="reports-table">
            <thead>
              <tr>
                <th>Machine</th>
                <th>Type</th>
                <th>Statut</th>
                <th>Courant</th>
                <th>Temp.</th>
                <th>Vibration</th>
                <th>Pression</th>
                <th>Risque IA</th>
                <th>Criticité</th>
              </tr>
            </thead>
            <tbody>
              {MACHINE_IDS.map((id) => {
                const m = state.machines[id]
                const statusClass =
                  m.status === 'critical'
                    ? 'reports-status-crit'
                    : m.status === 'warning'
                      ? 'reports-status-warn'
                      : 'reports-status-ok'
                return (
                  <tr key={id}>
                    <td className="reports-mono">{id}</td>
                    <td>{m.type}</td>
                    <td className={statusClass}>{statusLabel(m.status)}</td>
                    <td className="reports-mono">{m.current.toFixed(1)} A</td>
                    <td className="reports-mono">{m.temp.toFixed(1)} °C</td>
                    <td className="reports-mono">{m.vib.toFixed(2)}</td>
                    <td className="reports-mono">{m.pressure.toFixed(1)} bar</td>
                    <td className="reports-mono">{m.riskScore.toFixed(0)}%</td>
                    <td className="reports-mono">×{m.criticality}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="panel">
        <div className="panel-header">
          <div className="panel-title">Journal coordinateur — Extrait</div>
          <div className="panel-meta">{state.logs.length} lignes</div>
        </div>
        <div className="log-body reports-log-body">
          {state.logs.length === 0 ? (
            <span className="reports-empty-log">Aucune entrée journal</span>
          ) : (
            state.logs.map((line) => (
              <div key={line.id} className={`log-line ${line.type}`}>
                <span className="log-ts">{line.time}</span>
                <span className="log-txt">{line.text}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </>
  )
}
