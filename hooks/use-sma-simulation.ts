'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import {
  ANOMALY_CONFIGS,
  BASE,
  MACHINE_IDS,
  WINDOW,
  createInitialState,
  noise,
  rfPredict,
} from '@/lib/sma-simulation'
import type {
  CoordLogLine,
  InjectType,
  SmaAlert,
  SmaMachine,
  SmaSimulationControls,
  SmaSimulationState,
} from '@/lib/sma-types'

function formatTimeFr(): string {
  return new Date().toLocaleTimeString('fr-FR')
}

export function useSmaSimulation() {
  const [state, setState] = useState<SmaSimulationState>(createInitialState)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const logIdRef = useRef(0)
  const alertIdRef = useRef(0)

  const addLog = useCallback((text: string, type: CoordLogLine['type'] = 'ok') => {
    const line: CoordLogLine = {
      id: `log-${++logIdRef.current}`,
      time: formatTimeFr(),
      text,
      type,
    }
    setState((prev) => ({
      ...prev,
      logs: [line, ...prev.logs].slice(0, 40),
      msgCount: prev.msgCount + 1,
    }))
  }, [])

  const pushAlert = useCallback(
    (machineId: string, level: SmaAlert['level'], message: string, priority: SmaAlert['priority']) => {
      const alert: SmaAlert = {
        id: `alert-${++alertIdRef.current}`,
        machineId,
        level,
        message,
        priority,
        time: formatTimeFr(),
        acked: false,
      }
      setState((prev) => ({
        ...prev,
        alerts: [alert, ...prev.alerts].slice(0, 20),
        alertCount: prev.alertCount + 1,
      }))
    },
    []
  )

  const coordinatorTriage = useCallback(
    (machines: Record<string, SmaMachine>) => {
      const reports: { id: string; riskScore: number; priorityScore: number }[] = []
      for (const [id, m] of Object.entries(machines)) {
        if (m.riskScore > 30) {
          reports.push({
            id,
            riskScore: m.riskScore,
            priorityScore: m.riskScore * m.criticality,
          })
        }
      }
      reports.sort((a, b) => b.priorityScore - a.priorityScore)

      const updated = { ...machines }
      const newLogs: { text: string; type: CoordLogLine['type'] }[] = []
      const newAlerts: {
        machineId: string
        level: SmaAlert['level']
        message: string
        priority: SmaAlert['priority']
      }[] = []

      for (const rep of reports) {
        const m = { ...updated[rep.id] }
        if (m.riskScore >= 70 && m.status !== 'critical') {
          m.status = 'critical'
          newAlerts.push({
            machineId: rep.id,
            level: 'critical',
            message: `Risque critique détecté — Score IA : ${rep.riskScore.toFixed(0)}%`,
            priority: 'P1',
          })
          newLogs.push({
            text: `[CRIT] ${rep.id} — Escalade critique (${rep.riskScore.toFixed(0)}%)`,
            type: 'crit',
          })
        } else if (m.riskScore >= 40 && m.status === 'ok') {
          m.status = 'warning'
          newAlerts.push({
            machineId: rep.id,
            level: 'warning',
            message: `Dérive détectée — Score IA : ${rep.riskScore.toFixed(0)}%`,
            priority: 'P2',
          })
          newLogs.push({
            text: `[WARN] ${rep.id} — Dérive signalée (${rep.riskScore.toFixed(0)}%)`,
            type: 'warn',
          })
        }
        if (m.riskScore < 25 && m.status !== 'ok' && !m.anomaly) {
          m.status = 'ok'
          newLogs.push({ text: `[OK]   ${rep.id} — Retour à la normale`, type: 'ok' })
        }
        updated[rep.id] = m
      }

      return { machines: updated, reports, newLogs, newAlerts }
    },
    []
  )

  const simulationTick = useCallback(() => {
    setState((prev) => {
      const tick = prev.tick + 1
      const ids = MACHINE_IDS
      const machines = { ...prev.machines }
      let newLogs: { text: string; type: CoordLogLine['type'] }[] = []

      for (const id of ids) {
        const m = { ...machines[id], history: { ...machines[id].history } }

        if (m.anomaly) {
          m.current = noise(m.anomaly.current, 3)
          m.temp = noise(m.anomaly.temp, 2)
          m.vib = noise(m.anomaly.vib, 0.2)
          m.pressure = noise(m.anomaly.pressure, 0.3)
          const ttl = m.anomaly.ttl - 1
          if (ttl <= 0) {
            m.anomaly = null
            newLogs.push({
              text: `[SYS]  ${id} — Anomalie terminée, retour nominal`,
              type: 'ok',
            })
            setTimeout(() => {
              setState((s) => {
                const mm = { ...s.machines[id] }
                if (!mm.anomaly) {
                  mm.status = 'ok'
                  mm.riskScore = noise(5, 3)
                }
                return {
                  ...s,
                  machines: { ...s.machines, [id]: mm },
                }
              })
            }, 3000)
          } else {
            m.anomaly = { ...m.anomaly, ttl }
          }
        } else {
          const w = Math.sin(tick * 0.05 + ids.indexOf(id)) * 3
          m.current = noise(BASE.current[id] + w, 1.5)
          m.temp = noise(BASE.temp[id] + w * 0.5, 1)
          m.vib = noise(0.5 + Math.abs(w) * 0.05, 0.1)
          m.pressure = noise(4.5, 0.2)
        }

        m.history.current = [...m.history.current, m.current]
        if (m.history.current.length > 60) m.history.current.shift()
        m.riskScore = rfPredict({ ...machines, [id]: m }, id)
        m.history.risk = [...m.history.risk, m.riskScore]
        if (m.history.risk.length > 60) m.history.risk.shift()

        machines[id] = m
      }

      let triageCount = prev.triageCount
      let msgCount = prev.msgCount
      let alerts = [...prev.alerts]
      let alertCount = prev.alertCount
      if (tick % 3 === 0) {
        const triage = coordinatorTriage(machines)
        Object.assign(machines, triage.machines)
        triageCount++
        msgCount += 3

        triage.newAlerts.forEach((a) => {
          alerts = [
            {
              id: `alert-${++alertIdRef.current}`,
              machineId: a.machineId,
              level: a.level,
              message: a.message,
              priority: a.priority,
              time: formatTimeFr(),
              acked: false,
            },
            ...alerts,
          ].slice(0, 20)
          alertCount++
        })

        triage.newLogs.forEach((l) => {
          newLogs.push(l)
        })
      }

      if (tick % 15 === 0 && tick > 0) {
        const active = Object.values(machines).filter((m) => m.status !== 'ok').length
        newLogs.push({
          text: `[SYS]  Cycle #${triageCount} — ${active} anomalie(s) active(s)`,
          type: 'info',
        })
      }

      const logLines: CoordLogLine[] = newLogs.map((l) => ({
        id: `log-${++logIdRef.current}`,
        time: formatTimeFr(),
        text: l.text,
        type: l.type,
      }))

      return {
        ...prev,
        tick,
        machines,
        triageCount,
        msgCount: msgCount + newLogs.length,
        alerts,
        alertCount,
        logs: [...logLines, ...prev.logs].slice(0, 40),
      }
    })
  }, [coordinatorTriage])

  useEffect(() => {
    const bootLogs = [
      { text: '[SYS]  Agent coordinateur démarré', type: 'info' as const },
      { text: '[SYS]  3 agents machines initialisés', type: 'ok' as const },
      { text: '[SYS]  RFPredictor chargé (30 features)', type: 'ok' as const },
      { text: '[SSE]  Stream temps réel actif', type: 'info' as const },
    ]
    bootLogs.forEach((l) => addLog(l.text, l.type))
    const interval = setInterval(simulationTick, 800)
    return () => clearInterval(interval)
  }, [addLog, simulationTick])

  const openModal = useCallback(() => setIsModalOpen(true), [])
  const closeModal = useCallback(() => {
    setIsModalOpen(false)
    setState((prev) => ({ ...prev, selectedInject: null }))
  }, [])

  const selectInject = useCallback((type: InjectType) => {
    setState((prev) => ({ ...prev, selectedInject: type }))
  }, [])

  const confirmInject = useCallback(() => {
    setState((prev) => {
      if (!prev.selectedInject) return prev
      const cfg = ANOMALY_CONFIGS[prev.selectedInject]
      const machines = { ...prev.machines }
      machines[cfg.machine] = {
        ...machines[cfg.machine],
        anomaly: { ...cfg },
      }
      addLog(
        `[INJ]  ${cfg.machine} — Anomalie injectée (boost IA : ${cfg.riskBoost}%)`,
        'crit'
      )
      return { ...prev, machines, selectedInject: null }
    })
    setIsModalOpen(false)
  }, [addLog])

  const ackAlert = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      alerts: prev.alerts.map((a) => (a.id === id ? { ...a, acked: true } : a)),
    }))
  }, [])

  const controls: SmaSimulationControls = {
    openModal,
    closeModal,
    selectInject,
    confirmInject,
    ackAlert,
    isModalOpen,
  }

  return { state, controls }
}
