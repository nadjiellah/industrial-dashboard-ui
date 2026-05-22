'use client'

import { Machine } from '@/lib/types'
import { getColorIntensity, getGlowClass, formatPower, formatHealth } from '@/lib/factory-utils'

interface KPICardsProps {
  machines: Machine[]
}

export function KPICards({ machines }: KPICardsProps) {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
      {machines.map((machine) => {
        const colorIntensity = getColorIntensity(machine.powerUsage, machine.baseline)
        const glowClass = getGlowClass(machine.status)

        // Map color intensity to Tailwind colors
        const bgGradient =
          colorIntensity === 'green'
            ? 'from-emerald-950/20 to-emerald-900/20 border-emerald-500/30'
            : colorIntensity === 'yellow'
              ? 'from-yellow-950/20 to-yellow-900/20 border-yellow-500/30'
              : colorIntensity === 'orange'
                ? 'from-orange-950/20 to-orange-900/20 border-orange-500/30'
                : 'from-red-950/20 to-red-900/20 border-red-500/30'

        const powerColor =
          colorIntensity === 'green'
            ? 'text-emerald-400'
            : colorIntensity === 'yellow'
              ? 'text-yellow-400'
              : colorIntensity === 'orange'
                ? 'text-orange-400'
                : 'text-red-400'

        const healthColor = machine.health > 70 ? 'text-green-400' : machine.health > 40 ? 'text-yellow-400' : 'text-red-400'

        return (
          <div
            key={machine.id}
            className={`glassmorphic relative border bg-gradient-to-br ${bgGradient} p-4 ${glowClass} transition-all duration-300 md:p-6 ${machine.status === 'critical' ? 'pulse-glow' : ''}`}
          >
            {/* Header */}
            <div className="mb-4 flex items-start justify-between">
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300 md:text-base">
                  {machine.name}
                </h3>
                <p className="text-xs text-slate-500">Power Consumption</p>
              </div>
              <div
                className={`rounded-full px-2 py-1 text-xs font-semibold uppercase ${
                  machine.status === 'normal'
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : machine.status === 'warning'
                      ? 'bg-yellow-500/20 text-yellow-300'
                      : 'bg-red-500/20 text-red-300'
                }`}
              >
                {machine.status}
              </div>
            </div>

            {/* Power Value */}
            <div className="mb-4">
              <div className={`text-2xl font-bold ${powerColor} transition-all md:text-3xl`}>
                {formatPower(machine.powerUsage)}
              </div>
              <div className="text-xs text-slate-500">
                Baseline: {formatPower(machine.baseline)}
              </div>
            </div>

            {/* Health Bar */}
            <div className="mb-4">
              <div className="mb-2 flex justify-between">
                <span className="text-xs font-semibold text-slate-400">Health</span>
                <span className={`text-xs font-bold ${healthColor}`}>{formatHealth(machine.health)}</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-slate-700/50">
                <div
                  className={`h-full transition-all duration-500 ${
                    machine.health > 70
                      ? 'bg-emerald-500'
                      : machine.health > 40
                        ? 'bg-yellow-500'
                        : 'bg-red-500'
                  }`}
                  style={{ width: `${machine.health}%` }}
                />
              </div>
            </div>

            {/* Power Ratio */}
            <div className="text-xs text-slate-400">
              <span>Load: {Math.round((machine.powerUsage / machine.baseline) * 100)}% of baseline</span>
            </div>
          </div>
        )
      })}
    </div>
  )
}
