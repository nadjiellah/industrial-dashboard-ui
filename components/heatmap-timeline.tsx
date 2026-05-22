'use client'

import { HeatmapDataPoint } from '@/lib/types'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'

interface HeatmapTimelineProps {
  data: HeatmapDataPoint[]
}

export function HeatmapTimeline({ data }: HeatmapTimelineProps) {
  // Prepare data for display - show last 40 points for better readability
  const displayData = data.slice(-40)

  const CustomTooltip = (props: any) => {
    const { active, payload } = props
    if (active && payload && payload.length) {
      const data = payload[0].payload
      return (
        <div className="glassmorphic rounded border border-slate-500/30 p-3">
          <p className="text-xs text-slate-300">{data.time}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} style={{ color: entry.color }} className="text-sm font-semibold">
              {entry.name}: {Math.round(entry.value)}kW
            </p>
          ))}
        </div>
      )
    }
    return null
  }

  return (
    <div className="glassmorphic flex flex-col gap-4 rounded-lg border border-blue-500/20 p-4 md:p-6">
      {/* Title */}
      <div>
        <h2 className="text-lg font-bold text-cyan-400 md:text-xl">
          Power Consumption Timeline
        </h2>
        <p className="text-xs text-slate-400">Real-time power usage over last 40 seconds</p>
      </div>

      {/* Chart */}
      <div className="chart-container w-full overflow-x-auto">
        {displayData.length > 0 ? (
          <ResponsiveContainer width="100%" height={300} minWidth={400}>
            <BarChart
              data={displayData}
              margin={{ top: 20, right: 30, left: 0, bottom: 20 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(100, 116, 139, 0.2)" />
              <XAxis
                dataKey="time"
                tick={{ fontSize: 12, fill: '#94a3b8' }}
                interval={Math.floor(displayData.length / 6) || 0}
              />
              <YAxis
                tick={{ fontSize: 12, fill: '#94a3b8' }}
                label={{ value: 'Power (kW)', angle: -90, position: 'insideLeft' }}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend
                wrapperStyle={{ paddingTop: '20px' }}
                iconType="square"
              />
              <Bar dataKey="Machine_1" fill="#10b981" name="Machine 1" radius={[2, 2, 0, 0]} />
              <Bar dataKey="Machine_2" fill="#f59e0b" name="Machine 2" radius={[2, 2, 0, 0]} />
              <Bar dataKey="Machine_3" fill="#f97316" name="Machine 3" radius={[2, 2, 0, 0]} />
              <Bar dataKey="Machine_4" fill="#06b6d4" name="Machine 4" radius={[2, 2, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex h-[300px] items-center justify-center text-slate-400">
            <p>Waiting for data... Start the simulation to see real-time updates</p>
          </div>
        )}
      </div>

      {/* Data info */}
      <div className="flex items-center justify-between border-t border-slate-700/50 pt-4 text-xs text-slate-400">
        <span>Data points: {displayData.length}</span>
        {displayData.length > 0 && (
          <span>Last update: {displayData[displayData.length - 1].time}</span>
        )}
      </div>
    </div>
  )
}
