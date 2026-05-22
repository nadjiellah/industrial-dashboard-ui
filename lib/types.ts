export interface Machine {
  id: string
  name: string
  powerUsage: number // kW
  health: number // 0-100 %
  status: 'normal' | 'warning' | 'critical'
  recentData: number[] // last 60 power readings for sparkline
  lastAnomaly?: number // timestamp
  baseline: number // baseline power usage
  inAnomaly: boolean
}

export interface Alert {
  id: string
  timestamp: number
  machine: string
  message: string
  type: 'critical' | 'warning' | 'info'
}

export interface HeatmapDataPoint {
  timestamp: number
  time: string
  Machine_1: number
  Machine_2: number
  Machine_3: number
}

export interface FactorySimulationState {
  machines: Machine[]
  alerts: Alert[]
  heatmapData: HeatmapDataPoint[]
  isRunning: boolean
  totalPowerUsage: number
  systemHealth: number
  lastUpdated: number
}

export interface FactorySimulationControls {
  start: () => void
  pause: () => void
  reset: () => void
  stressMode: () => void
  clearAlerts: () => void
}
