'use client'

import React, { useState, useEffect, useRef } from 'react'

export const NormalDistribution = () => {
  const [mean, setMean] = useState(0)
  const [std, setStd] = useState(1)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  function normalPDF(x: number, mean: number, std: number): number {
    const coefficient = 1 / (std * Math.sqrt(2 * Math.PI))
    const exponent = -Math.pow(x - mean, 2) / (2 * Math.pow(std, 2))
    return coefficient * Math.exp(exponent)
  }

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const width = canvas.width
    const height = canvas.height
    const padding = { top: 20, right: 20, bottom: 40, left: 20 }

    ctx.clearRect(0, 0, width, height)

    const chartWidth = width - padding.left - padding.right
    const chartHeight = height - padding.top - padding.bottom

    const xMin = -6
    const xMax = 6
    const xRange = xMax - xMin

    // Find max Y for scaling (peak is at mean)
    const maxY = normalPDF(mean, mean, std)

    // Draw shaded regions
    const regions = [
      { multiplier: 3, color: 'rgba(139, 92, 246, 0.15)' },
      { multiplier: 2, color: 'rgba(6, 182, 212, 0.2)' },
      { multiplier: 1, color: 'rgba(16, 185, 129, 0.3)' },
    ]

    regions.forEach(region => {
      ctx.beginPath()
      const startX = mean - region.multiplier * std
      const endX = mean + region.multiplier * std

      for (let px = 0; px <= chartWidth; px++) {
        const x = xMin + (px / chartWidth) * xRange
        if (x >= startX && x <= endX) {
          const y = normalPDF(x, mean, std)
          const canvasX = padding.left + px
          const canvasY = padding.top + chartHeight - (y / maxY) * chartHeight * 0.9

          if (px === 0 || x - 0.01 < startX) {
            ctx.moveTo(canvasX, padding.top + chartHeight)
            ctx.lineTo(canvasX, canvasY)
          } else {
            ctx.lineTo(canvasX, canvasY)
          }
        }
      }

      const endPx = padding.left + ((endX - xMin) / xRange) * chartWidth
      ctx.lineTo(endPx, padding.top + chartHeight)
      ctx.closePath()
      ctx.fillStyle = region.color
      ctx.fill()
    })

    // Draw curve
    ctx.beginPath()
    ctx.strokeStyle = '#06b6d4'
    ctx.lineWidth = 3

    for (let px = 0; px <= chartWidth; px++) {
      const x = xMin + (px / chartWidth) * xRange
      const y = normalPDF(x, mean, std)
      const canvasX = padding.left + px
      const canvasY = padding.top + chartHeight - (y / maxY) * chartHeight * 0.9

      if (px === 0) ctx.moveTo(canvasX, canvasY)
      else ctx.lineTo(canvasX, canvasY)
    }
    ctx.stroke()

    // Draw mean line
    const meanPx = padding.left + ((mean - xMin) / xRange) * chartWidth
    ctx.beginPath()
    ctx.strokeStyle = '#f59e0b'
    ctx.lineWidth = 2
    ctx.setLineDash([5, 5])
    ctx.moveTo(meanPx, padding.top)
    ctx.lineTo(meanPx, padding.top + chartHeight)
    ctx.stroke()
    ctx.setLineDash([])

    // Label
    ctx.fillStyle = '#f59e0b'
    ctx.font = 'bold 12px Inter, sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText(`μ = ${mean.toFixed(1)}`, meanPx, padding.top - 5)

    // X-axis
    ctx.beginPath()
    ctx.strokeStyle = '#52525b'
    ctx.lineWidth = 1
    ctx.moveTo(padding.left, padding.top + chartHeight)
    ctx.lineTo(width - padding.right, padding.top + chartHeight)
    ctx.stroke()

    // X-axis labels
    ctx.fillStyle = '#71717a'
    ctx.font = '11px Inter, sans-serif'
    for (let x = -6; x <= 6; x += 2) {
      const px = padding.left + ((x - xMin) / xRange) * chartWidth
      ctx.fillText(x.toString(), px, height - 10)
    }
  }, [mean, std])

  return (
    <div className="bg-zinc-900 border border-zinc-700 rounded-xl p-6 my-6 font-sans">
      <h3 className="text-xl font-semibold text-zinc-100 mb-2">Normal Distribution Explorer</h3>
      <p className="text-sm text-zinc-400 mb-6">Adjust the mean (μ) and standard deviation (σ) to see how they affect the bell curve.</p>

      <div className="flex flex-wrap gap-8 mb-6">
        <div className="flex-1 min-w-[200px]">
          <label className="block text-sm text-zinc-300 mb-2">Mean (μ): <span className="font-mono text-emerald-400">{mean.toFixed(1)}</span></label>
          <input 
            type="range" 
            min="-3" max="3" step="0.1" 
            value={mean} 
            onChange={(e) => setMean(parseFloat(e.target.value))}
            className="w-full h-1.5 bg-zinc-700 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:bg-cyan-500 [&::-webkit-slider-thumb]:rounded-full"
          />
        </div>
        <div className="flex-1 min-w-[200px]">
          <label className="block text-sm text-zinc-300 mb-2">Std Dev (σ): <span className="font-mono text-emerald-400">{std.toFixed(1)}</span></label>
          <input 
            type="range" 
            min="0.5" max="3" step="0.1" 
            value={std} 
            onChange={(e) => setStd(parseFloat(e.target.value))}
            className="w-full h-1.5 bg-zinc-700 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:bg-cyan-500 [&::-webkit-slider-thumb]:rounded-full"
          />
        </div>
      </div>

      <div className="mb-4 flex justify-center">
        <canvas ref={canvasRef} width={600} height={300} className="max-w-full h-auto" />
      </div>

      <div className="flex flex-wrap gap-4 text-center">
        <div className="flex-1 min-w-[150px] bg-zinc-800 p-3 rounded-lg">
          <span className="block text-xs text-zinc-400 mb-1">68% of data</span>
          <span className="text-sm font-semibold text-emerald-500">{(mean - std).toFixed(1)} to {(mean + std).toFixed(1)}</span>
        </div>
        <div className="flex-1 min-w-[150px] bg-zinc-800 p-3 rounded-lg">
          <span className="block text-xs text-zinc-400 mb-1">95% of data</span>
          <span className="text-sm font-semibold text-emerald-500">{(mean - 2*std).toFixed(1)} to {(mean + 2*std).toFixed(1)}</span>
        </div>
        <div className="flex-1 min-w-[150px] bg-zinc-800 p-3 rounded-lg">
          <span className="block text-xs text-zinc-400 mb-1">99.7% of data</span>
          <span className="text-sm font-semibold text-emerald-500">{(mean - 3*std).toFixed(1)} to {(mean + 3*std).toFixed(1)}</span>
        </div>
      </div>
    </div>
  )
}
