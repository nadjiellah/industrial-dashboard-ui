'use client'

import { debitKw, formatUptime } from '@/lib/sma-simulation'
import type { CoordLogLine, SmaMachine, SmaSimulationState } from '@/lib/sma-types'

interface SmaCoordinatorPanelProps {
  state: SmaSimulationState
}

const NODE_POSITIONS: Record<string, { left: number; top: number; label: string }> = {
  'CNC-01': { left: 20, top: 8, label: 'CNC-01' },
  'ROBOT-01': { left: 208, top: 8, label: 'ROB-01' },
  'CONVEY-01': { left: 114, top: 130, label: 'CONV-01' },
}

const CENTER = { x: 140, y: 90 }
const MACHINE_POS = {
  'CNC-01': { x: 42, y: 28 },
  'ROBOT-01': { x: 228, y: 28 },
  'CONVEY-01': { x: 136, y: 152 },
}

function NetworkConnections({ machines }: { machines: Record<string, SmaMachine> }) {
  return (
    <svg className="sma-svg" aria-hidden>
      {Object.entries(MACHINE_POS).map(([id, pos]) => {
        const m = machines[id]
        const color =
          m.status === 'critical'
            ? '#ef4444'
            : m.status === 'warning'
              ? '#f59e0b'
              : '#22c55e'
        const op = m.status !== 'ok' ? 0.7 : 0.25
        return (
          <g key={id}>
            <line
              x1={CENTER.x}
              y1={CENTER.y}
              x2={pos.x}
              y2={pos.y}
              stroke={color}
              strokeWidth={4}
              opacity={0.06}
            />
            <line
              x1={CENTER.x}
              y1={CENTER.y}
              x2={pos.x}
              y2={pos.y}
              stroke={color}
              strokeWidth={1}
              opacity={op}
              className="conn-line"
            />
          </g>
        )
      })}
    </svg>
  )
}

export function SmaCoordinatorPanel({ state }: SmaCoordinatorPanelProps) {
  const reports = Object.entries(state.machines)
    .filter(([, m]) => m.riskScore > 30)
    .map(([id, m]) => ({ id, riskScore: m.riskScore, priorityScore: m.riskScore * m.criticality }))
    .sort((a, b) => b.priorityScore - a.priorityScore)

  const maxP = reports[0]
  const maxPriorityColor = maxP
    ? maxP.riskScore >= 70
      ? 'var(--ind-red)'
      : 'var(--ind-amber)'
    : 'var(--ind-green)'

  return (
    <div>
      <div className="section-label">Agent coordinateur SMA</div>
      <div className="panel">
        <div className="panel-header">
          <div className="panel-title">Réseau multi-agents — Coordinateur</div>
          <div className="panel-meta">Uptime : {formatUptime(state.startTime)}</div>
        </div>
        <div className="coordinator-grid">
          <div className="stat-list">
            <div className="stat-row">
              <span className="stat-key">Messages échangés</span>
              <span className="stat-val">{state.msgCount}</span>
            </div>
            <div className="stat-row">
              <span className="stat-key">Cycles de triage</span>
              <span className="stat-val">{state.triageCount}</span>
            </div>
            <div className="stat-row">
              <span className="stat-key">Priorité max</span>
              <span className="stat-val" style={{ color: maxPriorityColor }}>
                {maxP ? maxP.id : '—'}
              </span>
            </div>
            <div className="stat-row">
              <span className="stat-key">Débit géré</span>
              <span className="stat-val">{debitKw(state.machines).toFixed(1)} kW</span>
            </div>
            <div className="stat-row">
              <span className="stat-key">Tick système</span>
              <span className="stat-val" style={{ color: 'var(--ind-text-tertiary)' }}>
                {state.tick}
              </span>
            </div>
          </div>

          <div className="network-box">
            <div className="network-label">Topologie réseau SMA</div>
            <div className="sma-network">
              <NetworkConnections machines={state.machines} />
              <div className="sma-node node-center" style={{ left: 114, top: 64 }}>
                <div className="node-ring">
                  COORD
                  <br />
                  AGENT
                </div>
                <div className="node-text">Coordinateur</div>
              </div>
              {Object.entries(NODE_POSITIONS).map(([id, pos]) => {
                const m = state.machines[id]
                const nodeClass =
                  m.status === 'critical'
                    ? 'sma-node node-machine crit'
                    : m.status === 'warning'
                      ? 'sma-node node-machine warn'
                      : 'sma-node node-machine'
                return (
                  <div
                    key={id}
                    className={nodeClass}
                    style={{ left: pos.left, top: pos.top }}
                  >
                    <div className="node-ring">{pos.label}</div>
                    <div className="node-text">{id}</div>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="log-panel">
            <div className="log-header">Journal coordinateur</div>
            <div className="log-body">
              {state.logs.map((line) => (
                <LogLine key={line.id} line={line} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function LogLine({ line }: { line: CoordLogLine }) {
  return (
    <div className={`log-line ${line.type}`}>
      <span className="log-ts">{line.time}</span>
      <span className="log-txt">{line.text}</span>
    </div>
  )
}
