'use client'

import React, { useState, useEffect, useRef } from 'react'

export const CorrelationExplorer = () => {
  const [r, setR] = useState(0)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  // Generate correlated data points
  const generateData = (r: number, n: number = 100): {x: number, y: number}[] => {
    const data: {x: number, y: number}[] = []

    for (let i = 0; i < n; i++) {
      // Box-Muller transform for normal distribution
      const u1 = Math.random()
      const u2 = Math.random()
      const z1 = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2)
      const z2 = Math.sqrt(-2 * Math.log(u1)) * Math.sin(2 * Math.PI * u2)

      const x = z1
      const y = r * z1 + Math.sqrt(1 - r * r) * z2

      data.push({ x, y })
    }

    return data
  }

  const [currentData, setCurrentData] = useState<{x: number, y: number}[]>([])

  useEffect(() => {
    setCurrentData(generateData(r))
  }, [r])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const width = canvas.width
    const height = canvas.height
    const padding = { top: 30, right: 30, bottom: 50, left: 50 }

    ctx.clearRect(0, 0, width, height)

    const chartWidth = width - padding.left - padding.right
    const chartHeight = height - padding.top - padding.bottom

    // Draw axes
    ctx.strokeStyle = '#52525b'
    ctx.lineWidth = 1

    // X-axis
    ctx.beginPath()
    ctx.moveTo(padding.left, height - padding.bottom)
    ctx.lineTo(width - padding.right, height - padding.bottom)
    ctx.stroke()

    // Y-axis
    ctx.beginPath()
    ctx.moveTo(padding.left, padding.top)
    ctx.lineTo(padding.left, height - padding.bottom)
    ctx.stroke()

    // Axis labels
    ctx.fillStyle = '#71717a'
    ctx.font = '12px Inter, sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText('X', width / 2, height - 10)

    ctx.save()
    ctx.translate(15, height / 2)
    ctx.rotate(-Math.PI / 2)
    ctx.fillText('Y', 0, 0)
    ctx.restore()

    // Draw regression line
    if (Math.abs(r) > 0.01) {
      ctx.beginPath()
      ctx.strokeStyle = r > 0 ? '#10b981' : '#f43f5e'
      ctx.lineWidth = 2

      const x1 = -3
      const x2 = 3
      const y1 = r * x1
      const y2 = r * x2

      const px1 = padding.left + ((x1 + 3) / 6) * chartWidth
      const py1 = padding.top + chartHeight - ((y1 + 3) / 6) * chartHeight
      const px2 = padding.left + ((x2 + 3) / 6) * chartWidth
      const py2 = padding.top + chartHeight - ((y2 + 3) / 6) * chartHeight

      ctx.moveTo(px1, py1)
      ctx.lineTo(px2, py2)
      ctx.stroke()
    }

    // Draw points
    currentData.forEach(point => {
      const px = padding.left + ((point.x + 3) / 6) * chartWidth
      const py = padding.top + chartHeight - ((point.y + 3) / 6) * chartHeight

      // Clamp to chart area
      if (px >= padding.left && px <= width - padding.right &&
          py >= padding.top && py <= height - padding.bottom) {
        ctx.beginPath()
        ctx.fillStyle = 'rgba(6, 182, 212, 0.7)'
        ctx.arc(px, py, 5, 0, Math.PI * 2)
        ctx.fill()
      }
    })

    // R value display on chart
    ctx.fillStyle = '#f59e0b'
    ctx.font = 'bold 16px Inter, sans-serif'
    ctx.textAlign = 'right'
    ctx.fillText(`r = ${r.toFixed(2)}`, width - padding.right - 10, padding.top + 20)

  }, [currentData, r])

  const getInterpretation = () => {
    const absR = Math.abs(r)
    let interp = ''
    if (absR < 0.1) interp = 'No correlation: Variables are not linearly related.'
    else if (absR < 0.3) interp = 'Weak correlation: Slight linear relationship.'
    else if (absR < 0.5) interp = 'Moderate correlation: Noticeable linear relationship.'
    else if (absR < 0.7) interp = 'Strong correlation: Clear linear relationship.'
    else if (absR < 0.9) interp = 'Very strong correlation: Strong linear relationship.'
    else interp = 'Near perfect correlation: Almost perfect linear relationship.'

    if (r < 0 && absR >= 0.1) interp = interp.replace('correlation', 'negative correlation')
    else if (r > 0 && absR >= 0.1) interp = interp.replace('correlation', 'positive correlation')
    
    return interp
  }

  return (
    <div className="bg-zinc-900 border border-zinc-700 rounded-xl p-6 my-6 font-sans">
      <h3 className="text-xl font-semibold text-zinc-100 mb-2">Correlation Explorer</h3>
      <p className="text-sm text-zinc-400 mb-6">Adjust the correlation coefficient (r) to see how it affects the relationship between variables.</p>

      <div className="mb-6">
        <label className="block text-sm text-zinc-300 mb-2">
          Correlation (r): <span className={`font-mono text-lg font-bold ${r > 0 ? 'text-emerald-500' : r < 0 ? 'text-rose-500' : 'text-zinc-400'}`}>{r.toFixed(2)}</span>
        </label>
        <input 
          type="range" 
          min="-1" max="1" step="0.01" 
          value={r} 
          onChange={(e) => setR(parseFloat(e.target.value))}
          className="w-full h-2 bg-gradient-to-r from-rose-500 via-zinc-500 to-emerald-500 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:shadow-md"
        />
        <div className="flex justify-between text-xs text-zinc-500 mt-2">
          <span>-1 (Perfect Negative)</span>
          <span>+1 (Perfect Positive)</span>
        </div>
      </div>

      <div className="mb-4 flex justify-center">
        <canvas ref={canvasRef} width={500} height={400} className="max-w-full h-auto" />
      </div>

      <div className="bg-zinc-800 p-4 rounded-lg text-center text-sm text-zinc-300">
        {getInterpretation()}
      </div>
    </div>
  )
}
