import type {
  InjectType,
  MachineStatus,
  SmaAlert,
  SmaAnomaly,
  SmaMachine,
  SmaSimulationState,
} from './sma-types'

export const WINDOW = 30

export const MACHINE_IDS = ['CNC-01', 'ROBOT-01', 'CONVEY-01'] as const

export const ANOMALY_CONFIGS: Record<
  InjectType,
  SmaAnomaly & { machine: string }
> = {
  cnc_surge: {
    current: 78,
    temp: 82,
    vib: 2.5,
    pressure: 6.8,
    riskBoost: 87,
    ttl: 20,
    machine: 'CNC-01',
  },
  cnc_temp: {
    current: 51,
    temp: 91,
    vib: 1.8,
    pressure: 5.8,
    riskBoost: 63,
    ttl: 18,
    machine: 'CNC-01',
  },
  robot_bearing: {
    current: 35,
    temp: 77,
    vib: 3.2,
    pressure: 5.0,
    riskBoost: 91,
    ttl: 22,
    machine: 'ROBOT-01',
  },
  convey_slip: {
    current: 22,
    temp: 58,
    vib: 1.5,
    pressure: 3.2,
    riskBoost: 48,
    ttl: 15,
    machine: 'CONVEY-01',
  },
}

export const BASE = {
  current: { 'CNC-01': 42, 'ROBOT-01': 28, 'CONVEY-01': 15 },
  temp: { 'CNC-01': 62, 'ROBOT-01': 55, 'CONVEY-01': 48 },
}

export const noise = (base: number, amplitude = 1) =>
  base + (Math.random() - 0.5) * 2 * amplitude

export function createInitialMachines(): Record<string, SmaMachine> {
  return {
    'CNC-01': {
      id: 'CNC-01',
      type: "Centre d'usinage CNC",
      criticality: 1.5,
      current: 42,
      temp: 62,
      vib: 0.8,
      pressure: 5.2,
      riskScore: 5,
      status: 'ok',
      history: { current: [], risk: [] },
      anomaly: null,
    },
    'ROBOT-01': {
      id: 'ROBOT-01',
      type: 'Bras robotisé 6 axes',
      criticality: 1.2,
      current: 28,
      temp: 55,
      vib: 0.5,
      pressure: 4.8,
      riskScore: 8,
      status: 'ok',
      history: { current: [], risk: [] },
      anomaly: null,
    },
    'CONVEY-01': {
      id: 'CONVEY-01',
      type: 'Convoyeur industriel',
      criticality: 0.8,
      current: 15,
      temp: 48,
      vib: 0.3,
      pressure: 3.5,
      riskScore: 3,
      status: 'ok',
      history: { current: [], risk: [] },
      anomaly: null,
    },
  }
}

export function createInitialState(): SmaSimulationState {
  return {
    tick: 0,
    msgCount: 0,
    triageCount: 0,
    alertCount: 0,
    startTime: Date.now(),
    machines: createInitialMachines(),
    alerts: [],
    logs: [],
    selectedInject: null,
  }
}

export function rfPredict(machines: Record<string, SmaMachine>, id: string): number {
  const m = machines[id]
  if (m.anomaly) return Math.min(100, m.anomaly.riskBoost + noise(0, 4))
  const h = m.history.current.slice(-WINDOW)
  if (h.length < 2) return noise(5, 3)
  const mean = h.reduce((a, b) => a + b, 0) / h.length
  const std = Math.sqrt(h.reduce((a, b) => a + (b - mean) ** 2, 0) / h.length)
  const trend = (h[h.length - 1] - h[0]) / h.length
  let r = 0
  r += Math.max(0, (mean - 35) / 40) * 25
  r += Math.max(0, std / Math.max(mean, 1)) * 30
  r += Math.max(0, (m.temp - 60) / 30) * 20
  r += Math.max(0, (m.vib - 1.0) / 2) * 15
  r += Math.max(0, trend) * 10
  return Math.min(100, Math.max(0, r + noise(0, 3)))
}

export function riskColor(risk: number): string {
  if (risk >= 70) return '#ef4444'
  if (risk >= 40) return '#f59e0b'
  return '#22c55e'
}

export function statusLabel(status: MachineStatus): string {
  if (status === 'critical') return 'Critique'
  if (status === 'warning') return 'Alerte'
  return 'Nominal'
}

export function formatUptime(startTime: number): string {
  const sec = Math.floor((Date.now() - startTime) / 1000)
  const h = Math.floor(sec / 3600)
  const mn = Math.floor((sec % 3600) / 60)
  const s = sec % 60
  const fmt = (n: number) => String(n).padStart(2, '0')
  return `${fmt(h)}:${fmt(mn)}:${fmt(s)}`
}

export function avgCurrent(machines: Record<string, SmaMachine>): number {
  const currs = Object.values(machines).map((m) => m.current)
  return currs.reduce((a, b) => a + b, 0) / currs.length
}

export function maxRisk(machines: Record<string, SmaMachine>): number {
  return Math.max(...Object.values(machines).map((m) => m.riskScore))
}

export function debitKw(machines: Record<string, SmaMachine>): number {
  return Object.values(machines).reduce((s, m) => s + m.current * 0.38, 0)
}

export function chartData(
  machines: Record<string, SmaMachine>,
  field: 'current' | 'risk'
): { index: number; [key: string]: number }[] {
  const ids = MACHINE_IDS
  const maxLen = Math.max(
    ...ids.map((id) => machines[id].history[field].length),
    0
  )
  const len = Math.min(maxLen, WINDOW)
  const points: { index: number; [key: string]: number }[] = []

  for (let i = 0; i < len; i++) {
    const point: { index: number; [key: string]: number } = { index: i }
    ids.forEach((id) => {
      const hist = machines[id].history[field]
      const start = Math.max(0, hist.length - len)
      point[id] = hist[start + i] ?? 0
    })
    points.push(point)
  }

  if (points.length === 0) {
    return Array.from({ length: WINDOW }, (_, index) => {
      const point: { index: number; [key: string]: number } = { index }
      ids.forEach((id) => {
        point[id] = field === 'current' ? BASE.current[id] : 0
      })
      return point
    })
  }

  return points
}

export const CHART_COLORS: Record<string, string> = {
  'CNC-01': '#3b82f6',
  'ROBOT-01': '#22c55e',
  'CONVEY-01': '#f59e0b',
}
