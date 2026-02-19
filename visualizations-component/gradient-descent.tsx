'use client'

import React, { useState, useEffect, useRef } from 'react'

export const GradientDescent = () => {
  const [learningRate, setLearningRate] = useState(0.1)
  const [startX, setStartX] = useState(-2.5)
  const [history, setHistory] = useState<{x: number, fx: number}[]>([])
  const [isRunning, setIsRunning] = useState(false)
  const [iteration, setIteration] = useState(0)
  
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const animationRef = useRef<number | null>(null)

  // Function: f(x) = x^2 (simple parabola with minimum at 0)
  const f = (x: number) => x * x
  const df = (x: number) => 2 * x

  const reset = () => {
    if (animationRef.current) cancelAnimationFrame(animationRef.current)
    setIsRunning(false)
    setHistory([{ x: startX, fx: f(startX) }])
    setIteration(0)
  }

  // Initial setup when startX changes
  useEffect(() => {
    if (!isRunning) {
      setHistory([{ x: startX, fx: f(startX) }])
      setIteration(0)
    }
  }, [startX])

  // Canvas drawing
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const width = canvas.width
    const height = canvas.height
    const padding = { top: 20, right: 20, bottom: 40, left: 50 }

    ctx.clearRect(0, 0, width, height)

    const chartWidth = width - padding.left - padding.right
    const chartHeight = height - padding.top - padding.bottom

    const xMin = -4, xMax = 4
    const yMin = -0.5, yMax = 10

    const toCanvasX = (x: number) => padding.left + ((x - xMin) / (xMax - xMin)) * chartWidth
    const toCanvasY = (y: number) => padding.top + chartHeight - ((y - yMin) / (yMax - yMin)) * chartHeight

    // Grid
    ctx.strokeStyle = '#27272a'
    ctx.lineWidth = 1
    for (let x = -4; x <= 4; x++) {
      ctx.beginPath()
      ctx.moveTo(toCanvasX(x), padding.top)
      ctx.lineTo(toCanvasX(x), height - padding.bottom)
      ctx.stroke()
    }
    for (let y = 0; y <= 10; y += 2) {
      ctx.beginPath()
      ctx.moveTo(padding.left, toCanvasY(y))
      ctx.lineTo(width - padding.right, toCanvasY(y))
      ctx.stroke()
    }

    // Axes
    ctx.strokeStyle = '#52525b'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(padding.left, toCanvasY(0))
    ctx.lineTo(width - padding.right, toCanvasY(0))
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(toCanvasX(0), padding.top)
    ctx.lineTo(toCanvasX(0), height - padding.bottom)
    ctx.stroke()

    // Draw parabola
    ctx.beginPath()
    ctx.strokeStyle = '#8b5cf6'
    ctx.lineWidth = 3
    for (let px = 0; px <= chartWidth; px++) {
      const x = xMin + (px / chartWidth) * (xMax - xMin)
      const y = f(x)
      const canvasX = padding.left + px
      const canvasY = toCanvasY(y)
      if (px === 0) ctx.moveTo(canvasX, canvasY)
      else ctx.lineTo(canvasX, canvasY)
    }
    ctx.stroke()

    // Draw minimum point
    ctx.beginPath()
    ctx.fillStyle = '#10b981'
    ctx.arc(toCanvasX(0), toCanvasY(0), 6, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#10b981'
    ctx.font = '10px Inter, sans-serif'
    ctx.fillText('minimum', toCanvasX(0) + 10, toCanvasY(0) + 15)

    // Draw path
    if (history.length > 1) {
      ctx.beginPath()
      ctx.strokeStyle = 'rgba(6, 182, 212, 0.5)'
      ctx.lineWidth = 2
      history.forEach((point, i) => {
        const px = toCanvasX(point.x)
        const py = toCanvasY(point.fx)
        if (i === 0) ctx.moveTo(px, py)
        else ctx.lineTo(px, py)
      })
      ctx.stroke()

      // Draw points
      history.forEach((point, i) => {
        ctx.beginPath()
        ctx.fillStyle = i === history.length - 1 ? '#f43f5e' : 'rgba(6, 182, 212, 0.7)'
        ctx.arc(toCanvasX(point.x), toCanvasY(point.fx), i === history.length - 1 ? 8 : 4, 0, Math.PI * 2)
        ctx.fill()
      })
    }

    // Starting point marker (if no history yet)
    if (history.length === 1) {
      ctx.beginPath()
      ctx.fillStyle = '#f43f5e'
      ctx.arc(toCanvasX(history[0].x), toCanvasY(history[0].fx), 8, 0, Math.PI * 2)
      ctx.fill()
    }

    // Labels
    ctx.fillStyle = '#71717a'
    ctx.font = '11px Inter, sans-serif'
    ctx.textAlign = 'center'
    for (let x = -4; x <= 4; x += 2) {
      ctx.fillText(x.toString(), toCanvasX(x), height - 15)
    }

    // Function label
    ctx.fillStyle = '#8b5cf6'
    ctx.font = 'bold 14px Inter, sans-serif'
    ctx.fillText('f(x) = x²', width - padding.right - 40, padding.top + 20)

  }, [history])

  const runGradientDescent = () => {
    if (isRunning) return
    setIsRunning(true)

    // Reset with current start parameters
    let currentX = startX
    let currentIter = 0
    const maxIterations = 50
    const newHistory = [{ x: currentX, fx: f(currentX) }]
    setHistory(newHistory)
    setIteration(0)

    const step = () => {
      if (currentIter >= maxIterations || Math.abs(df(currentX)) < 0.001) {
        setIsRunning(false)
        return
      }

      const grad = df(currentX)
      currentX = currentX - learningRate * grad
      currentIter++

      const point = { x: currentX, fx: f(currentX) }
      // Use functional update to append to history
      setHistory(prev => [...prev, point])
      setIteration(currentIter)

      animationRef.current = requestAnimationFrame(() => setTimeout(step, 100))
    }

    step()
  }

  const currentXVal = history.length > 0 ? history[history.length - 1].x : startX
  const currentFxVal = f(currentXVal)
  const currentGradVal = df(currentXVal)

  return (
    <div className="bg-zinc-900 border border-zinc-700 rounded-xl p-6 my-6 font-sans">
      <h3 className="text-xl font-semibold text-zinc-100 mb-2">Gradient Descent Visualization</h3>
      <p className="text-sm text-zinc-400 mb-6">Watch how gradient descent finds the minimum of a function. Adjust learning rate to see its effect.</p>

      <div className="flex flex-wrap items-end gap-6 mb-6">
        <div className="flex-1 min-w-[150px]">
          <label className="block text-sm text-zinc-300 mb-2">Learning Rate (α): <span className="font-mono text-emerald-400">{learningRate}</span></label>
          <input 
            type="range" 
            min="0.01" max="0.5" step="0.01" 
            value={learningRate} 
            onChange={(e) => setLearningRate(parseFloat(e.target.value))}
            className="w-full h-1.5 bg-zinc-700 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:bg-cyan-500 [&::-webkit-slider-thumb]:rounded-full"
          />
        </div>
        <div className="flex-1 min-w-[150px]">
          <label className="block text-sm text-zinc-300 mb-2">Starting Point: <span className="font-mono text-emerald-400">{startX}</span></label>
          <input 
            type="range" 
            min="-3" max="3" step="0.1" 
            value={startX} 
            onChange={(e) => setStartX(parseFloat(e.target.value))}
            disabled={isRunning}
            className="w-full h-1.5 bg-zinc-700 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:bg-cyan-500 [&::-webkit-slider-thumb]:rounded-full disabled:opacity-50"
          />
        </div>
        <button 
          onClick={runGradientDescent}
          disabled={isRunning}
          className="px-5 py-2 bg-emerald-500 hover:bg-emerald-400 disabled:bg-zinc-700 disabled:cursor-not-allowed text-zinc-950 font-semibold rounded-lg transition-colors"
        >
          {isRunning ? 'Running...' : 'Run Gradient Descent'}
        </button>
        <button 
          onClick={reset}
          className="px-5 py-2 bg-zinc-700 hover:bg-zinc-600 text-zinc-100 font-semibold rounded-lg transition-colors"
        >
          Reset
        </button>
      </div>

      <div className="mb-4 flex justify-center">
        <canvas ref={canvasRef} width={600} height={350} className="max-w-full h-auto" />
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-zinc-800 p-3 rounded-lg text-center">
          <span className="block text-xs text-zinc-500 mb-1">Iteration</span>
          <span className="text-lg font-mono font-semibold text-cyan-500">{iteration}</span>
        </div>
        <div className="bg-zinc-800 p-3 rounded-lg text-center">
          <span className="block text-xs text-zinc-500 mb-1">Current x</span>
          <span className="text-lg font-mono font-semibold text-cyan-500">{currentXVal.toFixed(4)}</span>
        </div>
        <div className="bg-zinc-800 p-3 rounded-lg text-center">
          <span className="block text-xs text-zinc-500 mb-1">f(x)</span>
          <span className="text-lg font-mono font-semibold text-cyan-500">{currentFxVal.toFixed(4)}</span>
        </div>
        <div className="bg-zinc-800 p-3 rounded-lg text-center">
          <span className="block text-xs text-zinc-500 mb-1">Gradient</span>
          <span className="text-lg font-mono font-semibold text-cyan-500">{currentGradVal.toFixed(4)}</span>
        </div>
      </div>
    </div>
  )
}
