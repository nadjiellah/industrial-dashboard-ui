import { Machine, Alert } from './types'

// Color mapping based on power usage intensity
export function getColorIntensity(
  powerUsage: number,
  baseline: number
): 'green' | 'yellow' | 'orange' | 'red' {
  const ratio = powerUsage / baseline

  if (ratio <= 1.1) return 'green'
  if (ratio <= 1.5) return 'yellow'
  if (ratio <= 2.0) return 'orange'
  return 'red'
}

// Get machine status based on health and power anomalies
export function getMachineStatus(
  health: number,
  powerUsage: number,
  baseline: number
): 'normal' | 'warning' | 'critical' {
  const ratio = powerUsage / baseline

  if (health < 30 || ratio > 2.5) return 'critical'
  if (health < 60 || ratio > 1.8) return 'warning'
  return 'normal'
}

// Get glow class based on status
export function getGlowClass(status: 'normal' | 'warning' | 'critical'): string {
  switch (status) {
    case 'critical':
      return 'glow-red'
    case 'warning':
      return 'glow-orange'
    default:
      return 'glow-green'
  }
}

// Format timestamp to readable time
export function formatTime(timestamp: number): string {
  const date = new Date(timestamp)
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
}

// Generate anomaly detection
export function detectAnomaly(
  powerUsage: number,
  baseline: number,
  threshold: number = 2.5
): boolean {
  return powerUsage / baseline > threshold
}

// Generate alert message based on power usage and health
export function generateAlertMessage(
  machineName: string,
  health: number,
  powerUsage: number,
  baseline: number
): string {
  const ratio = powerUsage / baseline

  if (health < 30) {
    return `${machineName}: Critical health degradation (${Math.round(health)}%)`
  }
  if (ratio > 2.5) {
    return `${machineName}: Extreme power surge (${Math.round(powerUsage)}kW)`
  }
  if (ratio > 1.8) {
    return `${machineName}: High power consumption (${Math.round(powerUsage)}kW)`
  }
  if (health < 60) {
    return `${machineName}: Health warning (${Math.round(health)}%)`
  }

  return `${machineName}: Anomaly detected`
}

// Get alert type based on severity
export function getAlertType(
  health: number,
  powerUsage: number,
  baseline: number
): 'critical' | 'warning' | 'info' {
  const ratio = powerUsage / baseline

  if (health < 30 || ratio > 2.5) return 'critical'
  if (health < 60 || ratio > 1.8) return 'warning'
  return 'info'
}

// Format power value with unit
export function formatPower(kw: number): string {
  return `${Math.round(kw).toLocaleString()}kW`
}

// Format health percentage
export function formatHealth(health: number): string {
  return `${Math.round(health)}%`
}

// Create initial machines
export function createInitialMachines(): Machine[] {
  const baselines = [120, 85, 150]
  return baselines.map((baseline, idx) => ({
    id: `machine-${idx + 1}`,
    name: `Machine ${idx + 1}`,
    powerUsage: baseline,
    health: 100,
    status: 'normal' as const,
    recentData: [baseline],
    baseline,
    inAnomaly: false,
  }))
}

// Create new alert
export function createAlert(
  machine: Machine,
  message: string,
  type: 'critical' | 'warning' | 'info'
): Alert {
  return {
    id: `alert-${Date.now()}-${Math.random()}`,
    timestamp: Date.now(),
    machine: machine.name,
    message,
    type,
  }
}

// Format percentage
export function formatPercentage(value: number): string {
  return `${Math.round(value)}%`
}
