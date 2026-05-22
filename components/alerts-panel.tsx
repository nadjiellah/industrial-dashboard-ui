'use client'

import { Alert } from '@/lib/types'
import { formatTime } from '@/lib/factory-utils'
import { useState, useEffect } from 'react'

interface AlertsPanelProps {
  alerts: Alert[]
  onClear?: () => void
}

interface AnimatingAlert extends Alert {
  isExiting?: boolean
}

export function AlertsPanel({ alerts, onClear }: AlertsPanelProps) {
  const [animatingAlerts, setAnimatingAlerts] = useState<AnimatingAlert[]>([])

  useEffect(() => {
    setAnimatingAlerts(alerts.map((alert) => ({ ...alert, isExiting: false })))
  }, [alerts])

  const handleDismiss = (id: string) => {
    setAnimatingAlerts((prev) =>
      prev.map((alert) =>
        alert.id === id ? { ...alert, isExiting: true } : alert
      )
    )
    setTimeout(() => {
      setAnimatingAlerts((prev) => prev.filter((alert) => alert.id !== id))
    }, 300)
  }

  const getAlertStyles = (type: 'critical' | 'warning' | 'info') => {
    switch (type) {
      case 'critical':
        return {
          bg: 'bg-red-950/30 border-red-500/50',
          icon: 'text-red-400',
          text: 'text-red-100',
          dot: 'bg-red-400',
        }
      case 'warning':
        return {
          bg: 'bg-yellow-950/30 border-yellow-500/50',
          icon: 'text-yellow-400',
          text: 'text-yellow-100',
          dot: 'bg-yellow-400',
        }
      default:
        return {
          bg: 'bg-blue-950/30 border-blue-500/50',
          icon: 'text-blue-400',
          text: 'text-blue-100',
          dot: 'bg-blue-400',
        }
    }
  }

  return (
    <div className="glassmorphic rounded-lg border border-blue-500/20 p-4 md:p-6">
      {/* Header */}
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-cyan-400 md:text-xl">
            System Alerts
          </h2>
          <p className="text-xs text-slate-400">Real-time system notifications</p>
        </div>
        {alerts.length > 0 && onClear && (
          <button
            onClick={onClear}
            className="rounded px-3 py-1 text-xs font-semibold text-slate-400 hover:bg-slate-700/50 hover:text-slate-200 transition-colors"
          >
            Clear All
          </button>
        )}
      </div>

      {/* Alerts List */}
      <div className="space-y-2 max-h-96 overflow-y-auto">
        {animatingAlerts.length > 0 ? (
          animatingAlerts.map((alert) => {
            const styles = getAlertStyles(alert.type)

            return (
              <div
                key={alert.id}
                className={`${styles.bg} border rounded-lg p-3 flex items-start gap-3 transition-all duration-300 ${
                  alert.isExiting ? 'opacity-0 translate-x-2' : 'opacity-100 translate-x-0 slide-in-alert'
                }`}
              >
                {/* Status Dot */}
                <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${styles.dot} ${alert.type === 'critical' ? 'animate-pulse' : ''}`} />

                {/* Alert Content */}
                <div className="flex-1 min-w-0">
                  <div className={`text-xs font-bold uppercase tracking-wider ${styles.icon} mb-1`}>
                    {alert.type}
                  </div>
                  <p className={`text-sm break-words ${styles.text}`}>
                    {alert.message}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    {formatTime(alert.timestamp)}
                  </p>
                </div>

                {/* Dismiss Button */}
                <button
                  onClick={() => handleDismiss(alert.id)}
                  className="flex-shrink-0 text-slate-500 hover:text-slate-300 transition-colors"
                  aria-label="Dismiss alert"
                >
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>
            )
          })
        ) : (
          <div className="flex h-24 items-center justify-center rounded-lg border border-slate-700/30 bg-slate-900/20">
            <p className="text-sm text-slate-400">
              All systems operational - no alerts
            </p>
          </div>
        )}
      </div>

      {/* Alert Count */}
      <div className="mt-4 border-t border-slate-700/50 pt-3 flex items-center justify-between text-xs text-slate-400">
        <span>Active Alerts: {alerts.length}</span>
        {alerts.length > 5 && (
          <span className="text-red-400">Multiple issues detected</span>
        )}
      </div>
    </div>
  )
}
