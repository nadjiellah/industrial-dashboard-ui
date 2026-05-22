'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import {
  Machine,
  Alert,
  HeatmapDataPoint,
  FactorySimulationState,
  FactorySimulationControls,
} from '@/lib/types'
import {
  getMachineStatus,
  detectAnomaly,
  generateAlertMessage,
  getAlertType,
  createAlert,
  createInitialMachines,
  formatTime,
} from '@/lib/factory-utils'

const HEATMAP_MAX_POINTS = 120
const UPDATE_INTERVAL = 1000 // 1 second
const ANOMALY_CHANCE = 0.05 // 5% base anomaly chance
const STRESS_MODE_ANOMALY_CHANCE = 0.2 // 20% during stress mode

export function useFactorySimulation() {
  const [state, setState] = useState<FactorySimulationState>({
    machines: createInitialMachines(),
    alerts: [],
    heatmapData: [],
    isRunning: false,
    totalPowerUsage: 0,
    systemHealth: 100,
    lastUpdated: Date.now(),
  })

  const intervalRef = useRef<NodeJS.Timeout | null>(null)
  const stressModeRef = useRef(false)

  // Calculate total power and system health
  const updateSystemMetrics = useCallback((machines: Machine[]) => {
    const totalPower = machines.reduce((sum, m) => sum + m.powerUsage, 0)
    const avgHealth = machines.reduce((sum, m) => sum + m.health, 0) / machines.length

    return { totalPower, avgHealth }
  }, [])

  // Simulate machine data
  const simulateStep = useCallback(() => {
    setState((prevState) => {
      const updatedMachines = prevState.machines.map((machine) => {
        let newPower = machine.powerUsage

        // Check for anomaly
        const anomalyChance = stressModeRef.current
          ? STRESS_MODE_ANOMALY_CHANCE
          : ANOMALY_CHANCE

        const isNewAnomaly = !machine.inAnomaly && Math.random() < anomalyChance
        let newInAnomaly = machine.inAnomaly

        if (isNewAnomaly) {
          // Generate spike: 1.5x to 3x baseline
          const spikeMultiplier = 1.5 + Math.random() * 1.5
          newPower = machine.baseline * spikeMultiplier
          newInAnomaly = true
        } else if (machine.inAnomaly) {
          // Check if anomaly should end (3-8 second duration, ~5-8 steps)
          if (Math.random() < 0.15) {
            newPower = machine.baseline * (0.95 + Math.random() * 0.1)
            newInAnomaly = false
          } else {
            // Continue anomaly with slight variation
            newPower = machine.powerUsage * (0.95 + Math.random() * 0.1)
          }
        } else {
          // Normal operation: ±10% variation
          const variation = 0.9 + Math.random() * 0.2
          newPower = machine.baseline * variation
        }

        // Update health
        let newHealth = machine.health
        if (isNewAnomaly) {
          newHealth = Math.max(0, machine.health - (10 + Math.random() * 15)) // Lose 10-25% health on anomaly
        } else if (!machine.inAnomaly && newHealth < 100) {
          newHealth = Math.min(100, machine.health + 0.5) // Slow recovery when idle
        }

        // Keep recent data for sparkline
        const recentData = [...machine.recentData, newPower]
        if (recentData.length > 60) {
          recentData.shift()
        }

        const status = getMachineStatus(newHealth, newPower, machine.baseline)

        return {
          ...machine,
          powerUsage: newPower,
          health: newHealth,
          status,
          recentData,
          lastAnomaly: isNewAnomaly ? Date.now() : machine.lastAnomaly,
          inAnomaly: newInAnomaly,
        }
      })

      // Update metrics
      const { totalPower, avgHealth } = updateSystemMetrics(updatedMachines)

      // Generate alerts for new anomalies or critical conditions
      const newAlerts: Alert[] = []
      updatedMachines.forEach((machine, idx) => {
        const oldMachine = prevState.machines[idx]

        // Alert on new anomaly
        if (!oldMachine.inAnomaly && machine.inAnomaly) {
          const message = generateAlertMessage(
            machine.name,
            machine.health,
            machine.powerUsage,
            machine.baseline
          )
          const type = getAlertType(machine.health, machine.powerUsage, machine.baseline)
          newAlerts.push(createAlert(machine, message, type))
        }

        // Alert on critical health
        if (oldMachine.health > 30 && machine.health <= 30) {
          const message = `${machine.name}: CRITICAL - Health at ${Math.round(machine.health)}%`
          newAlerts.push(createAlert(machine, message, 'critical'))
        }

        // Alert on crossing warning threshold
        if (
          oldMachine.status !== 'warning' &&
          oldMachine.status !== 'critical' &&
          machine.status === 'warning'
        ) {
          const message = generateAlertMessage(
            machine.name,
            machine.health,
            machine.powerUsage,
            machine.baseline
          )
          newAlerts.push(createAlert(machine, message, 'warning'))
        }
      })

      // Add new alerts and remove old ones (auto-dismiss after 10s)
      const currentTime = Date.now()
      const alerts = [
        ...newAlerts,
        ...prevState.alerts.filter((alert) => currentTime - alert.timestamp < 10000),
      ]

      // Update heatmap data
      const newHeatmapPoint: HeatmapDataPoint = {
        timestamp: Date.now(),
        time: formatTime(Date.now()),
        Machine_1: updatedMachines[0].powerUsage,
        Machine_2: updatedMachines[1].powerUsage,
        Machine_3: updatedMachines[2].powerUsage,
      }

      const heatmapData = [...prevState.heatmapData, newHeatmapPoint]
      if (heatmapData.length > HEATMAP_MAX_POINTS) {
        heatmapData.shift()
      }

      return {
        machines: updatedMachines,
        alerts,
        heatmapData,
        isRunning: prevState.isRunning,
        totalPowerUsage: totalPower,
        systemHealth: avgHealth,
        lastUpdated: Date.now(),
      }
    })
  }, [updateSystemMetrics])

  // Start simulation
  const start = useCallback(() => {
    if (intervalRef.current) return

    setState((prev) => ({ ...prev, isRunning: true }))
    intervalRef.current = setInterval(simulateStep, UPDATE_INTERVAL)
  }, [simulateStep])

  // Pause simulation
  const pause = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
    setState((prev) => ({ ...prev, isRunning: false }))
  }, [])

  // Reset simulation
  const reset = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
    stressModeRef.current = false
    setState({
      machines: createInitialMachines(),
      alerts: [],
      heatmapData: [],
      isRunning: false,
      totalPowerUsage: 0,
      systemHealth: 100,
      lastUpdated: Date.now(),
    })
  }, [])

  // Toggle stress mode
  const stressMode = useCallback(() => {
    stressModeRef.current = !stressModeRef.current
  }, [])

  // Clear alerts
  const clearAlerts = useCallback(() => {
    setState((prev) => ({ ...prev, alerts: [] }))
  }, [])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [])

  const controls: FactorySimulationControls = {
    start,
    pause,
    reset,
    stressMode,
    clearAlerts,
  }

  return { state, controls, isStressMode: stressModeRef.current }
}
