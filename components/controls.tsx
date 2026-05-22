'use client'

import { FactorySimulationControls } from '@/lib/types'
import { useState } from 'react'

interface ControlsProps {
  controls: FactorySimulationControls
  isRunning: boolean
  isStressMode: boolean
}

export function Controls({ controls, isRunning, isStressMode }: ControlsProps) {
  const [showStressWarning, setShowStressWarning] = useState(false)

  const handleStressMode = () => {
    if (!isStressMode && !showStressWarning) {
      setShowStressWarning(true)
      return
    }
    setShowStressWarning(false)
    controls.stressMode()
  }

  const buttonBaseStyle =
    'px-4 py-2 rounded font-semibold text-sm uppercase tracking-wider transition-all duration-200 flex items-center gap-2 hover:shadow-lg hover:shadow-blue-500/30'

  return (
    <div className="glassmorphic rounded-lg border border-blue-500/20 p-4 md:p-6">
      {/* Title */}
      <div className="mb-6">
        <h2 className="text-lg font-bold text-cyan-400 md:text-xl">
          Simulation Controls
        </h2>
        <p className="text-xs text-slate-400">Manage the factory simulation environment</p>
      </div>

      {/* Control Buttons */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {/* Start Button */}
        <button
          onClick={controls.start}
          disabled={isRunning}
          className={`${buttonBaseStyle} ${
            isRunning
              ? 'bg-slate-700/30 text-slate-500 cursor-not-allowed'
              : 'bg-emerald-600/30 border border-emerald-500/50 text-emerald-300 hover:bg-emerald-600/50'
          }`}
        >
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
            <path d="M8 5v14l11-7z" />
          </svg>
          <span className="hidden md:inline">Start</span>
        </button>

        {/* Pause Button */}
        <button
          onClick={controls.pause}
          disabled={!isRunning}
          className={`${buttonBaseStyle} ${
            !isRunning
              ? 'bg-slate-700/30 text-slate-500 cursor-not-allowed'
              : 'bg-yellow-600/30 border border-yellow-500/50 text-yellow-300 hover:bg-yellow-600/50'
          }`}
        >
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
            <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" />
          </svg>
          <span className="hidden md:inline">Pause</span>
        </button>

        {/* Reset Button */}
        <button
          onClick={controls.reset}
          className={`${buttonBaseStyle} bg-slate-600/30 border border-slate-500/50 text-slate-300 hover:bg-slate-600/50`}
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
            />
          </svg>
          <span className="hidden md:inline">Reset</span>
        </button>

        {/* Stress Mode Button */}
        <button
          onClick={handleStressMode}
          className={`${buttonBaseStyle} ${
            isStressMode
              ? 'bg-red-600/30 border border-red-500/50 text-red-300 hover:bg-red-600/50 pulse-glow'
              : 'bg-orange-600/30 border border-orange-500/50 text-orange-300 hover:bg-orange-600/50'
          }`}
        >
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
            <path d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
          <span className="hidden md:inline">Stress</span>
        </button>
      </div>

      {/* Stress Mode Warning */}
      {showStressWarning && (
        <div className="mt-4 rounded-lg border border-red-500/50 bg-red-950/30 p-4">
          <p className="text-sm font-semibold text-red-300 mb-3">
            Enable Stress Mode?
          </p>
          <p className="text-xs text-red-200/80 mb-4">
            This will significantly increase anomaly probability and machine stress levels. Only use for testing.
          </p>
          <div className="flex gap-2">
            <button
              onClick={handleStressMode}
              className="px-3 py-1 text-xs font-semibold rounded bg-red-600/50 text-red-200 hover:bg-red-600/70 transition-colors"
            >
              Confirm
            </button>
            <button
              onClick={() => setShowStressWarning(false)}
              className="px-3 py-1 text-xs font-semibold rounded bg-slate-700/50 text-slate-300 hover:bg-slate-700/70 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Status Indicators */}
      <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3">
        {/* Running Status */}
        <div className="rounded-lg bg-slate-900/30 p-3">
          <p className="text-xs text-slate-500 mb-1">Simulation</p>
          <p
            className={`font-bold text-sm ${isRunning ? 'text-emerald-400' : 'text-slate-500'}`}
          >
            {isRunning ? 'Running' : 'Stopped'}
          </p>
        </div>

        {/* Stress Mode Status */}
        <div className="rounded-lg bg-slate-900/30 p-3">
          <p className="text-xs text-slate-500 mb-1">Stress Mode</p>
          <p className={`font-bold text-sm ${isStressMode ? 'text-red-400' : 'text-slate-500'}`}>
            {isStressMode ? 'Active' : 'Inactive'}
          </p>
        </div>

        {/* Update Interval */}
        <div className="rounded-lg bg-slate-900/30 p-3">
          <p className="text-xs text-slate-500 mb-1">Update Rate</p>
          <p className="font-bold text-sm text-cyan-400">1.0s</p>
        </div>
      </div>

      {/* Info Text */}
      <div className="mt-6 border-t border-slate-700/50 pt-4">
        <p className="text-xs text-slate-500">
          💡 Tip: Use Start to begin simulation, Stress Mode to trigger anomalies, and Reset to restore default state.
        </p>
      </div>
    </div>
  )
}
