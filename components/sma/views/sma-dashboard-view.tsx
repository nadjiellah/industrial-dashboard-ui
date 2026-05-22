'use client'

import type { SmaSimulationControls, SmaSimulationState } from '@/lib/sma-types'
import { SmaAlertsPanel } from '../sma-alerts-panel'
import { SmaChartsPanel } from '../sma-charts-panel'
import { SmaCoordinatorPanel } from '../sma-coordinator-panel'
import { SmaKpiRow } from '../sma-kpi-row'
import { SmaMachinesPanel } from '../sma-machines-panel'

interface SmaDashboardViewProps {
  state: SmaSimulationState
  controls: SmaSimulationControls
}

export function SmaDashboardView({ state, controls }: SmaDashboardViewProps) {
  return (
    <>
      <SmaKpiRow state={state} />
      <div className="main-grid">
        <SmaMachinesPanel state={state} />
        <SmaAlertsPanel alerts={state.alerts} controls={controls} />
        <SmaChartsPanel state={state} />
      </div>
      <SmaCoordinatorPanel state={state} />
    </>
  )
}
