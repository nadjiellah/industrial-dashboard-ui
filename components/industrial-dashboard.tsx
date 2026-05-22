'use client'

import { useEffect } from 'react'
import { useFactorySimulation } from '@/hooks/use-factory-simulation'
import { Header } from './header'
import { KPICards } from './kpi-cards'
import { HeatmapTimeline } from './heatmap-timeline'
import { MachineStatusPanel } from './machine-status-panel'
import { AlertsPanel } from './alerts-panel'
import { Controls } from './controls'

export function IndustrialDashboard() {
  const { state, controls, isStressMode } = useFactorySimulation()

  // Auto-start simulation on component mount
  useEffect(() => {
    controls.start()
  }, [controls])

  return (
    <div className="grid-pattern min-h-screen bg-background">
      {/* Header */}
      <Header state={state} />

      {/* Main Content */}
      <main className="p-4 md:p-6 lg:p-8">
        <div className="mx-auto space-y-6 max-w-7xl">
          {/* KPI Cards */}
          <section>
            <KPICards machines={state.machines} />
          </section>

          {/* Charts and Monitoring Section */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* Heatmap Timeline - Takes 2/3 of the space on desktop */}
            <div className="lg:col-span-2">
              <HeatmapTimeline data={state.heatmapData} />
            </div>

            {/* Controls - Takes 1/3 on desktop */}
            <div>
              <Controls
                controls={controls}
                isRunning={state.isRunning}
                isStressMode={isStressMode}
              />
            </div>
          </div>

          {/* Machine Status and Alerts Section */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* Machine Status - Takes 2/3 on desktop */}
            <div className="lg:col-span-2">
              <MachineStatusPanel machines={state.machines} />
            </div>

            {/* Alerts - Takes 1/3 on desktop */}
            <div>
              <AlertsPanel alerts={state.alerts} onClear={controls.clearAlerts} />
            </div>
          </div>

          {/* Footer with Info */}
          <footer className="border-t border-slate-700/30 pt-6 text-center text-xs text-slate-500">
            <p>Industrial Energy Monitoring System v1.0</p>
            <p className="mt-2">
              Monitor real-time power consumption and machine health across all facilities
            </p>
          </footer>
        </div>
      </main>
    </div>
  )
}
