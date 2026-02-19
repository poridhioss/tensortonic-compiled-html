'use client'

import React, { useState, useEffect, useRef } from 'react'

export const DerivativeTangent = () => {
  const [funcKey, setFuncKey] = useState('x2')
  const [x0, setX0] = useState(1.0)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const functions: Record<string, { f: (x: number) => number; df: (x: number) => number; name: string }> = {
    x2: { f: x => x * x, df: x => 2 * x, name: 'x²' },
    x3: { f: x => x * x * x, df: x => 3 * x * x, name: 'x³' },
    sin: { f: x => Math.sin(x), df: x => Math.cos(x), name: 'sin(x)' },
    exp: { f: x => Math.exp(x), df: x => Math.exp(x), name: 'eˣ' }
  }

  const { f, df } = functions[funcKey]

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

    // Determine scale
    const xMin = -4, xMax = 4
    let yMin = -5, yMax = 10

    if (funcKey === 'sin') { yMin = -2; yMax = 2 }
    if (funcKey === 'exp') { yMin = -1; yMax = 15 }

    const toCanvasX = (x: number) => padding.left + ((x - xMin) / (xMax - xMin)) * chartWidth
    const toCanvasY = (y: number) => padding.top + chartHeight - ((y - yMin) / (yMax - yMin)) * chartHeight

    // Draw grid
    ctx.strokeStyle = '#27272a'
    ctx.lineWidth = 1

    // Vertical grid lines
    for (let x = Math.ceil(xMin); x <= xMax; x++) {
      ctx.beginPath()
      ctx.moveTo(toCanvasX(x), padding.top)
      ctx.lineTo(toCanvasX(x), height - padding.bottom)
      ctx.stroke()
    }

    // Horizontal grid lines
    for (let y = Math.ceil(yMin); y <= yMax; y += funcKey === 'sin' ? 0.5 : 2) {
      ctx.beginPath()
      ctx.moveTo(padding.left, toCanvasY(y))
      ctx.lineTo(width - padding.right, toCanvasY(y))
      ctx.stroke()
    }

    // Draw axes
    ctx.strokeStyle = '#52525b'
    ctx.lineWidth = 2

    // X-axis
    if (yMin <= 0 && yMax >= 0) {
      ctx.beginPath()
      ctx.moveTo(padding.left, toCanvasY(0))
      ctx.lineTo(width - padding.right, toCanvasY(0))
      ctx.stroke()
    }

    // Y-axis
    if (xMin <= 0 && xMax >= 0) {
      ctx.beginPath()
      ctx.moveTo(toCanvasX(0), padding.top)
      ctx.lineTo(toCanvasX(0), height - padding.bottom)
      ctx.stroke()
    }

    // Draw function curve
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

    // Calculate values at x0
    const y0 = f(x0)
    const slope = df(x0)

    // Draw tangent line
    ctx.beginPath()
    ctx.strokeStyle = '#f43f5e'
    ctx.lineWidth = 2

    const tangentX1 = xMin
    const tangentY1 = y0 + slope * (tangentX1 - x0)
    const tangentX2 = xMax
    const tangentY2 = y0 + slope * (tangentX2 - x0)

    ctx.moveTo(toCanvasX(tangentX1), toCanvasY(tangentY1))
    ctx.lineTo(toCanvasX(tangentX2), toCanvasY(tangentY2))
    ctx.stroke()

    // Draw point on curve
    ctx.beginPath()
    ctx.fillStyle = '#06b6d4'
    ctx.arc(toCanvasX(x0), toCanvasY(y0), 8, 0, Math.PI * 2)
    ctx.fill()

    // Point label
    ctx.fillStyle = '#06b6d4'
    ctx.font = 'bold 12px Inter, sans-serif'
    ctx.fillText(`(${x0.toFixed(1)}, ${y0.toFixed(2)})`, toCanvasX(x0) + 12, toCanvasY(y0) - 10)

    // Slope indicator (small right triangle)
    if (Math.abs(slope) < 10) {
      const dx = 0.5
      const dy = slope * dx
      ctx.beginPath()
      ctx.strokeStyle = '#10b981'
      ctx.lineWidth = 2
      ctx.setLineDash([4, 4])
      ctx.moveTo(toCanvasX(x0), toCanvasY(y0))
      ctx.lineTo(toCanvasX(x0 + dx), toCanvasY(y0))
      ctx.lineTo(toCanvasX(x0 + dx), toCanvasY(y0 + dy))
      ctx.stroke()
      ctx.setLineDash([])

      ctx.fillStyle = '#10b981'
      ctx.font = '10px Inter, sans-serif'
      ctx.fillText('1', toCanvasX(x0 + dx/2), toCanvasY(y0) + 15)
      ctx.fillText(slope.toFixed(1), toCanvasX(x0 + dx) + 5, toCanvasY(y0 + dy/2))
    }

    // Axis labels
    ctx.fillStyle = '#71717a'
    ctx.font = '11px Inter, sans-serif'
    ctx.textAlign = 'center'
    for (let x = Math.ceil(xMin); x <= xMax; x++) {
      ctx.fillText(x.toString(), toCanvasX(x), height - 15)
    }

  }, [funcKey, x0])

  const y0 = f(x0)
  const slope = df(x0)
  const b = y0 - slope * x0
  const bStr = b >= 0 ? `+ ${b.toFixed(2)}` : `- ${Math.abs(b).toFixed(2)}`

  return (
    <div className="bg-zinc-900 border border-zinc-700 rounded-xl p-6 my-6 font-sans">
      <h3 className="text-xl font-semibold text-zinc-100 mb-2">Derivative as Tangent Line</h3>
      <p className="text-sm text-zinc-400 mb-6">Drag the point along the curve to see the tangent line and its slope (derivative).</p>

      <div className="flex flex-wrap gap-8 mb-6">
        <div className="flex-1 min-w-[180px]">
          <label className="block text-sm text-zinc-300 mb-2">Function:</label>
          <select 
            value={funcKey}
            onChange={(e) => setFuncKey(e.target.value)}
            className="w-full p-2 bg-zinc-800 border border-zinc-700 rounded-md text-zinc-100 text-sm focus:outline-none focus:border-cyan-500"
          >
            <option value="x2">f(x) = x²</option>
            <option value="x3">f(x) = x³</option>
            <option value="sin">f(x) = sin(x)</option>
            <option value="exp">f(x) = eˣ</option>
          </select>
        </div>
        <div className="flex-1 min-w-[180px]">
          <label className="block text-sm text-zinc-300 mb-2">x = <span className="font-mono text-emerald-400">{x0.toFixed(1)}</span></label>
          <input 
            type="range" 
            min="-3" max="3" step="0.1" 
            value={x0} 
            onChange={(e) => setX0(parseFloat(e.target.value))}
            className="w-full h-1.5 bg-zinc-700 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:bg-cyan-500 [&::-webkit-slider-thumb]:rounded-full"
          />
        </div>
      </div>

      <div className="mb-4 flex justify-center">
        <canvas ref={canvasRef} width={600} height={350} className="max-w-full h-auto" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-zinc-800 p-3 rounded-lg text-center">
          <span className="block text-xs text-zinc-500 mb-1">f(x)</span>
          <span className="text-lg font-mono font-semibold text-zinc-100">{y0.toFixed(2)}</span>
        </div>
        <div className="bg-cyan-900/20 border border-cyan-500/30 p-3 rounded-lg text-center">
          <span className="block text-xs text-zinc-500 mb-1">f'(x) = slope</span>
          <span className="text-lg font-mono font-semibold text-cyan-500">{slope.toFixed(2)}</span>
        </div>
        <div className="bg-zinc-800 p-3 rounded-lg text-center">
          <span className="block text-xs text-zinc-500 mb-1">Tangent equation</span>
          <span className="text-lg font-mono font-semibold text-zinc-100">y = {slope.toFixed(2)}x {bStr}</span>
        </div>
      </div>
    </div>
  )
}
