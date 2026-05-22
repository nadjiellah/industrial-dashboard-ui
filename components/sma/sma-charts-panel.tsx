'use client'

import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { CHART_COLORS, MACHINE_IDS, chartData } from '@/lib/sma-simulation'
import type { SmaSimulationState } from '@/lib/sma-types'

interface SmaChartsPanelProps {
  state: SmaSimulationState
  className?: string
}

const tooltipStyle = {
  backgroundColor: '#1c2333',
  border: '1px solid #232d3f',
  borderRadius: 4,
  fontSize: 11,
  fontFamily: 'var(--font-mono)',
}

export function SmaChartsPanel({ state, className = 'panel col-span-2' }: SmaChartsPanelProps) {
  const currentData = chartData(state.machines, 'current')
  const riskData = chartData(state.machines, 'risk')

  return (
    <div className={className}>
      <div className="panel-header">
        <div className="panel-title">Historique temps réel</div>
        <div className="panel-meta">Fenêtre 30 pas · MOD.04</div>
      </div>
      <div className="charts-row">
        <ChartBox title="Courant (A) — Toutes machines" data={currentData} unit="A" />
        <ChartBox
          title="Score risque IA (%) — RF Prédicteur"
          data={riskData}
          unit="%"
          domain={[0, 100]}
        />
      </div>
    </div>
  )
}

function ChartBox({
  title,
  data,
  unit,
  domain,
}: {
  title: string
  data: { index: number; [key: string]: number }[]
  unit: string
  domain?: [number, number]
}) {
  return (
    <div className="chart-box">
      <div className="chart-box-title">
        <span>{title}</span>
        <span className="live-chip">LIVE</span>
      </div>
      <div className="chart-canvas-wrap">
        <ResponsiveContainer width="100%" height={130}>
          <LineChart data={data} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid stroke="rgba(255,255,255,0.03)" vertical={false} />
            <XAxis dataKey="index" hide />
            <YAxis
              domain={domain ?? ['auto', 'auto']}
              tick={{ fill: '#4a5e78', fontSize: 9, fontFamily: 'var(--font-mono)' }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => `${v}${unit}`}
            />
            <Tooltip
              contentStyle={tooltipStyle}
              labelFormatter={() => ''}
              formatter={(value: number, name: string) => [
                ` ${name}: ${value.toFixed(1)}${unit}`,
                '',
              ]}
            />
            <Legend
              wrapperStyle={{ fontSize: 9, color: '#4a5e78', fontFamily: 'var(--font-mono)' }}
              iconSize={8}
            />
            {MACHINE_IDS.map((id) => (
              <Line
                key={id}
                type="monotone"
                dataKey={id}
                name={id}
                stroke={CHART_COLORS[id]}
                fill={CHART_COLORS[id] + '14'}
                strokeWidth={1.5}
                dot={false}
                isAnimationActive={false}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
