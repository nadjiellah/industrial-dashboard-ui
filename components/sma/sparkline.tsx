'use client'

import { useEffect, useRef } from 'react'
import type { MachineStatus } from '@/lib/sma-types'

interface SparklineProps {
  data: number[]
  status: MachineStatus
}

export function Sparkline({ data, status }: SparklineProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || data.length < 2) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const W = canvas.width
    const H = canvas.height
    ctx.clearRect(0, 0, W, H)

    const min = Math.min(...data)
    const max = Math.max(...data)
    const range = max - min || 1
    const color =
      status === 'critical' ? '#ef4444' : status === 'warning' ? '#f59e0b' : '#22c55e'

    const pts = data.map((v, i) => ({
      x: (i / (data.length - 1)) * W,
      y: H - ((v - min) / range) * (H - 4) - 2,
    }))

    const g = ctx.createLinearGradient(0, 0, 0, H)
    g.addColorStop(0, color + '28')
    g.addColorStop(1, color + '04')
    ctx.beginPath()
    pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)))
    ctx.lineTo(W, H)
    ctx.lineTo(0, H)
    ctx.closePath()
    ctx.fillStyle = g
    ctx.fill()

    ctx.beginPath()
    pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)))
    ctx.strokeStyle = color
    ctx.lineWidth = 1.5
    ctx.stroke()
  }, [data, status])

  return (
    <div className="spark-wrap">
      <canvas ref={canvasRef} className="spark-canvas" width={240} height={32} />
    </div>
  )
}
