'use client'

import type { InjectType, SmaSimulationControls, SmaSimulationState } from '@/lib/sma-types'

const OPTIONS: {
  type: InjectType
  machine: string
  desc: React.ReactNode
  severity: 'critical' | 'warning'
  label: string
}[] = [
  {
    type: 'cnc_surge',
    machine: 'CNC-01',
    desc: (
      <>
        Surge courant (I &gt; 2σ) — Risque critique IA :{' '}
        <strong style={{ color: 'var(--ind-red)' }}>87%</strong>
      </>
    ),
    severity: 'critical',
    label: 'CRITIQUE',
  },
  {
    type: 'cnc_temp',
    machine: 'CNC-01',
    desc: (
      <>
        Dérive thermique + vibrations — Risque IA :{' '}
        <strong style={{ color: 'var(--ind-amber)' }}>63%</strong>
      </>
    ),
    severity: 'warning',
    label: 'AVERTISSEMENT',
  },
  {
    type: 'robot_bearing',
    machine: 'ROBOT-01',
    desc: (
      <>
        Défaillance roulement imminente — Risque IA :{' '}
        <strong style={{ color: 'var(--ind-red)' }}>91%</strong>
      </>
    ),
    severity: 'critical',
    label: 'CRITIQUE',
  },
  {
    type: 'convey_slip',
    machine: 'CONVEY-01',
    desc: (
      <>
        Glissement courroie détecté — Risque IA :{' '}
        <strong style={{ color: 'var(--ind-amber)' }}>48%</strong>
      </>
    ),
    severity: 'warning',
    label: 'AVERTISSEMENT',
  },
]

interface InjectModalProps {
  state: SmaSimulationState
  controls: SmaSimulationControls
}

export function InjectModal({ state, controls }: InjectModalProps) {
  if (!controls.isModalOpen) return null

  return (
    <div
      className="modal-overlay open"
      role="dialog"
      aria-modal
      aria-labelledby="inject-modal-title"
      onClick={(e) => e.target === e.currentTarget && controls.closeModal()}
    >
      <div className="modal">
        <div className="modal-head">
          <div className="modal-title" id="inject-modal-title">
            Injecter une anomalie
          </div>
          <div className="modal-subtitle">
            Sélectionnez un scénario de défaillance à simuler
          </div>
        </div>
        <div className="modal-body">
          <div className="modal-options">
            {OPTIONS.map((opt) => (
              <button
                key={opt.type}
                type="button"
                className={`inject-option${state.selectedInject === opt.type ? ' selected' : ''}`}
                onClick={() => controls.selectInject(opt.type)}
              >
                <div className="inject-machine">{opt.machine}</div>
                <div className="inject-desc">{opt.desc}</div>
                <div
                  className={`severity-chip ${opt.severity === 'critical' ? 'sev-critical' : 'sev-warning'}`}
                >
                  {opt.label}
                </div>
              </button>
            ))}
          </div>
        </div>
        <div className="modal-foot">
          <button type="button" className="btn-secondary" onClick={controls.closeModal}>
            Annuler
          </button>
          <button
            type="button"
            className="btn-danger"
            onClick={controls.confirmInject}
            disabled={!state.selectedInject}
          >
            Injecter l&apos;anomalie
          </button>
        </div>
      </div>
    </div>
  )
}
