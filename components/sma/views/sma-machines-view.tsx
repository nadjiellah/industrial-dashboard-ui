'use client'

import { MACHINE_IDS } from '@/lib/sma-simulation'
import type { SmaSimulationState } from '@/lib/sma-types'
import { MachineCard } from '../machine-card'
import { SmaChartsPanel } from '../sma-charts-panel'
import { SmaCoordinatorPanel } from '../sma-coordinator-panel'

interface SmaMachinesViewProps {
  state: SmaSimulationState
}

export function SmaMachinesView({ state }: SmaMachinesViewProps) {
  const okCount = Object.values(state.machines).filter((m) => m.status === 'ok').length
  const warnCount = Object.values(state.machines).filter((m) => m.status === 'warning').length
  const critCount = Object.values(state.machines).filter((m) => m.status === 'critical').length

  return (
    <>
      <div className="machines-summary-row">
        <div className="summary-chip ok">
          <span className="summary-count">{okCount}</span>
          <span className="summary-label">Nominal</span>
        </div>
        <div className="summary-chip warn">
          <span className="summary-count">{warnCount}</span>
          <span className="summary-label">Alerte</span>
        </div>
        <div className="summary-chip crit">
          <span className="summary-count">{critCount}</span>
          <span className="summary-label">Critique</span>
        </div>
      </div>

      <div className="panel machines-page-panel">
        <div className="panel-header">
          <div className="panel-title">Parc machines — Détail agents</div>
          <div className="panel-meta">MOD.01 · {MACHINE_IDS.length} agents · Tick {state.tick}</div>
        </div>
        <div className="machines-grid machines-grid-full">
          {MACHINE_IDS.map((id) => (
            <MachineCard key={id} machine={state.machines[id]} />
          ))}
        </div>
      </div>

      <SmaChartsPanel state={state} className="panel panel-full" />
      <SmaCoordinatorPanel state={state} />
    </>
  )
}
