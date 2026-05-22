'use client'

import { useEffect, useState } from 'react'
import { APP_TABS, type AppTab, type SmaSimulationControls } from '@/lib/sma-types'

interface SmaHeaderProps {
  alertCount: number
  controls: SmaSimulationControls
  activeTab: AppTab
  onTabChange: (tab: AppTab) => void
}

export function SmaHeader({
  alertCount,
  controls,
  activeTab,
  onTabChange,
}: SmaHeaderProps) {
  const [clock, setClock] = useState('--:--:--')
  const [clockDate, setClockDate] = useState('---')

  useEffect(() => {
    const update = () => {
      const now = new Date()
      setClock(now.toLocaleTimeString('fr-FR'))
      setClockDate(
        now
          .toLocaleDateString('fr-FR', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
          })
          .toUpperCase()
      )
    }
    update()
    const id = setInterval(update, 1000)
    return () => clearInterval(id)
  }, [])

  return (
    <header className="industria-header">
      <button
        type="button"
        className="logo logo-btn"
        onClick={() => onTabChange('dashboard')}
        aria-label="Retour au tableau de bord"
      >
        <div className="logo-mark">
          <svg viewBox="0 0 18 18" fill="none" width={18} height={18}>
            <rect x="1" y="1" width="7" height="7" rx="1" fill="white" opacity="0.9" />
            <rect x="10" y="1" width="7" height="7" rx="1" fill="white" opacity="0.5" />
            <rect x="1" y="10" width="7" height="7" rx="1" fill="white" opacity="0.5" />
            <rect x="10" y="10" width="7" height="7" rx="1" fill="white" opacity="0.25" />
          </svg>
        </div>
        <div className="logo-name">
          Industria<span>·SMA</span>
        </div>
      </button>

      <nav className="header-nav" role="tablist" aria-label="Navigation principale">
        {APP_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            className={`nav-tab${activeTab === tab.id ? ' active' : ''}`}
            onClick={() => onTabChange(tab.id)}
          >
            {tab.label}
            {tab.id === 'alerts' && alertCount > 0 && (
              <span className="nav-tab-badge">{alertCount}</span>
            )}
          </button>
        ))}
      </nav>

      <div className="header-right">
        <div className="status-pill">
          <div className="status-dot live" />
          Opérationnel
        </div>
        <div className="header-divider" />
        <div className="clock-block">
          <div className="clock-time">{clock}</div>
          <div className="clock-date">{clockDate}</div>
        </div>
        <div className="header-divider" />
        <button type="button" className="btn-primary" onClick={controls.openModal}>
          <svg width="13" height="13" viewBox="0 0 16 16" fill="currentColor" aria-hidden>
            <path d="M8 1a.5.5 0 0 1 .5.5v5h5a.5.5 0 0 1 0 1h-5v5a.5.5 0 0 1-1 0v-5h-5a.5.5 0 0 1 0-1h5v-5A.5.5 0 0 1 8 1z" />
          </svg>
          Injecter anomalie
          <div className="btn-badge">{alertCount}</div>
        </button>
      </div>
    </header>
  )
}
