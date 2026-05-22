'use client'

import { MACHINE_IDS } from '@/lib/sma-simulation'
import type { SmaSimulationState } from '@/lib/sma-types'
import { MachineCard } from './machine-card'

interface SmaMachinesPanelProps {
  state: SmaSimulationState
}

export function SmaMachinesPanel({ state }: SmaMachinesPanelProps) {
  return (
    <div className="panel col-span-2">
      <div className="panel-header">
        <div className="panel-title">Agents machines — Cartographie électrique</div>
        <div className="panel-meta">MOD.01 · 3 agents actifs</div>
      </div>
      <div className="machines-grid">
        {MACHINE_IDS.map((id) => (
          <MachineCard key={id} machine={state.machines[id]} />
        ))}
      </div>
    </div>
  )
}
