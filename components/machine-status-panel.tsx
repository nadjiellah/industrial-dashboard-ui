'use client'

import { Machine } from '@/lib/types'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { getColorIntensity, getGlowClass } from '@/lib/factory-utils'

interface MachineStatusPanelProps {
  machines: Machine[]
}

export function MachineStatusPanel({ machines }: MachineStatusPanelProps) {
  return (
    <div className="glassmorphic rounded-lg border border-blue-500/20 p-4 md:p-6">
      {/* Title */}
      <div className="mb-6">
        <h2 className="text-lg font-bold text-cyan-400 md:text-xl">
          Machine Status
        </h2>
        <p className="text-xs text-slate-400">Individual machine health and power history</p>
      </div>

      {/* Grid of machine status cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {machines.map((machine) => {
          const colorIntensity = getColorIntensity(machine.powerUsage, machine.baseline)
          const glowClass = getGlowClass(machine.status)

          const chartColor =
            colorIntensity === 'green'
              ? '#10b981'
              : colorIntensity === 'yellow'
                ? '#f59e0b'
                : colorIntensity === 'orange'
                  ? '#f97316'
                  : '#ef4444'

          // Prepare sparkline data
          const sparklineData = machine.recentData.map((value, idx) => ({
            idx,
            value,
          }))

          return (
            <div
              key={machine.id}
              className={`glassmorphic rounded border border-slate-700/50 p-4 transition-all ${glowClass} ${machine.status === 'critical' ? 'pulse-glow' : ''}`}
            >
              {/* Machine Name and Status */}
              <div className="mb-3 flex items-center justify-between">
                <h3 className="font-semibold text-slate-200">{machine.name}</h3>
                <div
                  className={`rounded px-2 py-1 text-xs font-bold uppercase ${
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

              {/* Power and Health Info */}
              <div className="mb-4 grid grid-cols-2 gap-3">
                <div className="text-xs">
                  <p className="text-slate-500">Power</p>
                  <p className="font-bold text-cyan-300">
                    {Math.round(machine.powerUsage)}kW
                  </p>
                </div>
                <div className="text-xs">
                  <p className="text-slate-500">Health</p>
                  <p
                    className={`font-bold ${
                      machine.health > 70
                        ? 'text-green-400'
                        : machine.health > 40
                          ? 'text-yellow-400'
                          : 'text-red-400'
                    }`}
                  >
                    {Math.round(machine.health)}%
                  </p>
                </div>
              </div>

              {/* Sparkline Chart */}
              <div className="mb-3 h-12 w-full">
                {sparklineData.length > 1 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={sparklineData} margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
                      <defs>
                        <linearGradient id={`gradient-${machine.id}`} x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor={chartColor} stopOpacity={0.8} />
                          <stop offset="95%" stopColor={chartColor} stopOpacity={0.1} />
                        </linearGradient>
                      </defs>
                      <Area
                        type="monotone"
                        dataKey="value"
                        stroke={chartColor}
                        fill={`url(#gradient-${machine.id})`}
                        isAnimationActive={true}
                        animationDuration={500}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex h-full items-center justify-center text-xs text-slate-500">
                    No data
                  </div>
                )}
              </div>

              {/* Health Bar */}
              <div>
                <div className="mb-1 text-xs text-slate-400">Overall Health</div>
                <div className="h-1 overflow-hidden rounded-full bg-slate-700/50">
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
            </div>
          )
        })}
      </div>
    </div>
  )
}
