'use client'

import { useState } from 'react'
import { useSmaSimulation } from '@/hooks/use-sma-simulation'
import type { AppTab } from '@/lib/sma-types'
import { InjectModal } from './sma/inject-modal'
import { SmaFooter } from './sma/sma-footer'
import { SmaHeader } from './sma/sma-header'
import { SmaAlertsView } from './sma/views/sma-alerts-view'
import { SmaDashboardView } from './sma/views/sma-dashboard-view'
import { SmaMachinesView } from './sma/views/sma-machines-view'
import { SmaReportsView } from './sma/views/sma-reports-view'

export function IndustrialDashboard() {
  const { state, controls } = useSmaSimulation()
  const [activeTab, setActiveTab] = useState<AppTab>('dashboard')

  return (
    <div className="industria-app">
      <SmaHeader
        alertCount={state.alertCount}
        controls={controls}
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />

      <div className="page-body" role="tabpanel">
        {activeTab === 'dashboard' && (
          <SmaDashboardView state={state} controls={controls} />
        )}
        {activeTab === 'machines' && <SmaMachinesView state={state} />}
        {activeTab === 'alerts' && (
          <SmaAlertsView state={state} controls={controls} />
        )}
        {activeTab === 'reports' && <SmaReportsView state={state} />}
      </div>

      <SmaFooter tick={state.tick} />
      <InjectModal state={state} controls={controls} />
    </div>
  )
}
