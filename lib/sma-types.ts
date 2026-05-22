export type MachineStatus = 'ok' | 'warning' | 'critical'

export interface SmaAnomaly {
  current: number
  temp: number
  vib: number
  pressure: number
  riskBoost: number
  ttl: number
  machine: string
}

export interface SmaMachine {
  id: string
  type: string
  criticality: number
  current: number
  temp: number
  vib: number
  pressure: number
  riskScore: number
  status: MachineStatus
  history: { current: number[]; risk: number[] }
  anomaly: SmaAnomaly | null
}

export interface SmaAlert {
  id: string
  machineId: string
  level: 'critical' | 'warning' | 'info'
  message: string
  priority: 'P1' | 'P2' | 'P3'
  time: string
  acked: boolean
}

export interface CoordLogLine {
  id: string
  time: string
  text: string
  type: 'ok' | 'warn' | 'crit' | 'info'
}

export type InjectType = 'cnc_surge' | 'cnc_temp' | 'robot_bearing' | 'convey_slip'

export type AppTab = 'dashboard' | 'machines' | 'alerts' | 'reports'

export const APP_TABS: { id: AppTab; label: string }[] = [
  { id: 'dashboard', label: 'Tableau de bord' },
  { id: 'machines', label: 'Machines' },
  { id: 'alerts', label: 'Alertes' },
  { id: 'reports', label: 'Rapports' },
]

export interface SmaSimulationState {
  tick: number
  msgCount: number
  triageCount: number
  alertCount: number
  startTime: number
  machines: Record<string, SmaMachine>
  alerts: SmaAlert[]
  logs: CoordLogLine[]
  selectedInject: InjectType | null
}

export interface SmaSimulationControls {
  openModal: () => void
  closeModal: () => void
  selectInject: (type: InjectType) => void
  confirmInject: () => void
  ackAlert: (id: string) => void
  isModalOpen: boolean
}
