'use client'

import { formatPower, formatHealth } from '@/lib/factory-utils'
import { FactorySimulationState } from '@/lib/types'

interface HeaderProps {
  state: FactorySimulationState
}

export function Header({ state }: HeaderProps) {
  const systemHealthClass =
    state.systemHealth > 70
      ? 'text-green-400'
      : state.systemHealth > 40
        ? 'text-yellow-400'
        : 'text-red-400'

  return (
    <header className="glassmorphic border-b border-blue-500/20 px-6 py-4 md:py-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        {/* Title and Status */}
        <div className="flex items-center gap-3">
          <div className="relative flex h-3 w-3 items-center justify-center">
            <div className={`h-3 w-3 rounded-full bg-green-400 ${state.isRunning ? 'heartbeat' : ''}`} />
            {state.isRunning && (
              <div className="absolute h-3 w-3 rounded-full bg-green-400/50 animate-ping" />
            )}
          </div>
          <div>
            <h1 className="text-lg font-bold text-cyan-400 md:text-2xl">
              Industrial Energy Monitor
            </h1>
            <p className="text-xs text-slate-400 md:text-sm">
              Real-time Power Management System
            </p>
          </div>
        </div>

        {/* Metrics */}
        <div className="flex gap-4 md:gap-8">
          {/* Total Power */}
          <div className="flex flex-col gap-1">
            <span className="text-xs font-semibold uppercase tracking-widest text-slate-400">
              Total Power
            </span>
            <span className="text-xl font-bold text-cyan-300 md:text-2xl">
              {formatPower(state.totalPowerUsage)}
            </span>
          </div>

          {/* System Health */}
          <div className="flex flex-col gap-1">
            <span className="text-xs font-semibold uppercase tracking-widest text-slate-400">
              System Health
            </span>
            <span className={`text-xl font-bold md:text-2xl ${systemHealthClass}`}>
              {formatHealth(state.systemHealth)}
            </span>
          </div>

          {/* Alert Count */}
          <div className="flex flex-col gap-1">
            <span className="text-xs font-semibold uppercase tracking-widest text-slate-400">
              Alerts
            </span>
            <span
              className={`text-xl font-bold md:text-2xl ${
                state.alerts.length > 0 ? 'text-red-400' : 'text-green-400'
              }`}
            >
              {state.alerts.length}
            </span>
          </div>
        </div>
      </div>
    </header>
  )
}
