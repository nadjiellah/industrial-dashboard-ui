'use client'

import type { SmaAlert, SmaSimulationControls } from '@/lib/sma-types'
import { AlertsList } from './alerts-list'

interface SmaAlertsPanelProps {
  alerts: SmaAlert[]
  controls: SmaSimulationControls
}

export function SmaAlertsPanel({ alerts, controls }: SmaAlertsPanelProps) {
  return (
    <div className="panel col-right">
      <div className="panel-header">
        <div className="panel-title">Flux d&apos;alertes</div>
        <div className="panel-meta">Triage SMA</div>
      </div>
      <AlertsList alerts={alerts} controls={controls} />
    </div>
  )
}
