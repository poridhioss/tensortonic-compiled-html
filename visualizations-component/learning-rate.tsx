'use client'

import React, { useEffect, useRef, useState } from 'react'

export const LearningRate = () => {
  const canvasSmallRef = useRef<HTMLCanvasElement>(null)
  const canvasGoodRef = useRef<HTMLCanvasElement>(null)
  const canvasLargeRef = useRef<HTMLCanvasElement>(null)
  const [isRunning, setIsRunning] = useState(false)

  // f(x) = x^2, df(x) = 2x
  const f = (x: number) => x * x
  const df = (x: number) => 2 * x

  interface SimState {
    x: number
    history: number[]
    lr: number
    canvasRef: React.RefObject<HTMLCanvasElement>
    color: string
  }

  // Use refs to persist simulation state across renders without re-triggering effects
  const statesRef = useRef<SimState[]>([
    { x: 3, history: [3], lr: 0.01, canvasRef: canvasSmallRef, color: '#f59e0b' }, // amber
    { x: 3, history: [3], lr: 0.1, canvasRef: canvasGoodRef, color: '#10b981' }, // emerald
    { x: 3, history: [3], lr: 0.9, canvasRef: canvasLargeRef, color: '#f43f5e' } // rose
  ])

  const drawChart = (state: SimState) => {
    const canvas = state.canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const { history, color } = state
    const width = canvas.width
    const height = canvas.height
    const padding = { top: 10, right: 10, bottom: 25, left: 10 }

    ctx.clearRect(0, 0, width, height)

    const chartWidth = width - padding.left - padding.right
    const chartHeight = height - padding.top - padding.bottom

    const xMin = -4, xMax = 4
    const yMin = -0.5, yMax = 10

    const toCanvasX = (x: number) => padding.left + ((x - xMin) / (xMax - xMin)) * chartWidth
    const toCanvasY = (y: number) => padding.top + chartHeight - ((y - yMin) / (yMax - yMin)) * chartHeight

    // Draw parabola
    ctx.beginPath()
    ctx.strokeStyle = '#52525b'
    ctx.lineWidth = 2
    for (let px = 0; px <= chartWidth; px++) {
      const x = xMin + (px / chartWidth) * (xMax - xMin)
      const y = f(x)
      if (px === 0) ctx.moveTo(padding.left + px, toCanvasY(y))
      else ctx.lineTo(padding.left + px, toCanvasY(y))
    }
    ctx.stroke()

    // Draw path
    if (history.length > 1) {
      ctx.beginPath()
      ctx.strokeStyle = color
      ctx.lineWidth = 2
      history.forEach((x, i) => {
        const px = toCanvasX(x)
        const py = toCanvasY(f(x))
        if (i === 0) ctx.moveTo(px, py)
        else ctx.lineTo(px, py)
      })
      ctx.stroke()
    }

    // Current point
    const currentX = history[history.length - 1]
    ctx.beginPath()
    ctx.fillStyle = color
    ctx.arc(toCanvasX(currentX), toCanvasY(f(currentX)), 6, 0, Math.PI * 2)
    ctx.fill()

    // Minimum marker
    ctx.beginPath()
    ctx.fillStyle = '#71717a'
    ctx.arc(toCanvasX(0), toCanvasY(0), 4, 0, Math.PI * 2)
    ctx.fill()
  }

  const reset = () => {
    statesRef.current.forEach(state => {
      state.x = 3
      state.history = [3]
      drawChart(state)
    })
  }

  const animate = () => {
    if (isRunning) return
    setIsRunning(true)
    reset()

    let iteration = 0
    const maxIterations = 30

    const step = () => {
      if (iteration >= maxIterations) {
        setIsRunning(false)
        return
      }

      statesRef.current.forEach(state => {
        const grad = df(state.x)
        state.x = state.x - state.lr * grad
        state.history.push(state.x)
        drawChart(state)
      })

      iteration++
      setTimeout(step, 150)
    }

    step()
  }

  // Initial draw
  useEffect(() => {
    reset()
  }, [])

  return (
    <div className="bg-zinc-900 border border-zinc-700 rounded-xl p-6 my-6 font-sans">
      <h3 className="text-xl font-semibold text-zinc-100 mb-2">Learning Rate Comparison</h3>
      <p className="text-sm text-zinc-400 mb-6">See how different learning rates affect convergence. Too small = slow, too large = oscillates/diverges.</p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-zinc-800 p-4 rounded-lg text-center">
          <h4 className="text-sm text-zinc-300 mb-3">Too Small (0.01)</h4>
          <canvas ref={canvasSmallRef} width={250} height={200} className="w-full h-auto mb-3 mx-auto" />
          <div className="inline-block px-3 py-1 bg-amber-500/20 text-amber-500 text-xs font-semibold rounded">Slow convergence</div>
        </div>
        <div className="bg-zinc-800 p-4 rounded-lg text-center">
          <h4 className="text-sm text-zinc-300 mb-3">Just Right (0.1)</h4>
          <canvas ref={canvasGoodRef} width={250} height={200} className="w-full h-auto mb-3 mx-auto" />
          <div className="inline-block px-3 py-1 bg-emerald-500/20 text-emerald-500 text-xs font-semibold rounded">Optimal</div>
        </div>
        <div className="bg-zinc-800 p-4 rounded-lg text-center">
          <h4 className="text-sm text-zinc-300 mb-3">Too Large (0.9)</h4>
          <canvas ref={canvasLargeRef} width={250} height={200} className="w-full h-auto mb-3 mx-auto" />
          <div className="inline-block px-3 py-1 bg-rose-500/20 text-rose-500 text-xs font-semibold rounded">Oscillates</div>
        </div>
      </div>

      <button 
        onClick={animate} 
        disabled={isRunning}
        className="w-full py-3 bg-emerald-500 hover:bg-emerald-400 disabled:bg-zinc-700 disabled:cursor-not-allowed text-zinc-950 font-semibold rounded-lg transition-colors"
      >
        {isRunning ? 'Running...' : 'Run All'}
      </button>
    </div>
  )
}
